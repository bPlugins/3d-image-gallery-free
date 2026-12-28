import { getGroupImages, isEmptyShell } from "./styleSwitch";

const DEMO_PHOTO = /\/build\/images\/(?:city|coffee|autumn|bicycle|colorful|beach)\.jpg$/;

const isDemoPhoto = (url) => typeof url === "string" && DEMO_PHOTO.test(url);

/**
 * Whether this gallery holds samples that visitors do not see. Galleries made
 * before 2.4.6 have no `hideSamples` and show everything, as before.
 * Same check as bigb_free_hide_samples() in includes/demo-images.php.
 */
export const hasHiddenSamples = ({ hideSamples, styleSl, gallery, imagesData } = {}) => {
  if (!hideSamples) return false;

  if (styleSl === "styleOne") {
    return (
      Array.isArray(imagesData?.images) &&
      imagesData.images.some((item) => isDemoPhoto(item?.url))
    );
  }
  return (
    Array.isArray(gallery) &&
    gallery.some((group) => isEmptyShell(group) || getGroupImages(group).some(isDemoPhoto))
  );
};
