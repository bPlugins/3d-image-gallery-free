import { useState, useEffect, useRef } from "@wordpress/element";
import { __, sprintf } from "@wordpress/i18n";
import { ItemsPanel } from "../../../../../../bpl-tools/Components";
import GalleryPanel from "../GalleryItemPanel/GalleryItemPanel";
import { MediaUpload, MediaUploadCheck } from "@wordpress/block-editor";

import {
  PanelBody,
  PanelRow,
  TextControl,
  RangeControl,
  __experimentalUnitControl as UnitControl,
  Tooltip,
  Button,
  Dashicon,
  SelectControl,
  ToggleControl,
  CheckboxControl,
} from "@wordpress/components";
import { produce } from "immer";
import { format } from "date-fns";
import parseGalleryDate from "../../../../utils/parseGalleryDate";
import dateFormatOf from "../../../../utils/dateFormatOf";

// Settings Components
import DeviceField from "../DeviceField";
import {
  Label,
  ColorControl,
  ColorsControl,
  HelpPanel,
  InlineMediaUpload,
} from "../../../../../../bpl-tools/Components";

import {
  pxUnit,
  perUnit,
  emUnit,
} from "../../../../../../bpl-tools/utils/options";

import {
  galleryAttr,
  galleryOptions,
  getNewItemByStyle,
  styleItems,
} from "../../../../utils/options";
import { switchStyle } from "../../../../utils/styleSwitch";
import cssSafeAttributes from "../../../../utils/cssSafeAttributes";
import {
  metaFromMedia,
  metaToItemFields,
  realignImageMeta,
} from "../../../../utils/imageModel";
import { lookupAttachmentMetaDebounced } from "../../../../utils/attachmentLookup";
import decodeText from "../../../../utils/decodeText";
import { titleHint, subtitleHint } from "../../../../utils/cardNames";
import convertPxEm from "../../../../utils/convertPxEm";
import useUndoStep, { isListChange } from "../../../../utils/useUndoStep";

const General = ({
  attributes,
  setAttributes,
  device,
  activeIndex,
  setActiveIndex,
  activePhoto,
  setActivePhoto,
  photoClicks,
  shownClick,
}) => {
  const {
    gallery = [],
    slideSpeed,
    itemHeight,
    aspectRatio = "original",
    objectFit = "cover",
    showLightboxCounter = true,
    showLightboxFullscreen = true,
    showLightboxDownload = true,
    showLightboxShare = true,
    columns,
    columnGap,
    rowGap,
    styleSl,
    imagesData,
    albums = [],
    filter = {},
    watermark = {},
    disableRightClick = false,
    enableLightbox = true,
    enableLoadMore = false,
    imagesPerLoad = 10,
    loadMoreBtnText = "Load More",
    loadMoreBtnColors,
    loadMoreBtnTypo,
  } = attributes;

  const undoStep = useUndoStep();
  const [newAlbumName, setNewAlbumName] = useState("");
  const [globalDate, setGlobalDate] = useState(new Date());

  // A photo clicked in the preview comes into view in the sidebar.
  const photosPanel = useRef(null);
  useEffect(() => {
    if (photoClicks === shownClick.current) return;
    shownClick.current = photoClicks;
    photosPanel.current
      ?.querySelector(".bigb-bPlItemsPanel")
      ?.children[activePhoto]?.scrollIntoView({ block: "start" });
  }, [photoClicks]);

  const addAlbum = () => {
    const trimmed = (newAlbumName || "").trim();
    // "R&D" can be saved as "R&amp;D". "nature" and "Nature" would make two filter buttons.
    const key = trimmed.toLowerCase();
    if (!trimmed || albums.some((name) => decodeText(name).toLowerCase() === key)) return;
    undoStep(() => setAttributes({ albums: [...albums, trimmed] }));
    setNewAlbumName("");
  };

  const removeAlbum = (indexToRemove) => {
    const albumToRemove = albums[indexToRemove];
    const updatedAlbums = albums.filter((_, i) => i !== indexToRemove);
    const withoutAlbum = (item) => ({
      ...item,
      albs: Array.isArray(item?.albs)
        ? item.albs.filter((a) => a !== albumToRemove)
        : [],
    });
    undoStep(() =>
      setAttributes({
        albums: updatedAlbums,
        gallery: gallery.map(withoutAlbum),
        ...(Array.isArray(imagesData?.images) && {
          imagesData: { ...imagesData, images: imagesData.images.map(withoutAlbum) },
        }),
      }),
    );
  };

  // Add new gallery item
  const addGalleryItem = () => {
    const newGallery = [
      ...gallery,
      {
        title: "",
        subtitle: "",
        images: [],
        colors: {
          color: "#fff",
          bgType: "solid",
          bg: "#505a64d9",
        },
        btnColors: {
          color: "#fff",
          bgType: "solid",
          bg: "#000a1480",
        },
        albs: [],
      },
    ];
    undoStep(() => setAttributes({ gallery: newGallery }));
    setActiveIndex(newGallery.length - 1);
  };

  // Bulk-add Media Library selections as new gallery items (one image each),
  // instead of the New Item -> Add Image -> browse cycle repeated per photo.
  const bulkAddGalleryItems = (media) => {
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

    const newGallery = [...gallery, ...newItems];
    undoStep(() => setAttributes({ gallery: newGallery }));
    setActiveIndex(newGallery.length - 1);
  };

  // Same idea for styleOne (Polaroid): each selection becomes a new frame
  // in imagesData.images instead of one at a time via the sortable panel.
  const bulkAddImages = (media) => {
    const items = Array.isArray(media) ? media : [media];
    if (!items.length) return;

    const template = getNewItemByStyle(styleSl) || {};
    const existingImages = imagesData?.images || [];

    const dateFormat = dateFormatOf(imagesData?.globalDateFormat);

    // Only what the Media Library knows about the photo, no sample text.
    const newImages = items.map((item) => {
      const uploaded = new Date(item?.date || NaN);

      return {
        ...template,
        id: `${item?.id || Math.random().toString(36).substring(2, 9)}`,
        url: item?.url,
        ...metaToItemFields(metaFromMedia(item)),
        title: item?.title || "",
        description: item?.caption || item?.alt || "",
        date: Number.isNaN(uploaded.getTime()) ? "" : format(uploaded, dateFormat),
      };
    });

    undoStep(() =>
      setAttributes({
        imagesData: { ...imagesData, images: [...existingImages, ...newImages] },
      }),
    );
  };

  // Update gallery item safely
  // Always-current gallery for async callbacks (attachment lookups).
  const galleryRef = useRef(gallery);
  galleryRef.current = gallery;

  // Replace one group's image URLs in a single update, keeping each URL's
  // attachment meta attached to it. `extraMeta` maps url -> meta for new picks.
  const setGroupImages = (groupIndex, urls, extraMeta = {}) => {
    const g = galleryRef.current[groupIndex];
    if (!g) return;
    const aligned = realignImageMeta(g.images || [], g.imageMeta || [], urls);
    const imageMeta = aligned.map((m, i) => ({ ...m, ...(extraMeta[urls[i]] || {}) }));
    setAttributes({
      gallery: galleryRef.current.map((x, i) =>
        i === groupIndex ? { ...x, images: urls, imageMeta } : x,
      ),
    });
  };

  // After a URL is typed/picked, find out whether it is a Media Library
  // image and store its id/alt/size (external URLs resolve to nothing).
  const attachMetaToUrl = (groupIndex, url, slot) => {
    lookupAttachmentMetaDebounced(`group:${groupIndex}:${slot}`, url).then((meta) => {
      if (!meta.attachmentId) return;
      const g = galleryRef.current[groupIndex];
      // Target the exact slot that was edited (the same URL may appear twice).
      const idx = g?.images?.[slot] === url ? slot : (g?.images?.indexOf(url) ?? -1);
      if (idx < 0) return;
      // Copy per slot (NOT realigned by URL: duplicate URLs would share meta).
      const imageMeta = [...(g.imageMeta || [])];
      while (imageMeta.length < g.images.length) imageMeta.push({});
      const old = imageMeta[idx] || {};
      imageMeta[idx] = {
        ...old,
        ...meta,
        alt: old.alt !== undefined ? old.alt : meta.alt,
      };
      setAttributes({
        gallery: galleryRef.current.map((x, i) =>
          i === groupIndex ? { ...x, imageMeta } : x,
        ),
      });
    });
  };

  // Set one meta field (alt / decorative) on a single image slot.
  const setImageMetaField = (groupIndex, imgIndex, field, value) => {
    const g = galleryRef.current[groupIndex];
    if (!g) return;
    const imageMeta = [...(g.imageMeta || [])];
    while (imageMeta.length < (g.images || []).length) imageMeta.push({});
    imageMeta[imgIndex] = { ...(imageMeta[imgIndex] || {}), [field]: value };
    setAttributes({
      gallery: galleryRef.current.map((x, i) =>
        i === groupIndex ? { ...x, imageMeta } : x,
      ),
    });
  };

  const updateGallery = (type, val, otherIndex = false) => {
    const prevGroup = gallery[activeIndex];
    const newGallery = produce(gallery, (draft) => {
      // Guard clause: exit if activeIndex invalid
      if (
        activeIndex === null ||
        activeIndex < 0 ||
        activeIndex >= draft.length
      ) {
        return;
      }

      if (false !== otherIndex) {
        if (
          Array.isArray(draft[activeIndex][type]) &&
          otherIndex >= 0 &&
          otherIndex < draft[activeIndex][type].length
        ) {
          draft[activeIndex][type][otherIndex] = val;
        }
      } else {
        draft[activeIndex][type] = val;
      }

      // Keep per-image meta aligned with its URL when the list changes.
      if (type === "images" && prevGroup) {
        draft[activeIndex].imageMeta = realignImageMeta(
          prevGroup.images || [],
          prevGroup.imageMeta || [],
          draft[activeIndex].images || [],
        );
        // A URL typed into one slot is a different image: it must not inherit
        // the metadata of an identical URL elsewhere in the list.
        if (false !== otherIndex && typeof val === "string") {
          draft[activeIndex].imageMeta[otherIndex] = {};
        }
      }
    });
    setAttributes({ gallery: newGallery });
    if (type === "images" && false !== otherIndex && typeof val === "string") {
      attachMetaToUrl(activeIndex, val, otherIndex);
    }
  };

  // Duplicate gallery item
  const duplicateGallery = (e) => {
    e.preventDefault();
    if (
      activeIndex === null ||
      activeIndex < 0 ||
      activeIndex >= gallery.length
    )
      return;

    const newGallery = [
      ...gallery.slice(0, activeIndex + 1),
      { ...gallery[activeIndex] },
      ...gallery.slice(activeIndex + 1),
    ];
    undoStep(() => setAttributes({ gallery: newGallery }));
    setActiveIndex(activeIndex + 1);
  };

  // Remove gallery item
  const removeGallery = (e) => {
    e.preventDefault();
    if (
      activeIndex === null ||
      activeIndex < 0 ||
      activeIndex >= gallery.length
    )
      return;

    const newGallery = [
      ...gallery.slice(0, activeIndex),
      ...gallery.slice(activeIndex + 1),
    ];
    undoStep(() => setAttributes({ gallery: newGallery }));

    // Set new active index safely
    const newIndex = activeIndex === 0 ? 0 : activeIndex - 1;
    setActiveIndex(newGallery.length > 0 ? newIndex : null);
  };

  // Active gallery item safely destructured
  const activeItem = gallery?.[activeIndex] || {};
  const {
    title = "",
    subtitle = "",
    images = [],
    colors = {},
    btnColors = {},
  } = activeItem;

  const updateStyle = (newStyle) => {
    const patch = switchStyle(attributes, newStyle, {
      styleItems,
      galleryAttr,
      getNewItemByStyle,
    });
    if (Object.keys(patch).length) setAttributes(patch);
  };

  // A gallery made with another plugin version can hold a style that is not in the list.
  const styleOptions = galleryOptions.some(({ value }) => value === styleSl)
    ? galleryOptions
    : [
        { label: __("Select a style", "3d-image-gallery"), value: styleSl, disabled: true },
        ...galleryOptions,
      ];

  return (
    <>
      <HelpPanel
        slug="3d-image-gallery"
        docsLink="https://wordpress.org/plugins/3d-image-gallery/#faq"
      />
      <PanelBody
        className="bigb-bPlPanelBody"
        title={__("Gallery", "3d-image-gallery")}
        initialOpen={true}>
        <SelectControl
          label={__("Choose a Style", "3d-image-gallery")}
          value={styleSl}
          options={styleOptions}
          onChange={updateStyle}
        />
      </PanelBody>

      {/* Style One */}
      {styleSl === "styleOne" && (
        <>
          <PanelBody
            // A click in the preview opens the panel again, on the clicked photo.
            key={photoClicks}
            ref={photosPanel}
            className="bigb-bPlPanelBody"
            title={`${__("Gallery Images", "3d-image-gallery")} (${(imagesData?.images || []).length})`}
            initialOpen={true}>
            <MediaUploadCheck>
              <MediaUpload
                onSelect={bulkAddImages}
                allowedTypes={["image"]}
                multiple="add"
                render={({ open }) => (
                  <Button
                    variant="secondary"
                    className="bigb-wide-btn"
                    icon="admin-media"
                    onClick={open}>
                    {__("Bulk Add from Media Library", "3d-image-gallery")}
                  </Button>
                )}
              />
            </MediaUploadCheck>
            <ItemsPanel
              styleSl={styleSl}
              attributes={imagesData}
              setAttributes={(newImages) => {
                const save = () =>
                  setAttributes({
                    imagesData: { ...imagesData, ...newImages },
                  });
                if (isListChange(imagesData?.images, newImages?.images)) undoStep(save);
                else save();
              }}
              device={device}
              arrKey="images"
              activeIndex={activePhoto}
              setActiveIndex={setActivePhoto}
              newItem={getNewItemByStyle(styleSl)}
              ItemSettings={GalleryPanel}
              itemLabel={__("Image", "3d-image-gallery")}
              design="sortable"
              premiumProps={{ rootAttributes: attributes }}
            />
          </PanelBody>

          <PanelBody
            className="bigb-bPlPanelBody"
            title={__("Date Stamp Settings", "3d-image-gallery")}
            initialOpen={false}>
            <ToggleControl
              label={__("Show Date on Images", "3d-image-gallery")}
              checked={imagesData?.showDate}
              onChange={(showDate) => {
                setAttributes({ imagesData: { ...imagesData, showDate } });
              }}
            />

            {imagesData?.showDate && (
              <>
                <SelectControl
                  label={__("Global Date Format", "3d-image-gallery")}
                  value={dateFormatOf(imagesData?.globalDateFormat)}
                  options={[
                    { value: "MM-dd-yyyy", label: "MM-DD-YYYY" },
                    { value: "yyyy-MM-dd", label: "YYYY-MM-DD" },
                    { value: "dd/MM/yyyy", label: "DD/MM/YYYY" },
                    { value: "MMMM d, yyyy", label: __("Month D, YYYY", "3d-image-gallery") },
                  ]}
                  onChange={(globalDateFormat) => {
                    const newImages = (imagesData?.images || []).map((img) => {
                      try {
                        const parsed = parseGalleryDate(img.date);
                        if (parsed) {
                          return {
                            ...img,
                            date: format(parsed, globalDateFormat),
                          };
                        }
                      } catch (e) {
                        // ignore
                      }
                      return img;
                    });

                    setAttributes({
                      imagesData: {
                        ...imagesData,
                        globalDateFormat,
                        images: newImages,
                      },
                    });
                  }}
                />
                <div className="bigb-field">
                  <Label className="" htmlFor="bigb-global-date">
                    {__("Apply Global Date (Sets date for all images)", "3d-image-gallery")}
                  </Label>
                  <input
                    id="bigb-global-date"
                    type="date"
                    className="bigb-datepicker-input"
                    value={format(globalDate, "yyyy-MM-dd")}
                    onChange={(e) => {
                      const date = new Date(`${e.target.value}T00:00:00`);
                      if (Number.isNaN(date.getTime())) return;
                      setGlobalDate(date);
                      try {
                        const formattedDate = format(
                          date,
                          dateFormatOf(imagesData?.globalDateFormat),
                        );
                        const newImages = (imagesData?.images || []).map(
                          (img) => ({
                            ...img,
                            date: formattedDate,
                          }),
                        );
                        setAttributes({
                          imagesData: {
                            ...imagesData,
                            images: newImages,
                          },
                        });
                      } catch (e) {
                        // ignore
                      }
                    }}
                  />
                </div>
              </>
            )}
          </PanelBody>
        </>
      )}

      {styleSl === "styleDefault" && (
        <>
          <PanelBody
            className="bigb-bPlPanelBody"
            title={__("Add or Remove Items", "3d-image-gallery")}>
            {activeIndex !== null &&
              activeIndex >= 0 &&
              activeIndex < gallery.length && (
                <div className="bigb-edit-item">
                  <div className="bigb-field-head">
                    <h3 className="bigb-section-title">
                      {sprintf(
                        // translators: 1: position of the item in the gallery, 2: number of items.
                        __("Item %1$d of %2$d", "3d-image-gallery"),
                        activeIndex + 1,
                        gallery.length,
                      )}
                    </h3>
                    <Button
                      size="small"
                      icon="arrow-up-alt2"
                      label={__("Previous item", "3d-image-gallery")}
                      // Unlike disabled, this keeps the keyboard focus on the button.
                      aria-disabled={activeIndex === 0}
                      onClick={() => activeIndex > 0 && setActiveIndex(activeIndex - 1)}
                    />
                    <Button
                      size="small"
                      icon="arrow-down-alt2"
                      label={__("Next item", "3d-image-gallery")}
                      aria-disabled={activeIndex === gallery.length - 1}
                      onClick={() => activeIndex < gallery.length - 1 && setActiveIndex(activeIndex + 1)}
                    />
                  </div>

                  {images?.map((img, i) => (
                    <div key={i} className="bigb-image-row">
                    <PanelRow>
                      <InlineMediaUpload
                        value={decodeText(img)}
                        types={["image"]}
                        onChange={(val) => updateGallery("images", val, i)}
                        placeholder={__(
                          "Enter gallery image url",
                          "3d-image-gallery",
                        )}
                      />

                      <Tooltip
                        text={__("Remove this Image", "3d-image-gallery")}
                        placement="top"
                        position="top">
                        <Button
                          aria-label={__("Remove this Image", "3d-image-gallery")}
                          onClick={(e) => {
                            e.preventDefault();
                            updateGallery("images", [
                              ...images.slice(0, i),
                              ...images.slice(i + 1),
                            ]);
                          }}>
                          <Dashicon icon="no" />
                        </Button>
                      </Tooltip>
                    </PanelRow>
                    {img && (
                      <>
                        <TextControl
                          label={__("Alt Text", "3d-image-gallery")}
                          value={decodeText(activeItem?.imageMeta?.[i]?.alt) || ""}
                          disabled={Boolean(activeItem?.imageMeta?.[i]?.decorative)}
                          onChange={(val) =>
                            setImageMetaField(activeIndex, i, "alt", val)
                          }
                          help={__(
                            "Describes this image for screen readers and search engines.",
                            "3d-image-gallery",
                          )}
                        />
                        <ToggleControl
                          label={__("Decorative image (no alt text)", "3d-image-gallery")}
                          checked={Boolean(activeItem?.imageMeta?.[i]?.decorative)}
                          onChange={(val) =>
                            setImageMetaField(activeIndex, i, "decorative", val)
                          }
                        />
                      </>
                    )}
                    </div>
                  ))}

                  <div className="bigb-btn-row">
                    <Button
                      variant="secondary"
                      icon="plus"
                      onClick={() => updateGallery("images", [...images, ""])}>
                      {__("Add Image", "3d-image-gallery")}
                    </Button>

                    <MediaUploadCheck>
                      <MediaUpload
                        onSelect={(media) => {
                          const items = Array.isArray(media) ? media : [media];
                          const picked = items.filter((m) => m?.url);
                          const extraMeta = {};
                          picked.forEach((m) => {
                            extraMeta[m.url] = metaFromMedia(m);
                          });
                          setGroupImages(
                            activeIndex,
                            [...images.filter(Boolean), ...picked.map((m) => m.url)],
                            extraMeta,
                          );
                        }}
                        allowedTypes={["image"]}
                        multiple="add"
                        render={({ open }) => (
                          <Button
                            variant="secondary"
                            onClick={open}>
                            {__("Bulk Add Images", "3d-image-gallery")}
                          </Button>
                        )}
                      />
                    </MediaUploadCheck>
                  </div>

                  <TextControl
                    label={__("Title", "3d-image-gallery")}
                    placeholder={titleHint(activeIndex)}
                    value={decodeText(title)}
                    onChange={(val) => updateGallery("title", val)}
                  />

                  <TextControl
                    label={__("Subtitle", "3d-image-gallery")}
                    placeholder={subtitleHint(activeIndex)}
                    value={decodeText(subtitle)}
                    onChange={(val) => updateGallery("subtitle", val)}
                  />

                  <TextControl
                    label={__("Custom Link", "3d-image-gallery")}
                    value={decodeText(activeItem?.link) || ""}
                    onChange={(val) => updateGallery("link", val)}
                    help={__(
                      "If provided, clicking this item will open the link instead of the lightbox.",
                      "3d-image-gallery",
                    )}
                  />

                  {albums?.length > 0 && (
                    <div className="bigb-field">
                      <Label className="">
                        {__("Assign to albums", "3d-image-gallery")}
                      </Label>
                      <div className="bigb-item-album-list">
                        {albums.map((albumName) => {
                          const currentAlbs = Array.isArray(activeItem?.albs)
                            ? activeItem.albs
                            : [];
                          const isChecked = currentAlbs.includes(albumName);
                          return (
                            <CheckboxControl
                              key={albumName}
                              label={decodeText(albumName)}
                              checked={isChecked}
                              onChange={(checked) => {
                                const nextAlbs = checked
                                  ? [...currentAlbs, albumName]
                                  : currentAlbs.filter((a) => a !== albumName);
                                updateGallery("albs", nextAlbs);
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <ColorsControl
                    label={__("Colors", "3d-image-gallery")}
                    value={cssSafeAttributes(colors)}
                    onChange={(val) => updateGallery("colors", val)}
                    defaults={{
                      color: "#fff",
                      bgType: "solid",
                      bg: "#505a64d9",
                    }}
                  />

                  <ColorsControl
                    label={__("Button Colors", "3d-image-gallery")}
                    value={cssSafeAttributes(btnColors)}
                    onChange={(val) => updateGallery("btnColors", val)}
                    defaults={{
                      color: "#fff",
                      bgType: "solid",
                      bg: "#000a1480",
                    }}
                  />

                  <div className="bigb-btn-row">
                    <Button variant="secondary" icon="admin-page" onClick={duplicateGallery}>
                      {__("Duplicate", "3d-image-gallery")}
                    </Button>
                    <Button variant="secondary" isDestructive icon="trash" onClick={removeGallery}>
                      {__("Remove", "3d-image-gallery")}
                    </Button>
                  </div>
                </div>
              )}

            <Button
              variant="primary"
              className="bigb-wide-btn"
              icon="plus"
              onClick={addGalleryItem}>
              {__("Add New Gallery Item", "3d-image-gallery")}
            </Button>

            <MediaUploadCheck>
              <MediaUpload
                onSelect={bulkAddGalleryItems}
                allowedTypes={["image"]}
                multiple="add"
                render={({ open }) => (
                  <Button
                    variant="secondary"
                    className="bigb-wide-btn"
                    icon="admin-media"
                    onClick={open}>
                    {__("Bulk Add from Media Library", "3d-image-gallery")}
                  </Button>
                )}
              />
            </MediaUploadCheck>
          </PanelBody>

          <PanelBody
            className="bigb-bPlPanelBody"
            title={__("Gallery Settings", "3d-image-gallery")}
            initialOpen={false}>
            <RangeControl
              label={__("Slide Speed (in seconds)", "3d-image-gallery")}
              value={slideSpeed}
              onChange={(val) => setAttributes({ slideSpeed: val })}
              min={0.5}
              max={10}
              step={0.01}
              beforeIcon="slides"
            />

            <SelectControl
              label={__("Aspect Ratio", "3d-image-gallery")}
              value={aspectRatio}
              options={[
                { label: __("Original (Custom Height)", "3d-image-gallery"), value: "original" },
                { label: __("Square (1:1)", "3d-image-gallery"), value: "1 / 1" },
                { label: __("Standard (4:3)", "3d-image-gallery"), value: "4 / 3" },
                { label: __("Widescreen (16:9)", "3d-image-gallery"), value: "16 / 9" },
                { label: __("Classic Photo (3:2)", "3d-image-gallery"), value: "3 / 2" },
                { label: __("Portrait (9:16)", "3d-image-gallery"), value: "9 / 16" },
              ]}
              onChange={(val) => setAttributes({ aspectRatio: val })}
            />

            {aspectRatio !== "original" && (
              <SelectControl
                label={__("Thumbnail Object Fit", "3d-image-gallery")}
                value={objectFit}
                options={[
                  { label: __("Cover (Crop to fill)", "3d-image-gallery"), value: "cover" },
                  { label: __("Contain (Fit inside)", "3d-image-gallery"), value: "contain" },
                  { label: __("Fill (Stretch)", "3d-image-gallery"), value: "fill" },
                ]}
                onChange={(val) => setAttributes({ objectFit: val })}
              />
            )}

            {(!aspectRatio || aspectRatio === "original") && (
              <UnitControl
                label={__("Item Height", "3d-image-gallery")}
                value={itemHeight}
                onChange={(val) => setAttributes({ itemHeight: convertPxEm(itemHeight, val) })}
                units={[pxUnit(), emUnit()]}
              />
            )}
          </PanelBody>

          <PanelBody
            className="bigb-bPlPanelBody"
            title={__("Layout Settings", "3d-image-gallery")}
            initialOpen={false}>
            <DeviceField label={__("Columns", "3d-image-gallery")}>
              <RangeControl
                label={__("Columns", "3d-image-gallery")}
                hideLabelFromVision
                value={columns?.[device]}
                onChange={(val) => {
                  setAttributes({
                    columns: { ...columns, [device]: val },
                  });
                }}
                min={1}
                max={6}
                step={1}
                beforeIcon="grid-view"
                help={__("Tablet is used on screens up to 768px wide, Mobile up to 576px.", "3d-image-gallery")}
              />
            </DeviceField>

            <UnitControl
              label={__("Column Gap", "3d-image-gallery")}
              value={columnGap}
              onChange={(val) => setAttributes({ columnGap: val })}
              units={[pxUnit(), perUnit(), emUnit()]}
            />

            <UnitControl
              label={__("Row Gap", "3d-image-gallery")}
              value={rowGap}
              onChange={(val) => setAttributes({ rowGap: val })}
              units={[pxUnit(), perUnit(), emUnit()]}
            />
          </PanelBody>
        </>
      )}

      {(styleSl === "styleDefault" || styleSl === "styleOne") && (
        <>
          <PanelBody
            className="bigb-bPlPanelBody"
            title={__("Advanced Settings", "3d-image-gallery")}
            initialOpen={false}>
            <h3 className="bigb-section-title">{__("Lightbox", "3d-image-gallery")}</h3>
            <ToggleControl
              label={__("Enable Lightbox Popup", "3d-image-gallery")}
              checked={enableLightbox}
              onChange={(val) => setAttributes({ enableLightbox: val })}
            />
            {enableLightbox && (
              <>
                <ToggleControl
                  label={__("Show Lightbox Image Counter", "3d-image-gallery")}
                  checked={showLightboxCounter}
                  onChange={(val) => setAttributes({ showLightboxCounter: val })}
                  help={__(
                    "Display current image index and total count (e.g. 1 / 10).",
                    "3d-image-gallery"
                  )}
                />
                <ToggleControl
                  label={__("Show Lightbox Fullscreen Button", "3d-image-gallery")}
                  checked={showLightboxFullscreen}
                  onChange={(val) => setAttributes({ showLightboxFullscreen: val })}
                  help={__(
                    "Allow visitors to expand the image popup to full screen.",
                    "3d-image-gallery"
                  )}
                />
                <ToggleControl
                  label={__("Show Lightbox Download Button", "3d-image-gallery")}
                  checked={showLightboxDownload}
                  onChange={(val) => setAttributes({ showLightboxDownload: val })}
                  help={__(
                    "Allow visitors to download the full-resolution image.",
                    "3d-image-gallery"
                  )}
                />
                <ToggleControl
                  label={__("Show Lightbox Share / Copy Link Button", "3d-image-gallery")}
                  checked={showLightboxShare}
                  onChange={(val) => setAttributes({ showLightboxShare: val })}
                  help={__(
                    "Allow visitors to share or copy the direct image link.",
                    "3d-image-gallery"
                  )}
                />
              </>
            )}
            <h3 className="bigb-section-title">{__("Load More", "3d-image-gallery")}</h3>
            <ToggleControl
              label={__("Enable Load More", "3d-image-gallery")}
              checked={enableLoadMore}
              onChange={(val) => setAttributes({ enableLoadMore: val })}
              help={__(
                "Improve performance by loading a limited number of images initially.",
                "3d-image-gallery",
              )}
            />
            {enableLoadMore && (
              <>
                <RangeControl
                  label={__("Images Per Load", "3d-image-gallery")}
                  value={imagesPerLoad}
                  onChange={(val) => setAttributes({ imagesPerLoad: val })}
                  min={1}
                  max={50}
                />
                <TextControl
                  label={__("Load More Button Text", "3d-image-gallery")}
                  value={decodeText(loadMoreBtnText)}
                  onChange={(val) => setAttributes({ loadMoreBtnText: val })}
                />
                  <ColorsControl
                    label={__("Button Colors", "3d-image-gallery")}
                    value={cssSafeAttributes(loadMoreBtnColors)}
                    onChange={(val) =>
                      setAttributes({ loadMoreBtnColors: val })
                    }
                    defaults={{
                      color: "#ffffff",
                      bgType: "solid",
                      bg: "#146ef5",
                    }}
                  />
                <RangeControl
                  label={__("Button Font Size", "3d-image-gallery")}
                  value={loadMoreBtnTypo?.fontSize}
                  onChange={(val) =>
                    setAttributes({
                      loadMoreBtnTypo: { ...loadMoreBtnTypo, fontSize: val },
                    })
                  }
                  min={10}
                  max={50}
                />
                <RangeControl
                  label={__("Button Border Radius", "3d-image-gallery")}
                  value={loadMoreBtnTypo?.borderRadius}
                  onChange={(val) =>
                    setAttributes({
                      loadMoreBtnTypo: {
                        ...loadMoreBtnTypo,
                        borderRadius: val,
                      },
                    })
                  }
                  min={0}
                  max={100}
                />
              </>
            )}

            <h3 className="bigb-section-title">{__("Protection", "3d-image-gallery")}</h3>
            <ToggleControl
              label={__("Disable Right Click", "3d-image-gallery")}
              checked={disableRightClick}
              onChange={(val) => setAttributes({ disableRightClick: val })}
              help={__(
                "Blocks the right-click menu on photos. The lightbox Download button has its own switch.",
                "3d-image-gallery",
              )}
            />
          </PanelBody>

          <PanelBody
            className="bigb-bPlPanelBody"
            title={__("Albums & Filter Bar", "3d-image-gallery")}
            initialOpen={false}>
            <ToggleControl
              label={__("Enable Filter Bar", "3d-image-gallery")}
              checked={filter?.display || false}
              onChange={(display) =>
                setAttributes({ filter: { ...filter, display } })
              }
            />

            {filter?.display && (
              <>
                <TextControl
                  label={__('"All" Button Text', "3d-image-gallery")}
                  value={decodeText(filter?.allText) ?? "All"}
                  onChange={(allText) =>
                    setAttributes({ filter: { ...filter, allText } })
                  }
                />
                <SelectControl
                  label={__("Filter Alignment", "3d-image-gallery")}
                  value={filter?.align || "center"}
                  options={[
                    { label: __("Left", "3d-image-gallery"), value: "left" },
                    { label: __("Center", "3d-image-gallery"), value: "center" },
                    { label: __("Right", "3d-image-gallery"), value: "right" },
                  ]}
                  onChange={(align) =>
                    setAttributes({ filter: { ...filter, align } })
                  }
                />
              </>
            )}

            <div className="bigb-field">
              <Label className="">
                {__("Manage Albums / Categories", "3d-image-gallery")}
              </Label>
              <div className="bigb-album-add-row">
                <TextControl
                  label={__("New album name", "3d-image-gallery")}
                  hideLabelFromVision
                  placeholder={__("New album name...", "3d-image-gallery")}
                  value={newAlbumName}
                  onChange={setNewAlbumName}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addAlbum();
                    }
                  }}
                />
                <Button variant="primary" onClick={addAlbum}>
                  {__("Add", "3d-image-gallery")}
                </Button>
              </div>

              {albums?.length > 0 && (
                <div className="bigb-album-chips">
                  {albums.map((alb, i) => (
                    <span key={i} className="bigb-album-chip">
                      {decodeText(alb)}
                      <Button
                        className="bigb-album-remove"
                        onClick={() => removeAlbum(i)}
                        label={__("Delete album", "3d-image-gallery")}>
                        <Dashicon icon="no" size={14} />
                      </Button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </PanelBody>

          <PanelBody
            className="bigb-bPlPanelBody"
            title={__("Watermark", "3d-image-gallery")}
            initialOpen={false}>
            <ToggleControl
              label={__("Enable Watermark", "3d-image-gallery")}
              checked={watermark?.enable || false}
              onChange={(enable) =>
                setAttributes({ watermark: { ...watermark, enable } })
              }
            />

            {watermark?.enable && (
              <>
                <SelectControl
                  label={__("Watermark Type", "3d-image-gallery")}
                  value={watermark?.type || "text"}
                  options={[
                    { label: __("Text", "3d-image-gallery"), value: "text" },
                    {
                      label: __("Image / Logo", "3d-image-gallery"),
                      value: "image",
                    },
                  ]}
                  onChange={(type) =>
                    setAttributes({ watermark: { ...watermark, type } })
                  }
                />

                {watermark?.type === "image" ? (
                  <InlineMediaUpload
                    label={__("Watermark Logo", "3d-image-gallery")}
                    value={decodeText(watermark?.image) || ""}
                    types={["image"]}
                    onChange={(image) =>
                      setAttributes({ watermark: { ...watermark, image } })
                    }
                  />
                ) : (
                  <>
                    <TextControl
                      label={__("Watermark Text", "3d-image-gallery")}
                      value={decodeText(watermark?.text) || ""}
                      onChange={(text) =>
                        setAttributes({ watermark: { ...watermark, text } })
                      }
                    />

                    <RangeControl
                      label={__("Font Size (px)", "3d-image-gallery")}
                      value={watermark?.fontSize || 14}
                      onChange={(fontSize) =>
                        setAttributes({ watermark: { ...watermark, fontSize } })
                      }
                      min={10}
                      max={48}
                    />

                    <ColorControl
                      label={__("Text Color", "3d-image-gallery")}
                      value={cssSafeAttributes(watermark?.color) || "#ffffff"}
                      onChange={(color) =>
                        setAttributes({
                          watermark: { ...watermark, color: color || "#ffffff" },
                        })
                      }
                      defaultColor="#ffffff"
                    />
                  </>
                )}

                <SelectControl
                  label={__("Position", "3d-image-gallery")}
                  value={watermark?.position || "bottom-right"}
                  options={[
                    {
                      label: __("Bottom Right", "3d-image-gallery"),
                      value: "bottom-right",
                    },
                    {
                      label: __("Bottom Left", "3d-image-gallery"),
                      value: "bottom-left",
                    },
                    {
                      label: __("Top Right", "3d-image-gallery"),
                      value: "top-right",
                    },
                    {
                      label: __("Top Left", "3d-image-gallery"),
                      value: "top-left",
                    },
                    {
                      label: __("Center", "3d-image-gallery"),
                      value: "center",
                    },
                  ]}
                  onChange={(position) =>
                    setAttributes({ watermark: { ...watermark, position } })
                  }
                />

                <RangeControl
                  label={__("Opacity", "3d-image-gallery")}
                  value={
                    watermark?.opacity !== undefined ? watermark.opacity : 0.7
                  }
                  onChange={(opacity) =>
                    setAttributes({ watermark: { ...watermark, opacity } })
                  }
                  min={0.1}
                  max={1}
                  step={0.05}
                />

                <SelectControl
                  label={__("Apply On", "3d-image-gallery")}
                  value={watermark?.applyOn || "both"}
                  options={[
                    {
                      label: __("Both Gallery & Lightbox", "3d-image-gallery"),
                      value: "both",
                    },
                    {
                      label: __("Gallery Cards Only", "3d-image-gallery"),
                      value: "gallery",
                    },
                    {
                      label: __("Lightbox Popup Only", "3d-image-gallery"),
                      value: "popup",
                    },
                  ]}
                  onChange={(applyOn) =>
                    setAttributes({ watermark: { ...watermark, applyOn } })
                  }
                />
              </>
            )}
          </PanelBody>
        </>
      )}
    </>
  );
};

export default General;
