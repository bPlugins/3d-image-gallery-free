import { registerBlockType } from "@wordpress/blocks";

import "./editor.scss";
import metadata from "./block.json";
import Edit from "./Components/Backend/Edit";
import { imageGalleryIcon } from "./utils/icons";
import { syncGoogleFonts } from "./utils/googleFonts";

syncGoogleFonts();

registerBlockType(metadata, {
  icon: imageGalleryIcon,
  edit: Edit,
  save: () => null,
});
