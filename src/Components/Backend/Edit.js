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
      const find = (blocks) =>
        blocks.some(
          (b) =>
            (b.clientId !== clientId && b.attributes?.cId === cId) ||
            find(b.innerBlocks || []),
        );
      return find(select("core/block-editor").getBlocks());
    },
    [cId, clientId],
  );

  // Giving an old block its missing id, or migrating it, is not counted as an
  // edit, so opening an old post does not show "unsaved changes".
  const { __unstableMarkNextChangeAsNotPersistent: markNotPersistent } =
    useDispatch("core/block-editor");

  useEffect(() => {
    if (clientId && (!cId || hasDuplicateId)) {
      if (!cId) markNotPersistent?.();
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
    setActiveIndex(!isSelected || !gallery.length ? null : 0);
  }, [isSelected, gallery.length]);

  const bulkAddFromPlaceholder = (media) => {
    const items = Array.isArray(media) ? media : [media];
    if (!items.length) return;
    const newItems = items.map((item, i) => ({
      title: item?.title || `Title ${i + 1}`,
      subtitle: "",
      images: [item?.url],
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

        <Style
          attributes={attributes}
          // id={`bigbImageGallery-${clientId}`}
          clientId={clientId}
        />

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
              columns={columns}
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
    isEditorSidebarOpened: !!select("core/edit-post")?.isEditorSidebarOpened(),
    device: editor?.getDeviceType?.()?.toLowerCase(),
    currentPostId: editor?.getCurrentPostId?.(),
    currentPostType: editor?.getCurrentPostType?.(),
  };
})(Edit);
