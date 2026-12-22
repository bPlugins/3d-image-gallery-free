import { __ } from '@wordpress/i18n';
import { imageGalleryIcon, mediaHighlightsIcon } from "../../utils/icons";
import welcomeBanner from "../assets/welcomeBanner";

const slug = "3d-image-gallery";

export const dashboardInfo = (info) => {
  const {
    version,
    nonce,
    adminUrl,
    logo = "",
    uninstallNonce,
    deleteDataOnUninstall,
    googleFonts,
    googleFontsNonce,
  } = info;

  return {
    name: "Image Gallery Block",
    displayName: "Image Gallery Block - Create and display photo gallery/photo album",
    description:
      __("The Image Gallery Block Plugin for WordPress allows you to create beautifully designed and interactive image galleries directly within your content. With grid and Polaroid layouts, a lightbox and album filters, this plugin helps you present your images in a visually engaging way, making it easier to capture your audience's attention and enhance your message.", "3d-image-gallery"),
    slug,
    version,
    adminUrl,
    uninstallNonce,
    deleteDataOnUninstall,
    googleFonts,
    googleFontsNonce,
    displayOurPlugins: false,
    media: {
      logo,
      // The Welcome hero's artwork. Vector and bundled -- see the module
      // for why it is a string rather than an imported .svg.
      thumbnail: welcomeBanner,
      //   video: "https://www.youtube.com/watch?v=milYZrqLJsE",
      //   isYoutube: true,
    },
    pages: {
      org: `https://wordpress.org/plugins/${slug}/`,
      landing: "https://bblockswp.com/demo/image-gallery-default/", // the "View Demos" button
      //   docs: `https://bplugins.com/docs/${slug}/`,
      pricing: `https://bplugins.com/products/${slug}/pricing`,
    },
    freemius: {
      product_id: 19835,
      plan_id: 32910,
      public_key: "pk_b2e7f3ea20771578177abd884c97d",
    },
    changelogs: [
      {
        version: "2.4.6 - 20 Dec 26",
        type: "update",
        list: [
          "Security: Gallery style values saved in a post are checked before they are printed as CSS.",
          "Fix: The first-activation redirect to the dashboard no longer fires during background requests or WP-CLI.",
          "Fix: Dashboard texts can now be translated.",
          "Fix: The editor no longer logs an error when the post type or device preview is read.",
          "Fix: The shortcode copy button in the gallery list uses its own class names.",
          "Tweak: The review notice remembers its snooze time under a new key.",
          "Security: A color value that would load an image from another site is ignored.",
          "Fix: Plural texts in the dashboard are picked up by translations.",
          "Tweak: Removed a few unused styles and an unused function.",
          "Tweak: Gallery, header, footer, button, popup, control and Polaroid class names (galleryItem, btnClose, popupGallery, controlArrow, polaroid-gallery and similar) now start with bigb-. Custom CSS that used the old names needs the new ones.",
          "Fix: Child pages of a page named \"Image Gallery\" open again. Gallery posts have no web address, so they no longer add rewrite rules.",
          "Security: Cached image sizes are kept per Media Library image, so requests cannot fill the database.",
          "Security: A new page is filled in only from the dashboard Start button.",
          "Fix: A quote in a caption no longer stops the gallery from showing.",
          "Fix: The Google Fonts setting now loads the font you pick.",
          "Fix: The gallery no longer cuts off theme containers, so sticky headers and full width blocks work again.",
          "Tweak: Removed the bundled Freemius SDK and the options it left behind.",
          "Tweak: Uninstall also removes cached image sizes, and the Settings page lists what it deletes.",
          "Tweak: The Pro card in the block sidebar shows only to users who can open the dashboard.",
          "Tweak: The Free and Pro feature lists name what each version really has.",
          "Tweak: Smaller stylesheet, the Pro layout styles are no longer in the free plugin.",
          "Tweak: Updated lucide-react, immer, date-fns and React Router.",
          "Fix: Changing the date format keeps dates like 25/12/2026 correct.",
          "Fix: The \"Link copied\" message shows only after the link was really copied.",
          "Fix: Demo photos in galleries made with 2.4.5 load from the plugin, not from another site, in the editor and on the page.",
          "Fix: The style switch in the block toolbar no longer logs a warning in the editor.",
          "Tweak: The Google Fonts, uninstall and image size settings use new bigb_ names. Saved choices are copied for you.",
          "Tweak: Class names start with bigb, and the editor styles apply only to this plugin's own panels.",
          "Tweak: Common class names in the gallery and lightbox markup (modal, title, controls, flex and similar) now start with bigb-, so themes no longer restyle them by mistake. Custom CSS that used the old names needs the new ones.",
          "Fix: Old galleries no longer show unsaved changes when they open in the editor.",
          "Fix: Polaroid galleries made with 2.4.5 show the plugin's demo photos in the editor too.",
          "Fix: The lightbox item has its own id, so no id appears twice on the page.",
          "Tweak: Gallery posts no longer show in the site search.",
        ],
      },
      {
        version: "2.4.5 - 2 Dec 26",
        type: "update",
        list: [
          "Tweak: Added an offers page to the plugin menu.",
        ],
      },
      {
        version: "2.4.4 - 30 Nov 26",
        list: [
          "Fix: Plugins screen: the free plugin's action links no longer appear on the Pro plugin's row.",
        ],
        type: "fix",
      },
      {
        version: "2.4.3 - 17 Nov 26",
        list: [
          "Improvement: Optimized gallery image loading with responsive image attributes (srcset and sizes) for faster page rendering.",
          "Tweak: Enhanced block attribute migration and backward compatibility across gallery styles.",
          "Fix: Improved gallery item settings panel and layout controls in the block editor.",
          "Security: Further hardened gallery item link handling so only http(s) URLs are followed.",
        ],
        type: "update",
      },
      {
        version: "2.4.2 - 25 Oct 26",
        list: [
          "Security: Fixed stored XSS through javascript: gallery item links.",
        ],
        type: "fix",
      },
      {
        version: "2.4.1 - 13 Oct 26",
        list: [
          "Fix: Code checked with the WordPress.org Plugin Check. Output escaping and form data notes are cleaned up.",
        ],
        type: "fix",
      },
      {
        version: "2.4.0 - 20 Sep 26",
        list: [
          "New: Reusable galleries, an Image Gallery post type with a [image_gallery id=123] shortcode you can place anywhere.",
          "New: The gallery screen keeps the block editor even when Gutenberg is disabled sitewide.",
          "New: Four ready-made sections in the inserter, Photo album grid, Polaroid photo wall, Portfolio showcase, Product lookbook.",
          "New: Bulk Add from Media Library, select several photos at once and add them all in one step, instead of one at a time.",
          "New: Albums & Filter Bar, group images into albums and let visitors filter the gallery with a clickable filter bar.",
          "New: Image Watermarking, overlay a text or logo watermark on gallery and lightbox images.",
          "New: Load More Pagination, show a limited number of images up front and reveal the rest on demand.",
          "New: Lightbox Toolbar, fullscreen, download, and share/copy-link buttons plus an image counter.",
          "New: Aspect Ratio Control, crop gallery thumbnails to Square, 4:3, 16:9, 3:2, or 9:16.",
          "New: Right-Click Protection, optionally prevent visitors from right-clicking to save images.",
          "Improved: gallery tiles and both lightboxes are now fully keyboard-operable with proper ARIA roles and focus handling.",
          "Improved: gallery and Polaroid thumbnails now lazy-load and carry real alt text.",
          "Fix: Polaroid photo wall section arrived empty; now ships with six framed photographs.",
          "Fix: Polaroid wall column count collapsed to one column; now sets 3/2/1 columns per device.",
          "Fix: Frame captions could be invisible on dark themes.",
          "Fix: Frame tilt reshuffled on every re-render.",
          "Fix: A Polaroid gallery with cleared photographs could throw before rendering.",
          "Fix: The block had no usable inserter preview.",
          "Fix: Copy-to-clipboard messages used the wrong text domain and could not be translated.",
          "Fix: block asset caching now uses the plugin's real version so styles update immediately after an update.",
          "New: activating the plugin now takes you straight to the Help & Demos page, so onboarding starts immediately instead of leaving you on the plugins list.",
          "Fix: an update package built with the wrong internal name could install as a separate copy of the plugin instead of replacing the existing one, which then showed as &quot;Plugin could not be activated because it triggered a fatal error.&quot; Update packages are now always named to match.",
        ],
        type: "new",
      },
      {
        version: "2.3.0 - 30 Jun 26",
        list: [
          "Add: New Admin Dashboard UI with improved layout and user experience.",
        ],
        type: "new",
      },
      {
        version: "2.2.10 - 16 Mar 26",
        list: ["Fix: Dashboard Default Color Scheme"],
        type: "fix",
      },
      {
        version: "2.2.9 - 15 Mar 26",
        list: ["Fix: Premium Overlay Issue (Pro)"],
        type: "fix",
      },
      {
        version: "2.2.8 - 05 Feb 26",
        list: ["Fix: Product landing page link not working"],
        type: "fix",
      },
      {
        version: "2.2.6 - 23 Feb 26",
        list: ["Add: New Dashboard"],
        type: "new",
      },
      {
        version: "2.1.5 - 14 Jan 26",
        list: ["Added New Screenshots", "Fixed Frontend View Issue"],
        type: "new",
      },
      {
        version: "2.1.4 - 13 Jan 26",
        list: ["Added New Features", "Fixed Theme Change Tooltip Issue"],
        type: "new",
      },

      {
        version: "2.0.2 - 18 Nov 25",
        list: ["Added Inline Script"],
        type: "new",
      },

      {
        version: "2.0.2 - 04 Nov 25",
        list: ["SDK updated"],
        type: "update",
      },
    ],
    proFeatures: [
      __("Access premium gallery styles (Style Two, Style Three, Style Four, Style Five, Style Six, Style Seven) for diverse layouts.", "3d-image-gallery"),
      __("Add, remove, and sort images with a sortable design for premium styles.", "3d-image-gallery"),
      __("Customize title font, color, margin, overlay, and padding for Style Two, Style Three, Style Four, Style Five.", "3d-image-gallery"),
      __("Set image border radius, overlay color, shadow, hover shadow, size, and gap for Style Two, Style Three, Style Five, Style Six.", "3d-image-gallery"),
      __("Adjust card border radius, shadow, width, height, gap, and alignment for Style Four.", "3d-image-gallery"),
      __("Configure button icons, colors, border radius, size, and positioning for Style Seven.", "3d-image-gallery"),
      __("Customize container background, border radius, margin, padding, width, height, and slider height for premium styles.", "3d-image-gallery"),
    ],

    startButton: {
      label: __("Start Now", "3d-image-gallery"),
      url: `${adminUrl}post-new.php?post_type=page&title=Image Gallery Block&content=<!-- wp:bigb/image-gallery {"cId":"20fab628-8"} /-->&nonce=${nonce}`,
    },
  };
};

export const welcomeInfo = (adminUrl = "") => ({
  // Hero card keyword chips (rendered by the canonical Welcome/Overview).
  keywordsLabel: __("Styles", "3d-image-gallery"),
  keywords: [
    __("Default", "3d-image-gallery"),
    __("Style One", "3d-image-gallery"),
  ],

  // Tabbed getting-started guide shown beside the hero card.
  gettingStarted: {
    tabs: [
      {
        key: "block-editor",
        label: __("Block Editor", "3d-image-gallery"),
        steps: [
          {
            num: 1,
            title: __("Open the Editor", "3d-image-gallery"),
            body: __("Edit any post or page, or create a new one.", "3d-image-gallery"),
            link: { url: `${adminUrl}post-new.php`, label: __("New Post", "3d-image-gallery") },
          },
          {
            num: 2,
            title: __("Insert the Image Gallery Block", "3d-image-gallery"),
            body: __("Click the <strong>+</strong> inserter and search <strong>Image Gallery</strong>, then drop it into your content.", "3d-image-gallery"),
          },
          {
            num: 3,
            title: __("Add Your Images", "3d-image-gallery"),
            body: __("Upload images or pick them from the <strong>Media Library</strong> to build your gallery.", "3d-image-gallery"),
          },
          {
            num: 4,
            title: __("Pick a Style & Publish", "3d-image-gallery"),
            body: __("Choose a <strong>style</strong>, then fine-tune columns, gaps, overlays, and captions in the sidebar before you <strong>Publish</strong>.", "3d-image-gallery"),
          },
        ],
      },
      {
        key: "shortcode",
        label: __("Shortcode", "3d-image-gallery"),
        steps: [
          {
            num: 1,
            title: __("Create a Gallery", "3d-image-gallery"),
            body: __("Go to <strong>Image Gallery</strong> in your admin menu and click <strong>Add New</strong>.", "3d-image-gallery"),
            link: {
              url: `${adminUrl}post-new.php?post_type=image-gallery`,
              label: __("Add New Gallery", "3d-image-gallery"),
            },
          },
          {
            num: 2,
            title: __("Build & Publish", "3d-image-gallery"),
            body: __("Add your images, pick a <strong>style</strong>, then click <strong>Publish</strong>.", "3d-image-gallery"),
          },
          {
            num: 3,
            title: __("Copy the Shortcode", "3d-image-gallery"),
            body: __("Go to <strong>Image Gallery, All Image Gallery</strong> and click the shortcode in the <strong>Shortcode</strong> column to copy it (e.g. <code>[bigb_image_gallery id=123]</code>).", "3d-image-gallery"),
            link: {
              url: `${adminUrl}edit.php?post_type=image-gallery`,
              label: __("All Galleries", "3d-image-gallery"),
            },
          },
          {
            num: 4,
            title: __("Paste It Anywhere", "3d-image-gallery"),
            body: __("Drop the shortcode into any post, page, widget, page-builder row or theme template. Edit the gallery once and every copy updates.", "3d-image-gallery"),
          },
        ],
      },
      {
        key: "elementor",
        label: __("Elementor", "3d-image-gallery"),
        steps: [
          {
            num: 1,
            title: __("Create a Gallery", "3d-image-gallery"),
            body: __("Go to <strong>Image Gallery, Add New</strong> to build and publish a gallery, then copy its shortcode.", "3d-image-gallery"),
            link: {
              url: `${adminUrl}post-new.php?post_type=image-gallery`,
              label: __("Add New Gallery", "3d-image-gallery"),
            },
          },
          {
            num: 2,
            title: __("Edit with Elementor", "3d-image-gallery"),
            body: __("Open any post or page in the <strong>Elementor</strong> editor.", "3d-image-gallery"),
          },
          {
            num: 3,
            title: __("Add Shortcode Widget", "3d-image-gallery"),
            body: __("Search for the <strong>Shortcode</strong> widget in the Elementor elements panel and drag it into your layout.", "3d-image-gallery"),
          },
          {
            num: 4,
            title: __("Paste Shortcode", "3d-image-gallery"),
            body: __("Paste your gallery shortcode (e.g. <code>[bigb_image_gallery id=123]</code>) into the widget input field and save your changes.", "3d-image-gallery"),
          },
        ],
      },
      {
        key: "php",
        label: __("PHP", "3d-image-gallery"),
        steps: [
          {
            num: 1,
            title: __("Get Gallery ID", "3d-image-gallery"),
            body: __("Go to <strong>Image Gallery, All Image Gallery</strong> and note the <strong>ID</strong> of the gallery you want to embed.", "3d-image-gallery"),
            link: {
              url: `${adminUrl}edit.php?post_type=image-gallery`,
              label: __("All Galleries", "3d-image-gallery"),
            },
          },
          {
            num: 2,
            title: __("Copy PHP Function", "3d-image-gallery"),
            body: __("Copy the WordPress <code>do_shortcode</code> function: <pre><code>&lt;?php echo do_shortcode('[bigb_image_gallery id=\"YOUR_ID\"]'); ?&gt;</code></pre>", "3d-image-gallery"),
          },
          {
            num: 3,
            title: __("Insert in Template", "3d-image-gallery"),
            body: __("Open your theme or template files (e.g. <code>single.php</code>, <code>page.php</code>) in an editor.", "3d-image-gallery"),
          },
          {
            num: 4,
            title: __("Replace ID & Save", "3d-image-gallery"),
            body: __("Paste the code into your PHP file and replace <code>YOUR_ID</code> with the actual ID of your image gallery.", "3d-image-gallery"),
          },
        ],
      },
    ],
  },
});

export const demoInfo = {
  allInOneLabel: __("See All Demos", "3d-image-gallery"),
  allInOneLink: "https://bblockswp.com/demo/image-gallery-default/",
  demos: [
    {
      icon: imageGalleryIcon,
      title: __("Image Gallery Block", "3d-image-gallery"),
      children: [
        {
          title: __("Default", "3d-image-gallery"),
          url: "https://bblockswp.com/demo/image-gallery-block-style-default/",
        },
        {
          title: __("Style One", "3d-image-gallery"),
          url: "https://bblockswp.com/demo/image-gallery-style-one/",
        },
        {
          title: __("Style Two (Pro)", "3d-image-gallery"),
          url: "https://bblockswp.com/demo/image-gallery-style-two/",
        },
        {
          title: __("Style Three (Pro)", "3d-image-gallery"),
          url: "https://bblockswp.com/demo/image-gallery-style-three/",
        },
        {
          title: __("Style Four (Pro)", "3d-image-gallery"),
          url: "https://bblockswp.com/demo/image-gallery-style-four/",
        },
        {
          title: __("Style Five (Pro)", "3d-image-gallery"),
          url: "https://bblockswp.com/demo/image-gallery-style-five/",
        },
        {
          title: __("Style Six (Pro)", "3d-image-gallery"),
          url: "https://bblockswp.com/demo/image-gallery-style-six/",
        },
        {
          title: __("Style Seven (Pro)", "3d-image-gallery"),
          url: "https://bblockswp.com/demo/image-gallery-style-seven/",
        },
      ],
    },
    {
      icon: mediaHighlightsIcon,
      title: __("Media Highlights (Pro)", "3d-image-gallery"),
      url: "https://bblockswp.com/demo/3d-image-gallery-media-highlights/",
    },

    // {
    //   icon: imageGalleryIcon,
    //   title: __("Image Gallery Block", "3d-image-gallery"),
    //   type: "iframe",
    //   url: "https://bblockswp.com/demo/image-gallery-default/",
    // },
  ],
};

export const pricingInfo = {
  pluginId: 19835,
  planId: 32910,
  licenses: [1, 3, null],
  button: {
    label: __("Buy Now", "3d-image-gallery"),
  },
  featured: {
    selected: 3, // choose from licenses item
  },
};
