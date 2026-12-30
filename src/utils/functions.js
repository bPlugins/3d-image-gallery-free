import { __ } from "@wordpress/i18n";
import {
  Dropdown,
  PanelRow,
  ToggleControl,
  __experimentalUnitControl as UnitControl,
  Button,
} from "@wordpress/components";

import { Label, ColorControl } from "../../../bpl-tools/Components";
import { pxUnit, emUnit, remUnit } from "../../../bpl-tools/utils/options";

const CustomShadowControl = (props) => {
  const {
    className = "",
    label = __("Shadow", "3d-image-gallery"),
    value,
    onChange,
    type = "box",
    defaults = {},
  } = props;

  const defaultVal = {
    hOffset: "0px",
    vOffset: "0px",
    blur: "0px",
    spreed: "0px",
    color: "#7090b0",
    isInset: false,
  };

  const getDefault = (property) => defaults[property] || defaultVal[property];

  const resetValue = (property) => (
    <Button
      icon="image-rotate"
      className="bigb-bPlResetVal"
      onClick={() => updateShadow(property, getDefault(property))}
    />
  );

  const updateShadow = (property, val) =>
    onChange({ ...value, [property]: val });

  const {
    hOffset = "",
    vOffset = "",
    blur = "",
    spreed = "",
    color = "",
    isInset = false,
  } = value || defaultVal;

  return (
    <PanelRow className={`bigb-bPlDropdown ${className}`}>
      <Label className="bigb-bPlMT5">{label}</Label>

      <Dropdown
        className="bigb-bPlDropdownContainer"
        contentClassName="bigb-bPlDropdownPopover"
        popoverProps={{ placement: "bottom-end" }}
        renderToggle={({ isOpen, onToggle }) => (
          <Button
            icon="edit"
            aria-label={__("Edit", "3d-image-gallery")}
            onClick={onToggle}
            aria-expanded={isOpen}
          />
        )}
        renderContent={() => (
          <>
                <PanelRow>
                  <UnitControl
                    label={__("Horizontal Offset:", "3d-image-gallery")}
                    labelPosition="left"
                    value={hOffset}
                    onChange={(val) => updateShadow("hOffset", val)}
                    units={[pxUnit(), emUnit(), remUnit()]}
                  />
                  {hOffset &&
                    hOffset !== getDefault("hOffset") &&
                    resetValue("hOffset")}
                </PanelRow>

                <PanelRow>
                  <UnitControl
                    label={__("Vertical Offset:", "3d-image-gallery")}
                    labelPosition="left"
                    value={vOffset}
                    onChange={(val) => updateShadow("vOffset", val)}
                    units={[pxUnit(), emUnit(), remUnit()]}
                  />
                  {vOffset &&
                    vOffset !== getDefault("vOffset") &&
                    resetValue("vOffset")}
                </PanelRow>

                <PanelRow>
                  <UnitControl
                    label={__("Blur:", "3d-image-gallery")}
                    labelPosition="left"
                    value={blur}
                    onChange={(val) => updateShadow("blur", val)}
                    units={[pxUnit(), emUnit(), remUnit()]}
                  />
                  {blur && blur !== getDefault("blur") && resetValue("blur")}
                </PanelRow>

                <small>{__("Blur cannot be negative value!", "3d-image-gallery")}</small>

                {type === "box" && (
                  <PanelRow>
                    <UnitControl
                      label={__("Spread:", "3d-image-gallery")}
                      labelPosition="left"
                      value={spreed}
                      onChange={(val) => updateShadow("spreed", val)}
                      units={[pxUnit(), emUnit(), remUnit()]}
                    />
                    {spreed &&
                      spreed !== getDefault("spreed") &&
                      resetValue("spreed")}
                  </PanelRow>
                )}

                <ColorControl
                  label={__("Color:", "3d-image-gallery")}
                  value={color}
                  onChange={(val) => updateShadow("color", val)}
                  defaultColor={getDefault("color")}
                />

                {type === "box" && (
                  <ToggleControl
                    label={__("Shadow Inset?", "3d-image-gallery")}
                    checked={isInset}
                    onChange={(val) => updateShadow("isInset", val)}
                  />
                )}
          </>
        )}
      />
    </PanelRow>
  );
};

export default CustomShadowControl; 
