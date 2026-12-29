import { __ } from "@wordpress/i18n";
import {
  PanelBody,
  PanelRow,
  __experimentalNumberControl as NumberControl,
  __experimentalUnitControl as UnitControl,
} from "@wordpress/components";
import {
  Background,
  BoxControl,
  ColorControl,
  ColorsControl,
  Label,
  ShadowControl,
  Typography,
} from "../../../../../../bpl-tools/Components";

import DeviceSwitch from "../DeviceSwitch";
import { updateData } from "../../../../../../bpl-tools/utils/functions";
import CustomShadowControl from "../../../../utils/functions";
import cssSafeAttributes from "../../../../utils/cssSafeAttributes";

const Style = ({ setAttributes, attributes, device }) => {
  const { styles } = attributes;
  const {
    title,
    description,
    container,
    shadow,
    hoverShadow,
    date,
    modal,
    card,
  } = styles || {};

  const {
    background,
    shadow: galleryShadow,
    hoverShadow: galleryHoverShadow,
    titleTypo,
    subtitleTypo,
    styleSl,
    filter,
    albums,
    filterBtnColors,
    filterBtnActiveColors,
    filterBtnTypo,
  } = attributes;

  return (
    <>
      {styleSl === "styleDefault" && (
        <>
          <PanelBody
            className="bigb-bPlPanelBody"
            title={__("Gallery", "3d-image-gallery")}
            initialOpen={true}>
              <Background
                value={background}
                onChange={(val) => setAttributes({ background: val })}
                defaults={{
                  type: "gradient",
                  gradient: "linear-gradient(#ff5f6d, #ffc371)",
                }}
                isImage={false}
              />

              <CustomShadowControl
                label={__("Shadow", "3d-image-gallery")}
                value={galleryShadow}
                onChange={(val) => setAttributes({ shadow: val })}
                defaults={{
                  vOffset: "4px",
                  blur: "4px",
                  spreed: "0px",
                  color: "#000a1459",
                }}
              />

              <CustomShadowControl
                label={__("Hover Shadow", "3d-image-gallery")}
                value={galleryHoverShadow}
                onChange={(val) => setAttributes({ hoverShadow: val })}
                defaults={{
                  vOffset: "12px",
                  blur: "20px",
                  spreed: "-12px",
                  color: "#000a14cc",
                }}
              />
            </PanelBody>

            <PanelBody
              className="bigb-bPlPanelBody"
              title={__("Title & Subtitle", "3d-image-gallery")}
              initialOpen={false}>
              <Typography
                label={__("Title Typography", "3d-image-gallery")}
                value={titleTypo}
                onChange={(val) => setAttributes({ titleTypo: val })}
                defaults={{
                  fontSize: { desktop: 48, tablet: 40, mobile: 32 },
                }}
              />

              <Typography
                label={__("Subtitle Typography", "3d-image-gallery")}
                value={subtitleTypo}
                onChange={(val) => setAttributes({ subtitleTypo: val })}
                defaults={{
                  fontSize: { desktop: 20, tablet: 18, mobile: 16 },
                }}
              />
            </PanelBody>
          </>
        )}

        {styleSl === "styleOne" && (
        <>
          {/* 1. Cards & Grid Layout */}
          <PanelBody
            className="bigb-bPlPanelBody"
            title={__("Cards & Grid Layout", "3d-image-gallery")}
            initialOpen={true}
          >
            <PanelRow>
              <Label>{__("Columns", "3d-image-gallery")}</Label>
              <DeviceSwitch />
            </PanelRow>
            <NumberControl
              style={{ width: "100%" }}
              id="bigb-columns-select"
              value={styles?.columns?.[device]}
              onChange={(cols) => {
                setAttributes({
                  styles: updateData(styles, cols, "columns", device),
                });
              }}
              min={1}
              max={12}
              step={1}
            />

            <div style={{ marginTop: "16px" }}></div>

            <PanelRow>
              <Label>{__("Cards Width", "3d-image-gallery")}</Label>
              <DeviceSwitch />
            </PanelRow>
            <UnitControl
              value={card?.width?.[device]}
              onChange={(value) => {
                setAttributes({
                  styles: updateData(styles, value, "card", "width", device),
                });
              }}
              min={0}
              max={1000}
              step={1}
              allowReset
              resetFallbackValue={100}
            />

            <div style={{ marginTop: "16px" }}></div>

            <PanelRow>
              <Label>{__("Images Height", "3d-image-gallery")}</Label>
              <DeviceSwitch />
            </PanelRow>
            <UnitControl
              value={card?.height?.[device]}
              onChange={(value) => {
                setAttributes({
                  styles: updateData(styles, value, "card", "height", device),
                });
              }}
              min={0}
              max={1000}
              step={1}
              allowReset
              resetFallbackValue={100}
            />

            <div style={{ marginTop: "16px" }}></div>

            <PanelRow>
              <Label>{__("Cards Gap", "3d-image-gallery")}</Label>
              <DeviceSwitch />
            </PanelRow>
            <UnitControl
              value={card?.gap?.[device]}
              onChange={(value) => {
                setAttributes({
                  styles: updateData(styles, value, "card", "gap", device),
                });
              }}
              min={0}
              max={1000}
              step={1}
              allowReset
              resetFallbackValue={10}
            />
          </PanelBody>

          {/* 2. Card Content & Typography */}
          <PanelBody
            className="bigb-bPlPanelBody"
            title={__("Card Content & Typography", "3d-image-gallery")}
            initialOpen={false}
          >
            <div className="bigb-panel-section-header">
              <span className="bigb-panel-section-badge">{__("Title", "3d-image-gallery")}</span>
            </div>
            <Typography
              label={__("Title Typography", "3d-image-gallery")}
              value={title?.typography}
              onChange={(newTypo) => {
                setAttributes({
                  styles: updateData(styles, newTypo, "title", "typography"),
                });
              }}
              defaultTypo={title?.typography}
            />

            <div style={{ marginTop: "16px" }}></div>

            <ColorControl
              label={__("Title Color", "3d-image-gallery")}
              value={title?.color}
              onChange={(newColor) => {
                setAttributes({
                  styles: updateData(styles, newColor, "title", "color"),
                });
              }}
            />

            <div style={{ marginTop: "16px" }}></div>

            <PanelRow>
              <Label>{__("Title Margin", "3d-image-gallery")}</Label>
              <DeviceSwitch />
            </PanelRow>
            <BoxControl
              values={title?.margin?.[device]}
              onChange={(values) =>
                setAttributes({
                  styles: updateData(styles, values, "title", "margin", device),
                })
              }
            />

            <div className="bigb-panel-section-divider"></div>

            <div className="bigb-panel-section-header">
              <span className="bigb-panel-section-badge">{__("Subtitle / Description", "3d-image-gallery")}</span>
            </div>
            <Typography
              label={__("Description Typography", "3d-image-gallery")}
              value={description?.typography}
              onChange={(newTypo) => {
                setAttributes({
                  styles: updateData(
                    styles,
                    newTypo,
                    "description",
                    "typography"
                  ),
                });
              }}
              defaultTypo={description?.typography}
            />

            <div style={{ marginTop: "16px" }}></div>

            <ColorControl
              label={__("Description Color", "3d-image-gallery")}
              value={description?.color}
              onChange={(newColor) => {
                setAttributes({
                  styles: updateData(styles, newColor, "description", "color"),
                });
              }}
            />

            <div style={{ marginTop: "16px" }}></div>

            <PanelRow>
              <Label>{__("Description Margin", "3d-image-gallery")}</Label>
              <DeviceSwitch />
            </PanelRow>
            <BoxControl
              values={description?.margin?.[device]}
              onChange={(values) =>
                setAttributes({
                  styles: updateData(
                    styles,
                    values,
                    "description",
                    "margin",
                    device
                  ),
                })
              }
            />

            <div className="bigb-panel-section-divider"></div>

            <div className="bigb-panel-section-header">
              <span className="bigb-panel-section-badge">{__("Date Badge", "3d-image-gallery")}</span>
            </div>
            <Typography
              label={__("Date Typography", "3d-image-gallery")}
              value={date?.typography}
              onChange={(newTypo) => {
                setAttributes({
                  styles: updateData(styles, newTypo, "date", "typography"),
                });
              }}
              defaultTypo={date?.typography}
            />

            <div style={{ marginTop: "16px" }}></div>

            <ColorControl
              label={__("Date Color", "3d-image-gallery")}
              value={date?.color}
              onChange={(newColor) => {
                setAttributes({
                  styles: updateData(styles, newColor, "date", "color"),
                });
              }}
            />

            <div style={{ marginTop: "16px" }}></div>

            <PanelRow>
              <Label>{__("Date Margin", "3d-image-gallery")}</Label>
              <DeviceSwitch />
            </PanelRow>
            <BoxControl
              values={date?.margin?.[device]}
              onChange={(values) =>
                setAttributes({
                  styles: updateData(styles, values, "date", "margin", device),
                })
              }
            />
          </PanelBody>

          {/* 3. Card Shadows & Elevation */}
          <PanelBody
            className="bigb-bPlPanelBody"
            title={__("Card Shadows & Elevation", "3d-image-gallery")}
            initialOpen={false}
          >
            <ShadowControl
              label={__("Card Normal Shadow", "3d-image-gallery")}
              value={shadow}
              onChange={(value) => {
                setAttributes({
                  styles: updateData(styles, value, "shadow"),
                });
              }}
              type="box"
              defaultValue={shadow}
            />

            <div style={{ marginTop: "16px" }}></div>

            <ShadowControl
              label={__("Card Hover Shadow", "3d-image-gallery")}
              value={hoverShadow}
              onChange={(value) => {
                setAttributes({
                  styles: updateData(styles, value, "hoverShadow"),
                });
              }}
              type="box"
              defaultValue={hoverShadow}
            />
          </PanelBody>

          {/* 4. Lightbox Modal Style */}
          <PanelBody
            className="bigb-bPlPanelBody"
            title={__("Lightbox Modal Style", "3d-image-gallery")}
            initialOpen={false}
          >
            <div className="bigb-panel-section-header">
              <span className="bigb-panel-section-badge">{__("Modal Title", "3d-image-gallery")}</span>
            </div>
            <Typography
              label={__("Modal Title Typography", "3d-image-gallery")}
              value={modal?.title?.typography}
              onChange={(newTypo) => {
                setAttributes({
                  styles: updateData(
                    styles,
                    newTypo,
                    "modal",
                    "title",
                    "typography"
                  ),
                });
              }}
              defaultTypo={modal?.title?.typography}
            />

            <div style={{ marginTop: "16px" }}></div>

            <ColorControl
              label={__("Modal Title Color", "3d-image-gallery")}
              value={modal?.title?.color}
              onChange={(newColor) => {
                setAttributes({
                  styles: updateData(
                    styles,
                    newColor,
                    "modal",
                    "title",
                    "color"
                  ),
                });
              }}
            />

            <div className="bigb-panel-section-divider"></div>

            <div className="bigb-panel-section-header">
              <span className="bigb-panel-section-badge">{__("Modal Description", "3d-image-gallery")}</span>
            </div>
            <Typography
              label={__("Modal Description Typography", "3d-image-gallery")}
              value={modal?.description?.typography}
              onChange={(newTypo) => {
                setAttributes({
                  styles: updateData(
                    styles,
                    newTypo,
                    "modal",
                    "description",
                    "typography"
                  ),
                });
              }}
              defaultTypo={modal?.description?.typography}
            />

            <div style={{ marginTop: "16px" }}></div>

            <ColorControl
              label={__("Modal Description Color", "3d-image-gallery")}
              value={modal?.description?.color}
              onChange={(newColor) => {
                setAttributes({
                  styles: updateData(
                    styles,
                    newColor,
                    "modal",
                    "description",
                    "color"
                  ),
                });
              }}
            />
          </PanelBody>

          {/* 5. Container */}
          <PanelBody
            className="bigb-bPlPanelBody"
            title={__("Container", "3d-image-gallery")}
            initialOpen={false}
          >
            <PanelRow>
              <Label>{__("Background", "3d-image-gallery")}</Label>
              <DeviceSwitch />
            </PanelRow>
            <Background
              value={container?.bg?.[device]}
              onChange={(value) => {
                setAttributes({
                  styles: updateData(styles, value, "container", "bg", device),
                });
              }}
            />

            <div style={{ marginTop: "16px" }}></div>

            <BoxControl
              label={__("Border Radius", "3d-image-gallery")}
              values={container?.borderRadius}
              onChange={(values) =>
                setAttributes({
                  styles: updateData(styles, values, "container", "borderRadius"),
                })
              }
            />

            <div style={{ marginTop: "16px" }}></div>

            <PanelRow>
              <Label>{__("Margin", "3d-image-gallery")}</Label>
              <DeviceSwitch />
            </PanelRow>
            <BoxControl
              values={container?.margin?.[device]}
              onChange={(values) => {
                setAttributes({
                  styles: updateData(
                    styles,
                    values,
                    "container",
                    "margin",
                    device
                  ),
                });
              }}
            />

            <div style={{ marginTop: "16px" }}></div>

            <PanelRow>
              <Label>{__("Padding", "3d-image-gallery")}</Label>
              <DeviceSwitch />
            </PanelRow>
            <BoxControl
              values={container?.padding?.[device]}
              onChange={(values) => {
                setAttributes({
                  styles: updateData(
                    styles,
                    values,
                    "container",
                    "padding",
                    device
                  ),
                });
              }}
            />
          </PanelBody>
        </>
      )}

      {(styleSl === "styleDefault" || styleSl === "styleOne") && filter?.display && albums?.length > 0 && (
        <PanelBody
          className="bigb-bPlPanelBody"
          title={__("Filter Buttons Style", "3d-image-gallery")}
          initialOpen={false}>
          <ColorsControl
            label={__("Button Colors", "3d-image-gallery")}
            value={cssSafeAttributes(filterBtnColors)}
            onChange={(val) => setAttributes({ filterBtnColors: val })}
            defaults={{
              color: "#444444",
              bgType: "solid",
              bg: "#f0f2f5",
            }}
          />

          <ColorsControl
            className="bigb-bPlMT20"
            label={__("Active Button Colors", "3d-image-gallery")}
            value={cssSafeAttributes(filterBtnActiveColors)}
            onChange={(val) =>
              setAttributes({ filterBtnActiveColors: val })
            }
            defaults={{
              color: "#ffffff",
              bgType: "solid",
              bg: "#146ef5",
            }}
          />

          <Typography
            className="bigb-bPlMT20"
            label={__("Button Typography", "3d-image-gallery")}
            value={filterBtnTypo}
            onChange={(val) => setAttributes({ filterBtnTypo: val })}
            defaults={{
              fontSize: { desktop: 14, tablet: 14, mobile: 14 },
            }}
          />
        </PanelBody>
      )}
    </>
  );
};

export default Style;
