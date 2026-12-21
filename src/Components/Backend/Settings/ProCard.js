import { __ } from "@wordpress/i18n";
import { useSelect } from "@wordpress/data";
import { store as coreStore } from "@wordpress/core-data";

import Button from "../../../../../bpl-tools/Components/Button/Button";
import "../../../../../bpl-tools/ProControls/AdvertiseCard/style.scss";

// The Pro card links to the plugin dashboard, which needs manage_options,
// so it shows only to users who can open it.
const ProCard = () => {
  const canManage = useSelect((select) => select(coreStore).canUser("update", "settings"), []);

  if (!canManage) {
    return null;
  }

  return (
    <div className="bPlAdvertiseCard getPro">
      <div className="badge">{__("Recommended", "3d-image-gallery")}</div>

      <h4>{__("Go for Pro Plan", "3d-image-gallery")}</h4>
      <p>{__("Get more gallery layouts and controls with Pro.", "3d-image-gallery")}</p>

      <Button variant="primary" href="edit.php?post_type=image-gallery&page=3d-image-gallery-dashboard#/pricing" target="_blank" rel="noopener noreferrer">
        {__("Get Pro Access", "3d-image-gallery")}
      </Button>
    </div>
  );
};

export default ProCard;
