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
import {
  migrateStyleOneAttributes,
  needsMigration,
} from "../../utils/attributeMigration";

const Edit = (props) => {
  const {
    attributes,
    setAttributes,
    clientId,
    isSelected,
    device,
    currentPostId,
    currentPostType,
  } = props;
  const { gallery = [], slideSpeed, columns, styleSl } = attributes || {};
  const shownGallery = useMemo(() => withBundledDemoImages(gallery), [gallery]);
  const shownImagesData = useMemo(
    () => withBundledDemoImages(attributes?.imagesData),
    [attributes?.imagesData],
  );
  const isGalleryPostType = currentPostType === "image-gallery";
  const [activeIndex, setActiveIndex] = useState(null);
  const [activeAlbum, setActiveAlbum] = useState("*");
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

  // Migrate old blocks to the new structure.
  useEffect(() => {
    if (needsMigration(attributes)) {
      markNotPersistent?.();
      const migratedAttributes = migrateStyleOneAttributes(attributes);
      setAttributes(migratedAttributes);
    }
  }, []); // Run only once on mount

  useEffect(() => tabController(), [isSelected]);

  useEffect(() => {
    setActiveIndex(isSelected && gallery.length ? 0 : null);
  }, [isSelected]);

  // Adding or removing an item keeps the one the button chose, as long as it exists.
  useEffect(() => {
    setActiveIndex((index) =>
      isSelected && gallery.length ? Math.min(index ?? 0, gallery.length - 1) : null,
    );
  }, [gallery.length]);

  const bulkAddFromPlaceholder = (media) => {
    const items = Array.isArray(media) ? media : [media];
    if (!items.length) return;
    const newItems = items.map((item, i) => ({
      title: item?.title || `Title ${i + 1}`,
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
      title: "Title 1",
      subtitle: "Subtitle 1",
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
        clientId={clientId}
        activeIndex={activeIndex}
        setActiveIndex={setActiveIndex}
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
          attributes={attributes}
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
              albums={attributes?.albums}
              filter={attributes?.filter}
              activeAlbum={activeAlbum}
              setActiveAlbum={setActiveAlbum}
            />
            <Gallery
              clientId={clientId}
              gallery={shownGallery}
              slideSpeed={slideSpeed}
              // The tablet preview is a bit wider than 768px, so it needs the tablet count here.
              columns={device === "tablet" && columns?.tablet ? { ...columns, desktop: columns.tablet } : columns}
              isPopup={false}
              editActiveIndex={activeIndex}
              setEditActiveIndex={setActiveIndex}
              activeAlbum={activeAlbum}
              watermark={attributes?.watermark}
              disableRightClick={attributes?.disableRightClick}
              enableLightbox={attributes?.enableLightbox}
              showLightboxCounter={attributes?.showLightboxCounter}
              showLightboxFullscreen={attributes?.showLightboxFullscreen}
              showLightboxDownload={attributes?.showLightboxDownload}
              showLightboxShare={attributes?.showLightboxShare}
              enableLoadMore={attributes?.enableLoadMore}
              imagesPerLoad={attributes?.imagesPerLoad}
              loadMoreBtnText={attributes?.loadMoreBtnText}
              loadMoreBtnColors={attributes?.loadMoreBtnColors}
              loadMoreBtnTypo={attributes?.loadMoreBtnTypo}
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
              albums={attributes?.albums}
              filter={attributes?.filter}
              activeAlbum={activeAlbum}
              setActiveAlbum={setActiveAlbum}
            />
            <PolaroidImageGallary
              attributes={{
                ...attributes,
                gallery: shownGallery,
                imagesData: shownImagesData,
              }}
              activeAlbum={activeAlbum}
              isEditor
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
