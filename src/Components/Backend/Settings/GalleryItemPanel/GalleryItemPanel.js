import {
  __experimentalInputControl as InputControl,
  TextareaControl,
  TextControl,
  ToggleControl,
  SelectControl,
  CheckboxControl,
} from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import { produce } from "immer";
import {
  InlineMediaUpload,
  Label,
} from "../../../../../../bpl-tools/Components";
import { useState, useRef } from "react";
import { metaToItemFields } from "../../../../utils/imageModel";
import { lookupAttachmentMetaDebounced } from "../../../../utils/attachmentLookup";
import { withBundledDemoImages } from "../../../../utils/bundledDemoImages";
import decodeText from "../../../../utils/decodeText";
import { format } from "date-fns";
import parseGalleryDate, { galleryDateFormat } from "../../../../utils/parseGalleryDate";
import dateFormatOf from "../../../../utils/dateFormatOf";

// Native date input value helpers (yyyy-MM-dd).
const isoDay = (d) => format(d, "yyyy-MM-dd");
const parseDay = (v) => {
  const d = new Date(`${v}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
};

const GalleryPanel = ({
  styleSl,
  attributes,
  setAttributes,
  arrKey,
  index,
  setActiveIndex = false,
  premiumProps,
}) => {
  const items = attributes[arrKey] || [];
  const item = items[index] || {};

  // Read from the item on every render, so sorting or a global date never leaves an old one here.
  const itemDate = parseGalleryDate(item?.date);
  const [pickedFormat, setPickedFormat] = useState("");
  const dateFormat =
    galleryDateFormat(item?.date) ||
    pickedFormat ||
    dateFormatOf(attributes?.globalDateFormat);

  const attributesRef = useRef(attributes);
  attributesRef.current = attributes;


  const changeImageUrl = (url) => {
    const items = attributes[arrKey];
    if (!items?.[index]) return;
    const newItems = produce(items, (draft) => {
      draft[index].url = url;
      delete draft[index].attachmentId;
      delete draft[index].naturalWidth;
      delete draft[index].naturalHeight;
    });
    setAttributes({ [arrKey]: newItems });
    if (setActiveIndex) setActiveIndex(index);

    lookupAttachmentMetaDebounced(`item:${arrKey}:${index}`, url).then((meta) => {
      if (!meta.attachmentId) return;
      const cur = attributesRef.current[arrKey];
      if (cur?.[index]?.url !== url) return;
      const fields = metaToItemFields(meta);
      if (cur[index].alt) delete fields.alt;
      setAttributes({
        [arrKey]: cur.map((it, i) => (i === index ? { ...it, ...fields } : it)),
      });
    });
  };

  const updateGalleryItems = (property, val, childProperty = null) => {
    const items = attributes[arrKey];
    if (!items?.[index]) return;

    const newItems = produce(items, (draft) => {
      if (childProperty !== null) {
        if (!draft[index][property]) draft[index][property] = {};
        draft[index][property][childProperty] = val;
      } else {
        draft[index][property] = val;
      }
    });

    setAttributes({ [arrKey]: newItems });
    if (setActiveIndex) setActiveIndex(index);
  };

  // Available format options
  const formatOptions = [
    { value: "MM-dd-yyyy", label: "MM-DD-YYYY" },
    { value: "yyyy-MM-dd", label: "YYYY-MM-DD" },
    { value: "dd/MM/yyyy", label: "DD/MM/YYYY" },
    { value: "MMMM d, yyyy", label: __("Month D, YYYY", "3d-image-gallery") },
  ];

  // Handle format change
  const handleFormatChange = (newFormat) => {
    setPickedFormat(newFormat);
    if (itemDate) updateGalleryItems("date", format(itemDate, newFormat));
  };



  return (
    <div>
      <InlineMediaUpload
        label={__("Image", "3d-image-gallery")}
        value={withBundledDemoImages(decodeText(items[index]?.url))}
        onChange={changeImageUrl}
        type="image"
        size="full"
      />

      <div style={{ marginTop: "20px" }}></div>

      {styleSl === "styleOne" && (
        <>
          <InputControl
            type="text"
            label={__("Title", "3d-image-gallery")}
            value={decodeText(items[index]?.title)}
            onChange={(title) => updateGalleryItems("title", title)}
          />
        </>
      )}

      <div style={{ marginTop: "20px" }}></div>

      <TextControl
        label={__("Alt Text", "3d-image-gallery")}
        value={decodeText(items[index]?.alt) || ""}
        disabled={Boolean(items[index]?.decorative)}
        onChange={(val) => updateGalleryItems("alt", val)}
        help={__(
          "Describes the image for screen readers and search engines.",
          "3d-image-gallery",
        )}
      />
      <ToggleControl
        label={__("Decorative image (no alt text)", "3d-image-gallery")}
        checked={Boolean(items[index]?.decorative)}
        onChange={(val) => updateGalleryItems("decorative", val)}
      />
      <div style={{ marginTop: "20px" }}></div>

      {styleSl === "styleOne" && (
        <>
          <TextareaControl
            type="text"
            label={__("Subtitle", "3d-image-gallery")}
            value={decodeText(items[index]?.description)}
            onChange={(description) =>
              updateGalleryItems("description", description)
            }
            cols={10}
            rows={2}
          />
          <div style={{ marginTop: "20px" }}></div>
          <TextControl
            label={__("Custom Link", "3d-image-gallery")}
            value={decodeText(items[index]?.link) || ""}
            onChange={(link) => updateGalleryItems("link", link)}
            help={__("If provided, clicking this item will open the link.", "3d-image-gallery")}
          />
        </>
      )}

      <div style={{ marginTop: "20px" }}></div>

      {/* Dropdown to select date format */}
      {styleSl === "styleOne" && (
        <>
          {(attributes?.showDate ?? premiumProps?.rootAttributes?.imagesData?.showDate) && (
            <div className="bigb-item-date-section">
              <SelectControl
                label={__("Date Format", "3d-image-gallery")}
                id={`bigb-format-select-${index}`}
                value={dateFormat}
                options={formatOptions}
                onChange={handleFormatChange}
              />
              
              <div style={{ marginTop: "10px" }}>
                <Label className="bigb-bPlMB5">{__("Item Date:", "3d-image-gallery")}</Label>
                <div style={{ width: "100%", marginTop: "4px" }}>
                  <input
                    type="date"
                    className="bigb-datepicker-input"
                    value={itemDate ? isoDay(itemDate) : ""}
                    onChange={(e) => {
                      const date = parseDay(e.target.value);
                      if (!date) return;
                      updateGalleryItems("date", format(date, dateFormat));
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          <div style={{ marginTop: "20px" }}></div>

          {premiumProps?.rootAttributes?.albums?.length > 0 && (
            <div className="bigb-item-albums">
              <Label className="bigb-bPlMB5">
                {__("Assign to Albums:", "3d-image-gallery")}
              </Label>
              <div className="bigb-item-album-list">
                {premiumProps.rootAttributes.albums.map((albumName) => {
                  const currentAlbs = Array.isArray(item?.albs) ? item.albs : [];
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
                        updateGalleryItems("albs", nextAlbs);
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      <div style={{ marginTop: "20px" }}></div>
    </div>
  );
};

export default GalleryPanel;
