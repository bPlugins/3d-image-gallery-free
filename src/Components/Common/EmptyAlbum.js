import { __ } from "@wordpress/i18n";

// Shown when the chosen album has no photos, so the gallery is not just empty space.
const EmptyAlbum = ({ activeAlbum, count }) =>
  activeAlbum && activeAlbum !== "*" && !count ? (
    <p className="bigb-empty-album" role="status">
      {__("No photos in this album yet.", "3d-image-gallery")}
    </p>
  ) : null;

export default EmptyAlbum;
