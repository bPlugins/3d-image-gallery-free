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
          "title": __("Card & Modal Shadow Styling", "3d-image-gallery")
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
          "title": __("Card & Modal Shadow Styling", "3d-image-gallery")
        },
        {
          "title": __("7 Premium Gallery Layout Styles", "3d-image-gallery")
        },
        {
          "title": __("Sortable Image Management", "3d-image-gallery")
        },
        {
          "title": __("Overlay & Padding Control (Premium Styles)", "3d-image-gallery")
        },
        {
          "title": __("Image Radius & Overlay (Premium Styles)", "3d-image-gallery")
        },
        {
          "title": __("Card Size & Alignment Settings", "3d-image-gallery")
        },
        {
          "title": __("Button Icon & Style Controls", "3d-image-gallery")
        },
        {
          "title": __("Container & Slider Styling Options", "3d-image-gallery")
        }
      ]
    }
  ]
});
