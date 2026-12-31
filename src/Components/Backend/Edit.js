import { legacy, styleClass } from "../../utils/legacyClass";
import { useState, useEffect, useMemo, useRef } from "react";
import { __ } from "@wordpress/i18n";
import { withSelect, useSelect, useDispatch } from "@wordpress/data";
import {
  useBlockProps,
  MediaUpload,
  MediaUploadCheck,
} from "@wordpress/block-editor";
import { Placeholder, Button } from "@wordpress/components";
import { tabController } from "../../../../bpl-tools/utils/functions";
import Settings from "./Settings/Settings";
import Style from "../Common/Style";
import Gallery from "../Common/Gallery";
import PolaroidImageGallary from "../Common/PolaroidImageGallery/PolaroidImageGallary";
import ImageFilter from "../Common/ImageFilter";
import FrontShortCode from "./FrontShortCode/FrontShortCode";
import { withBundledDemoImages } from "../../utils/bundledDemoImages";
import { hasHiddenSamples } from "../../utils/samples";
import { metaFromMedia } from "../../utils/imageModel";
import cleanAttributes from "../../utils/cleanAttributes";
import { decodeDeep } from "../../utils/decodeText";
import { isEmptyShell } from "../../utils/styleSwitch";
import { titleHint, subtitleHint } from "../../utils/cardNames";
import {
  migrateStyleOneAttributes,
  needsMigration,
} from "../../utils/attributeMigration";

const Edit = (props) => {
  const {
    attributes: savedAttributes,
    setAttributes,
    clientId,
    isSelected,
    device,
    currentPostId,
    currentPostType,
  } = props;
  const attributes = useMemo(() => cleanAttributes(savedAttributes), [savedAttributes]);
  const { gallery = [], styleSl } = attributes;
  // What the preview shows. Never saved.
  const shown = useMemo(() => {
    const decoded = decodeDeep(attributes);
    return {
      ...decoded,
      gallery: withBundledDemoImages(decoded.gallery || []).map((item, i) =>
        attributes.hideSamples && isEmptyShell(item)
          ? { ...item, title: item.title || titleHint(i), subtitle: item.subtitle || subtitleHint(i) }
          : item,
      ),
      imagesData: withBundledDemoImages(decoded.imagesData),
      styles: withBundledDemoImages(decoded.styles),
    };
  }, [attributes]);
  const { slideSpeed, columns, albums, filter } = shown;
  const isGalleryPostType = currentPostType === "image-gallery";
  const [activeIndex, setActiveIndex] = useState(null);
  // Polaroid: the open photo, and how many times one was clicked in the preview.
  const [photoIndex, setPhotoIndex] = useState(0);
  const [photoClicks, setPhotoClicks] = useState(0);
  const activePhoto = Math.max(0, Math.min(photoIndex, (attributes.imagesData?.images?.length || 0) - 1));
  const selectPhoto = (index) => {
    setPhotoIndex(index);
    setPhotoClicks((count) => count + 1);
  };
  const [pickedAlbum, setActiveAlbum] = useState("*");
  // A deleted album, or a hidden filter bar, shows all photos again.
  const activeAlbum = filter?.display && Array.isArray(albums) && albums.includes(pickedAlbum) ? pickedAlbum : "*";
  const bigbImageGallery = useRef(null);

  // Keep the saved cId. Only make a new one for a new block or a copied block,
  // otherwise every post looks edited as soon as it opens.
  const { cId } = attributes || {};
  const hasDuplicateId = useSelect(
    (select) => {
      if (!cId) return false;
      const findFirst = (blocks) => {
        for (const b of blocks) {
          if (b.attributes?.cId === cId) return b.clientId;
          const inside = findFirst(b.innerBlocks || []);
          if (inside) return inside;
        }
        return null;
      };
      // The first block keeps the id, so custom CSS for it keeps working.
      const first = findFirst(select("core/block-editor").getBlocks());
      return Boolean(first) && first !== clientId;
    },
    [cId, clientId],
  );

  // Giving a block its missing or own id, or migrating it, is not counted as an
  // edit, so opening an old post does not show "unsaved changes".
  const { __unstableMarkNextChangeAsNotPersistent: markNotPersistent } =
    useDispatch("core/block-editor");

  useEffect(() => {
    if (clientId && (!cId || hasDuplicateId)) {
      markNotPersistent?.();
      setAttributes({ cId: clientId.substring(0, 10) });
    }
  }, [clientId, cId, hasDuplicateId]);

  // Sample cards start with the English names of block.json. Clear them, so a card that
  // gets a photo does not show them to visitors. Galleries from before 2.4.6 stay as they are.
  useEffect(() => {
    const isNamedShell = (item) => isEmptyShell(item) && (item?.title || item?.subtitle);
    if (attributes.hideSamples && gallery.some(isNamedShell)) {
      markNotPersistent?.();
      setAttributes({
        gallery: gallery.map((item) => (isNamedShell(item) ? { ...item, title: "", subtitle: "" } : item)),
      });
    }
  }, []); // Run only once on mount

  // Migrate old blocks to the new structure.
  useEffect(() => {
    if (needsMigration(savedAttributes)) {
      markNotPersistent?.();
      const migratedAttributes = migrateStyleOneAttributes(savedAttributes);
      setAttributes(migratedAttributes);
    }
  }, []); // Run only once on mount

  useEffect(() => tabController(), [isSelected]);

  useEffect(() => {
    setActiveIndex(isSelected && gallery.length ? 0 : null);
  }, [isSelected]);

  // Adding or removing an item keeps the one the button chose, as long as it exists.
  // When undo takes back a copy, the item it was made from is active again.
  const lastGallery = useRef(gallery);
  useEffect(() => {
    const before = lastGallery.current;
    setActiveIndex((index) => {
      if (!isSelected || !gallery.length) return null;
      const isGone = gallery.length < before.length && index > 0 && before[index] && !gallery.includes(before[index]);
      return Math.min(isGone ? index - 1 : index ?? 0, gallery.length - 1);
    });
  }, [gallery.length]);
  useEffect(() => {
    lastGallery.current = gallery;
  }, [gallery]);

  const bulkAddFromPlaceholder = (media) => {
    const items = Array.isArray(media) ? media : [media];
    if (!items.length) return;
    const newItems = items.map((item) => ({
      title: item?.title || "",
      subtitle: "",
      images: [item?.url],
      imageMeta: [metaFromMedia(item)],
      colors: { color: "#fff", bgType: "solid", bg: "#505a64d9" },
      btnColors: { color: "#fff", bgType: "solid", bg: "#000a1480" },
      albs: [],
    }));
    setAttributes({ gallery: newItems });
    setActiveIndex(0);
  };

  const addSingleFromPlaceholder = () => {
    const newItem = {
      title: "",
      subtitle: "",
      images: [],
      colors: { color: "#fff", bgType: "solid", bg: "#505a64d9" },
      btnColors: { color: "#fff", bgType: "solid", bg: "#000a1480" },
      albs: [],
    };
    setAttributes({ gallery: [newItem] });
    setActiveIndex(0);
  };

  return (
    <>
      <Settings
        attributes={attributes}
        setAttributes={setAttributes}
        activeIndex={activeIndex}
        setActiveIndex={setActiveIndex}
        activePhoto={activePhoto}
        setActivePhoto={setPhotoIndex}
        photoClicks={photoClicks}
        device={device}
      />

      <div
        {...useBlockProps({ className: "" })}
        id={`bigbImageGallery-${clientId}`}>
        {isGalleryPostType && (
          <FrontShortCode shortCode={`[bigb_image_gallery id=${currentPostId}]`} />
        )}

        {hasHiddenSamples(attributes) && (
          <p className="bigb-sample-note">
            {__("Visitors do not see the samples. Add your own photos to replace them.", "3d-image-gallery")}
          </p>
        )}

        <Style
          attributes={shown}
          // id={`bigbImageGallery-${clientId}`}
          clientId={clientId}
        />

        {!["styleDefault", "styleOne"].includes(styleSl) && (
          <Placeholder
            icon="format-gallery"
            label={__("Image Gallery", "3d-image-gallery")}
            instructions={__(
              "This gallery uses a style that this version cannot show. Pick another style in the block settings. Your photos are kept.",
              "3d-image-gallery"
            )}
          />
        )}

        {styleSl === "styleDefault" && gallery.length > 0 && (
          <div className={`bigbImageGallery ${styleClass(styleSl)} ${legacy(styleSl)}`} ref={bigbImageGallery}>
            <ImageFilter
              albums={albums}
              filter={filter}
              activeAlbum={activeAlbum}
              setActiveAlbum={setActiveAlbum}
            />
            <Gallery
              clientId={clientId}
              gallery={shown.gallery}
              slideSpeed={slideSpeed}
              // The tablet preview is a bit wider than 768px, so it needs the tablet count here.
              columns={device === "tablet" && columns?.tablet ? { ...columns, desktop: columns.tablet } : columns}
              isPopup={false}
              editActiveIndex={activeIndex}
              setEditActiveIndex={setActiveIndex}
              activeAlbum={activeAlbum}
              watermark={shown.watermark}
              disableRightClick={shown.disableRightClick}
              enableLightbox={shown.enableLightbox}
              showLightboxCounter={shown.showLightboxCounter}
              showLightboxFullscreen={shown.showLightboxFullscreen}
              showLightboxDownload={shown.showLightboxDownload}
              showLightboxShare={shown.showLightboxShare}
              enableLoadMore={shown.enableLoadMore}
              imagesPerLoad={shown.imagesPerLoad}
              loadMoreBtnText={shown.loadMoreBtnText}
              loadMoreBtnColors={shown.loadMoreBtnColors}
              loadMoreBtnTypo={shown.loadMoreBtnTypo}
            />
          </div>
        )}

        {styleSl === "styleDefault" && gallery.length === 0 && (
          <Placeholder
            icon="format-gallery"
            label={__("Image Gallery", "3d-image-gallery")}
            instructions={__(
              "Add photos to create your gallery or bulk import from your Media Library.",
              "3d-image-gallery"
            )}>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <Button variant="primary" onClick={addSingleFromPlaceholder}>
                {__("Add New Item", "3d-image-gallery")}
              </Button>
              <MediaUploadCheck>
                <MediaUpload
                  onSelect={bulkAddFromPlaceholder}
                  allowedTypes={["image"]}
                  multiple="add"
                  render={({ open }) => (
                    <Button variant="secondary" onClick={open}>
                      {__("Bulk Add from Media Library", "3d-image-gallery")}
                    </Button>
                  )}
                />
              </MediaUploadCheck>
            </div>
          </Placeholder>
        )}

        {styleSl === "styleOne" && (
          <>
            <ImageFilter
              albums={albums}
              filter={filter}
              activeAlbum={activeAlbum}
              setActiveAlbum={setActiveAlbum}
            />
            <PolaroidImageGallary
              attributes={shown}
              activeAlbum={activeAlbum}
              isEditor
              editActiveIndex={isSelected ? activePhoto : null}
              onSelectPhoto={selectPhoto}
            />
          </>
        )}
      </div>
    </>
  );
};

export default withSelect((select) => {
  const editor = select("core/editor");
  return {
    // The Widgets screen and the Customizer have no device switch.
    device: editor?.getDeviceType?.()?.toLowerCase() || "desktop",
    currentPostId: editor?.getCurrentPostId?.(),
    currentPostType: editor?.getCurrentPostType?.(),
  };
})(Edit);
