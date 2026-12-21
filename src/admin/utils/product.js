import { __ } from '@wordpress/i18n';

// Plans shown on the Pricing and Feature Comparison pages. The build gives them to the shared pages
// in place of the plan request, see scripts/local-product-loader.js.
export default () => ({
  "id": "19835",
  "plans": [
    {
      "id": "32909",
      "name": "free",
      "title": "Free",
      "features": [
        {
          "title": __("Edit Gallery Items & Images", "3d-image-gallery")
        },
        {
          "title": __("Gradient Background & Shadows", "3d-image-gallery")
        },
        {
          "title": __("Responsive Title Font Sizes", "3d-image-gallery")
        },
        {
          "title": __("Columns & Gaps per Device", "3d-image-gallery")
        },
        {
          "title": __("Title & Text Style Controls", "3d-image-gallery")
        },
        {
          "title": __("Toggle & Format Date Display", "3d-image-gallery")
        },
        {
          "title": __("Card Shadow Styling", "3d-image-gallery")
        }
      ]
    },
    {
      "id": "32910",
      "name": "pro",
      "title": "Pro",
      "pricing": [
        {
          "licenses": 1,
          "lifetime": 29.99
        },
        {
          "licenses": 3,
          "lifetime": 59.99
        },
        {
          "licenses": null,
          "monthly": 26.99,
          "annual": 263.88,
          "lifetime": 199
        }
      ],
      "features": [
        {
          "title": __("Edit Gallery Items & Images", "3d-image-gallery")
        },
        {
          "title": __("Gradient Background & Shadows", "3d-image-gallery")
        },
        {
          "title": __("Responsive Title Font Sizes", "3d-image-gallery")
        },
        {
          "title": __("Columns & Gaps per Device", "3d-image-gallery")
        },
        {
          "title": __("Title & Text Style Controls", "3d-image-gallery")
        },
        {
          "title": __("Toggle & Format Date Display", "3d-image-gallery")
        },
        {
          "title": __("Card Shadow Styling", "3d-image-gallery")
        },
        {
          "title": __("Modal Shadow Styling", "3d-image-gallery")
        },
        {
          "title": __("6 Pro Gallery Layout Styles", "3d-image-gallery")
        },
        {
          "title": __("Drag and Drop Sorting for Pro Layouts", "3d-image-gallery")
        },
        {
          "title": __("Overlay & Padding Control (Premium Styles)", "3d-image-gallery")
        },
        {
          "title": __("Image Radius & Overlay (Premium Styles)", "3d-image-gallery")
        },
        {
          "title": __("Card Alignment (Style Four)", "3d-image-gallery")
        },
        {
          "title": __("Slider Button Icons (Style Seven)", "3d-image-gallery")
        },
        {
          "title": __("Slider Height (Pro Layouts)", "3d-image-gallery")
        }
      ]
    }
  ]
});
