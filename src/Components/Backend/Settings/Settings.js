import { useEffect, useRef, useState } from "@wordpress/element";
import { __ } from "@wordpress/i18n";
import { InspectorControls, BlockControls } from "@wordpress/block-editor";
import {
  TabPanel,
  ToolbarGroup,
  ToolbarButton,
  Dashicon,
} from "@wordpress/components";
import {
  galleryAttr,
  generalStyleTabs,
  getNewItemByStyle,
  styleItems,
  toolTipPresets,
} from "../../../utils/options";
import { switchStyle } from "../../../utils/styleSwitch";
import useUndoStep from "../../../utils/useUndoStep";
import General from "./General/General";
import Style from "./Style/Style";
import BPlBlockPreview from "../Panel/BplBlockPreview/BplBlockPreview";

const Settings = ({
  attributes,
  setAttributes,
  activeIndex,
  setActiveIndex,
  activePhoto,
  setActivePhoto,
  photoClicks,
  device,
}) => {
  const { gallery = [], styleSl } = attributes;
  const undoStep = useUndoStep();

  // A photo clicked in the preview opens the General tab, where its settings are.
  const openTab = useRef("");
  const [tabsKey, setTabsKey] = useState(0);
  useEffect(() => {
    if (photoClicks && openTab.current === "style") setTabsKey((key) => key + 1);
  }, [photoClicks]);
  // The last click the sidebar has scrolled to, so a tab change does not scroll again.
  const shownClick = useRef(0);

  const props = {
    attributes,
    setAttributes,
    device,
    activeIndex,
    setActiveIndex,
    activePhoto,
    setActivePhoto,
    photoClicks,
    shownClick,
  };

  // Add new gallery item
  const addGalleryItem = () => {
    const newGallery = [
      ...gallery,
      {
        title: `Title ${gallery.length + 1}`,
        subtitle: `Subtitle ${gallery.length + 1}`,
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
      },
    ];
    undoStep(() => setAttributes({ gallery: newGallery }));
    setActiveIndex(newGallery.length - 1);
  };

  // Shared non-destructive switch (utils/styleSwitch.js).
  const updateStyle = (newStyle) => {
    const patch = switchStyle(attributes, newStyle, {
      styleItems,
      galleryAttr,
      getNewItemByStyle,
    });
    if (Object.keys(patch).length) setAttributes(patch);
  };

  return (
    <>
      <InspectorControls>
        <TabPanel
          key={tabsKey}
          className="bigb-bPlTabPanel bigbInspector"
          activeClass="bigb-activeTab"
          tabs={generalStyleTabs}>
          {(tab) => {
            openTab.current = tab.name;
            return "general" === tab.name ? <General {...props} /> : <Style {...props} />;
          }}
        </TabPanel>
      </InspectorControls>

      <BlockControls>
        {styleSl === "styleDefault" && (
          <ToolbarGroup className="bigb-bPlToolbar">
            <ToolbarButton
              label={__("Add New Gallery Item", "3d-image-gallery")}
              onClick={addGalleryItem}>
              <Dashicon icon="plus" />
            </ToolbarButton>
          </ToolbarGroup>
        )}

        <ToolbarGroup className="bigb-bPlToolbar">
          <BPlBlockPreview
            value={styleSl}
            options={toolTipPresets}
            onChange={(newStyle) => updateStyle(newStyle)}
          />
        </ToolbarGroup>
      </BlockControls>
    </>
  );
};

export default Settings;
