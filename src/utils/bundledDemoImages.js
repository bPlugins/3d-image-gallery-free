import cityImg from "../assets/demo/city.jpg";
import coffeeImg from "../assets/demo/coffee.jpg";
import autumnImg from "../assets/demo/autumn.jpg";
import bicycleImg from "../assets/demo/bicycle.jpg";
import colorfulImg from "../assets/demo/colorful.jpg";
import beachImg from "../assets/demo/beach.jpg";

// Version 2.4.5 saved links to templates.bplugins.com for its demo photos. The
// photos ship with the plugin now, so the editor shows the bundled files. Only
// the preview changes; the saved links stay as they are. Same map as
// includes/demo-images.php.
const PREFIX = "https://templates.bplugins.com/wp-content/uploads/2025/07/";
const FILES = {
  "pexels-photo-1001990-min-scaled.jpeg": cityImg,
  "pexels-photo-1001991-min-scaled.jpeg": coffeeImg,
  "misurina-sunset_181624-34793-min.jpg": autumnImg,
  "old-rusty-fishing-boat-slope-along-shore-lake_181624-44902-min.jpg": bicycleImg,
  "pexels-photo-1366931-min-scaled.jpeg": colorfulImg,
  "vestrahorn-mountains-stokksnes-iceland_335224-667-min.jpg": beachImg,
};

// The old Polaroid sample could also load this background from Unsplash.
const OLD_BACKGROUND = "https://plus.unsplash.com/premium_photo-1672116453118-5971acb7b93b?";

export const withBundledDemoImages = (value) => {
  if (Array.isArray(value)) {
    return value.map(withBundledDemoImages);
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, withBundledDemoImages(item)])
    );
  }
  if (typeof value === "string" && value.startsWith(PREFIX)) {
    return FILES[value.slice(PREFIX.length)] || value;
  }
  if (typeof value === "string" && value.startsWith(OLD_BACKGROUND)) return beachImg;
  return value;
};
