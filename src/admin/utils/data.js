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
    currentUser,
  } = info;

  return {
    currentUser,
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
      landing: "https://bblockswp.com/demo/image-gallery-block-style-default/", // the "View Demo" button
      pricing: `https://bplugins.com/products/${slug}/pricing`,
    },
    freemius: {
      product_id: 19835,
      plan_id: 32910,
      public_key: "pk_b2e7f3ea20771578177abd884c97d",
    },
    changelogs: [
      {
        version: "2.4.7",
        type: "update",
        list: [
          __("Fix: Polaroid cards wider than 300px keep their width again. Cards in several columns no longer overlap.", "3d-image-gallery"),
          __("Fix: New cards no longer show \"Title 1\" and \"Subtitle 1\" to visitors, and the names in the editor can be translated.", "3d-image-gallery"),
          __("Fix: A photo without a title and subtitle no longer shows an empty box on hover.", "3d-image-gallery"),
          __("Fix: The lightbox watermark sits at the corner again when the gallery has one photo.", "3d-image-gallery"),
        ],
      },
      {
        version: "2.4.6 - 31 Dec 26",
        type: "update",
        list: [
          __("Fix: A broken card value in a gallery no longer stops the page from loading.", "3d-image-gallery"),
          __("Security: Text typed into block markup can no longer add its own CSS to the page.", "3d-image-gallery"),
          __("Tweak: Google Fonts are now off until an administrator turns on \"Load Google Fonts\" on the dashboard Settings page. Galleries that use a Google font show a system font until then.", "3d-image-gallery"),
          __("Security: Gallery style values saved in a post are checked before they are printed as CSS.", "3d-image-gallery"),
          __("Fix: The first-activation redirect to the dashboard no longer fires during background requests or WP-CLI.", "3d-image-gallery"),
          __("Fix: Dashboard texts can now be translated.", "3d-image-gallery"),
          __("Fix: The editor no longer logs an error when the post type or device preview is read.", "3d-image-gallery"),
          __("Fix: The shortcode copy button in the gallery list uses its own class names.", "3d-image-gallery"),
          __("Tweak: The review notice remembers its snooze time under a new key.", "3d-image-gallery"),
          __("Security: A color value that would load an image from another site is ignored.", "3d-image-gallery"),
          __("Fix: Plural texts in the dashboard are picked up by translations.", "3d-image-gallery"),
          __("Tweak: Removed a few unused styles and an unused function.", "3d-image-gallery"),
          __("Tweak: Gallery and lightbox class names now have a bigb- prefix. The old names (galleryItem, btnClose, popupGallery, controls, polaroid-gallery, title and similar) stay next to them, so custom CSS keeps working. Layout helper names (flex, p-4 and similar) and modal only have the bigb- form, so themes no longer restyle them.", "3d-image-gallery"),
          __("Fix: Child pages of a page named \"Image Gallery\" open again. Gallery posts have no web address, so they no longer add rewrite rules.", "3d-image-gallery"),
          __("Security: Cached image sizes are kept per Media Library image, so requests cannot fill the database.", "3d-image-gallery"),
          __("Security: A new page is filled in only from the dashboard Start button.", "3d-image-gallery"),
          __("Fix: A quote in a caption no longer stops the gallery from showing.", "3d-image-gallery"),
          __("Fix: With Google Fonts on, the font you pick loads on the page and in the editor.", "3d-image-gallery"),
          __("Fix: The gallery no longer cuts off theme containers, so sticky headers and full width blocks work again.", "3d-image-gallery"),
          __("Tweak: Removed the bundled Freemius SDK and the options it left behind.", "3d-image-gallery"),
          __("Tweak: Uninstall also removes cached image sizes, and the Settings page lists what it deletes.", "3d-image-gallery"),
          __("Tweak: Removed the Pro card from the block sidebar.", "3d-image-gallery"),
          __("Tweak: The Free and Pro feature lists name what each version really has.", "3d-image-gallery"),
          __("Tweak: Smaller stylesheet, the Pro layout styles are no longer in the free plugin.", "3d-image-gallery"),
          __("Tweak: New single site installs use only bigb- class names. Sites that already use the gallery keep the old names too.", "3d-image-gallery"),
          __("Tweak: Updated lucide-react, immer, date-fns and React Router.", "3d-image-gallery"),
          __("Fix: Changing the date format keeps dates like 25/12/2026 correct.", "3d-image-gallery"),
          __("Fix: The \"Link copied\" message shows only after the link was really copied.", "3d-image-gallery"),
          __("Fix: Demo photos in galleries made with 2.4.5 load from the plugin, not from another site, in the editor and on the page.", "3d-image-gallery"),
          __("Fix: The style switch in the block toolbar no longer logs a warning in the editor.", "3d-image-gallery"),
          __("Tweak: The Google Fonts, uninstall and image size settings use new bigb_ names. Saved choices are kept.", "3d-image-gallery"),
          __("Tweak: Class names start with bigb, and the editor styles apply only to this plugin's own panels.", "3d-image-gallery"),
          __("Fix: Old galleries no longer show unsaved changes when they open in the editor.", "3d-image-gallery"),
          __("Fix: Photos no longer stay blank after an album filter is used and \"All\" is clicked again.", "3d-image-gallery"),
          __("Fix: With an aspect ratio set, the lightbox fits the screen again and its close button can be reached.", "3d-image-gallery"),
          __("Fix: One deleted or empty photo no longer hides the other photos of the same item.", "3d-image-gallery"),
          __("Fix: Sample cards and sample photos of a new gallery stay in the editor. Visitors see only what you add. Galleries you already use do not change.", "3d-image-gallery"),
          __("Fix: Photos added in bulk to the Polaroid style get their real upload date and no sample text.", "3d-image-gallery"),
          __("Fix: The date field of a Polaroid photo reads every date format correctly and follows the photo when you sort.", "3d-image-gallery"),
          __("Fix: Adding, duplicating or removing an item keeps you on that item in the sidebar.", "3d-image-gallery"),
          __("Fix: Clicking a Polaroid photo in the editor opens the settings of that photo in the sidebar.", "3d-image-gallery"),
          __("Fix: Clicking an item with a custom link in the editor selects it and no longer leaves the editor.", "3d-image-gallery"),
          __("Fix: Closing the lightbox and quickly opening another photo no longer closes the new one.", "3d-image-gallery"),
          __("Fix: Deleting an album also removes it from Polaroid photos.", "3d-image-gallery"),
          __("Fix: A shortcode in square brackets in a title no longer breaks the data for search engines.", "3d-image-gallery"),
          __("Fix: The gradient, font family, weight, tablet and mobile size of the filter buttons and the tablet margin of the Polaroid date now work. If you had set them before, they show after this update.", "3d-image-gallery"),
          __("Fix: The keyboard focus is visible on the filter buttons.", "3d-image-gallery"),
          __("Tweak: Photos saved without a Media Library id are looked up with one query per gallery.", "3d-image-gallery"),
          __("Fix: Polaroid galleries made with 2.4.5 show the plugin's demo photos in the editor too.", "3d-image-gallery"),
          __("Fix: Gallery items and the lightbox item have their own ids, so no id appears twice on the page. Custom CSS for ids like #galleryItem-0 no longer works; the class names still do.", "3d-image-gallery"),
          __("Tweak: Gallery posts no longer show in the site search.", "3d-image-gallery"),
          __("Fix: The uninstall setting says that your galleries are kept.", "3d-image-gallery"),
          __("Tweak: The upgrade link on the Welcome tab no longer shows a crown icon.", "3d-image-gallery"),
          __("Fix: The Columns box of the Polaroid style shows the number you set.", "3d-image-gallery"),
          __("Fix: Removed two shadow buttons that did nothing on the Default gallery.", "3d-image-gallery"),
          __("Fix: A Slide Speed of 0 no longer makes the images change non stop.", "3d-image-gallery"),
          __("Fix: Activating the plugin from another screen or app no longer redirects a later admin page.", "3d-image-gallery"),
          __("Tweak: Removed a few more unused styles and settings.", "3d-image-gallery"),
          __("Fix: The dashboard menu stays visible on laptop screens.", "3d-image-gallery"),
          __("Fix: The Pro version can be activated while the free version is active.", "3d-image-gallery"),
          __("Fix: A gallery title with a shortcode in square brackets no longer leaves the gallery empty.", "3d-image-gallery"),
          __("Fix: A gallery inside a Group or Columns block shows when it is placed by shortcode.", "3d-image-gallery"),
          __("Fix: The same gallery can be placed twice on a page, each with its own id.", "3d-image-gallery"),
          __("Fix: Keyboard focus moves into the lightbox when it opens and stays there until it closes.", "3d-image-gallery"),
          __("Fix: On a multisite network, Pro on one site no longer turns the free plugin off for the whole network.", "3d-image-gallery"),
          __("Tweak: On a multisite network, uninstall cleans every site that has the delete setting on.", "3d-image-gallery"),
          __("Tweak: The plugin menu uses the normal WordPress admin colors.", "3d-image-gallery"),
          __("Tweak: The license texts of the bundled libraries and fonts ship with the plugin.", "3d-image-gallery"),
          __("Fix: Disable Right Click also works in the lightbox of the Default style.", "3d-image-gallery"),
          __("Tweak: Style One is now called Style One (Polaroid).", "3d-image-gallery"),
          __("Tweak: The Default style has a real preview picture in the style picker.", "3d-image-gallery"),
          __("Tweak: The refund texts on the Pricing pages match our refund policy.", "3d-image-gallery"),
          __("Tweak: The help links open the FAQ of this plugin, and the demo links say which layouts are Pro.", "3d-image-gallery"),
          __("Fix: Photos no longer act as buttons when the lightbox is off and there is no link.", "3d-image-gallery"),
          __("Tweak: Photos wait while you point at them or have the lightbox open, and the lightbox stops changing by itself once a visitor picks a photo. Visitors who ask for reduced motion see no automatic changes.", "3d-image-gallery"),
          __("Fix: Previous and Next are on the correct side on right-to-left sites, and hidden when the Polaroid lightbox has one photo.", "3d-image-gallery"),
          __("Fix: Switching the style keeps the Custom Link of each photo.", "3d-image-gallery"),
          __("Fix: The page source no longer holds the photos of the style that is not shown.", "3d-image-gallery"),
          __("Fix: Wide photos in tall tiles look sharp on tablets and desktops.", "3d-image-gallery"),
          __("Fix: The tablet preview in the editor shows the Tablet columns.", "3d-image-gallery"),
          __("Fix: The Polaroid lightbox saves photos with names in any language, and no longer saves an error page for a deleted photo.", "3d-image-gallery"),
          __("Fix: The shortcode in the gallery list can be copied with the keyboard.", "3d-image-gallery"),
          __("Fix: Photos show without a long wait after an album filter or Load More in large galleries.", "3d-image-gallery"),
          __("Fix: The block opens on the Widgets screen and in the Customizer, and its settings work there.", "3d-image-gallery"),
          __("Fix: The gallery shows when a speed plugin loads its script late.", "3d-image-gallery"),
          __("Fix: The Polaroid lightbox stays above sticky headers, and an item without a photo no longer shows a broken image.", "3d-image-gallery"),
          __("Fix: Pinch zoom in the lightbox no longer changes the photo, and the arrows stay above the browser bar on phones.", "3d-image-gallery"),
          __("Fix: Left and Right of the filter buttons are correct on right-to-left sites.", "3d-image-gallery"),
          __("Fix: Screen readers read only the photo that is shown in the lightbox, and hear when a link was copied.", "3d-image-gallery"),
          __("Fix: Changing the date format no longer turns a text such as \"December 2\" into a wrong date.", "3d-image-gallery"),
          __("Fix: A gallery with broken data no longer stops the other galleries on the same page.", "3d-image-gallery"),
          __("Fix: Two galleries with the same id on one page each keep their own colors and columns.", "3d-image-gallery"),
          __("Security: A style value with an open quote or bracket is ignored, so it cannot break the styles after it.", "3d-image-gallery"),
          __("Security: Alignment and column values typed into block markup can no longer add their own class names.", "3d-image-gallery"),
          __("Security: Translated texts on the Welcome tab and in the changelog can hold only simple text formatting.", "3d-image-gallery"),
          __("Fix: Undo in the editor takes back one step at a time when you add, copy, remove or sort photos.", "3d-image-gallery"),
          __("Fix: Special characters like & and quotes look right in the editor fields for users who cannot post plain HTML.", "3d-image-gallery"),
          __("Fix: The editor preview shows all photos again after the album you filtered by is deleted.", "3d-image-gallery"),
          __("Fix: The old demo background of the Polaroid style no longer points to a photo on another site.", "3d-image-gallery"),
          __("Fix: Load More, All and the photo dates show in the language of your site.", "3d-image-gallery"),
          __("Fix: Galleries no longer show in the link search and in the menu editor, they have no page of their own.", "3d-image-gallery"),
          __("Tweak: Photos saved without a Media Library id are looked up once and remembered, so a large Media Library no longer slows the page.", "3d-image-gallery"),
          __("Tweak: Editor styles from the shared library use bigb- names, so they no longer clash with other plugins.", "3d-image-gallery"),
          __("Fix: A second copy of the plugin in another folder no longer stops the site.", "3d-image-gallery"),
          __("Security: The REST list of galleries (/wp-json/wp/v2/image-gallery) is only for logged-in users who can edit posts. Galleries on your pages show as before.", "3d-image-gallery"),
          __("Fix: An empty or zero Item Height no longer hides the gallery.", "3d-image-gallery"),
          __("Fix: An item without a photo no longer opens an empty lightbox.", "3d-image-gallery"),
          __("Fix: Dates in the editor show in the language of your site, like on the page.", "3d-image-gallery"),
          __("Fix: A wrong date format or Load More number in a gallery no longer breaks it.", "3d-image-gallery"),
          __("Tweak: The dashboard uses bigb- class names, so styles of other plugins no longer change it.", "3d-image-gallery"),
          __("Tweak: With data removal on, uninstall also removes the closed sale notice of 2.4.5.", "3d-image-gallery"),
          __("Tweak: The block sidebar has even spacing, clear groups, and Previous and Next buttons to move between gallery items.", "3d-image-gallery"),
          __("Fix: In a gallery with more than 15 photos the Previous button of the lightbox stays on the screen of a phone.", "3d-image-gallery"),
          __("Fix: On right-to-left sites the lightbox counter shows the numbers in the right order.", "3d-image-gallery"),
          __("Fix: The free plugin no longer turns itself off when the Pro folder was deleted by hand.", "3d-image-gallery"),
          __("Fix: With data removal on, uninstall also cleans up when several plugins are deleted at once, or while a plugin of another author has the text domain image-gallery.", "3d-image-gallery"),
          __("Tweak: The boxes and buttons in the panels of the block sidebar have names for screen readers, and the dashboard texts are easier to read.", "3d-image-gallery"),
          __("Fix: Without JavaScript the photos stay inside the page.", "3d-image-gallery"),
          __('Fix: An album with "&" in its name can no longer be added twice.', "3d-image-gallery"),
        ],
      },
      {
        version: "2.4.5 - 2 Dec 26",
        type: "update",
        list: [
          __("Tweak: Added an offers page to the plugin menu.", "3d-image-gallery"),
        ],
      },
      {
        version: "2.4.4 - 30 Nov 26",
        list: [
          __("Fix: Plugins screen: the free plugin's action links no longer appear on the Pro plugin's row.", "3d-image-gallery"),
        ],
        type: "fix",
      },
      {
        version: "2.4.3 - 17 Nov 26",
        list: [
          __("Improvement: Optimized gallery image loading with responsive image attributes (srcset and sizes) for faster page rendering.", "3d-image-gallery"),
          __("Tweak: Enhanced block attribute migration and backward compatibility across gallery styles.", "3d-image-gallery"),
          __("Fix: Improved gallery item settings panel and layout controls in the block editor.", "3d-image-gallery"),
          __("Security: Further hardened gallery item link handling so only http(s) URLs are followed.", "3d-image-gallery"),
        ],
        type: "update",
      },
      {
        version: "2.4.2 - 25 Oct 26",
        list: [
          __("Security: Fixed stored XSS through javascript: gallery item links.", "3d-image-gallery"),
        ],
        type: "fix",
      },
      {
        version: "2.4.1 - 13 Oct 26",
        list: [
          __("Fix: Code checked with the WordPress.org Plugin Check. Output escaping and form data notes are cleaned up.", "3d-image-gallery"),
        ],
        type: "fix",
      },
      {
        version: "2.4.0 - 20 Sep 26",
        list: [
          __("New: Reusable galleries, an Image Gallery post type with a [image_gallery id=123] shortcode you can place anywhere.", "3d-image-gallery"),
          __("New: The gallery screen keeps the block editor even when Gutenberg is disabled sitewide.", "3d-image-gallery"),
          __("New: Four ready-made sections in the inserter, Photo album grid, Polaroid photo wall, Portfolio showcase, Product lookbook.", "3d-image-gallery"),
          __("New: Bulk Add from Media Library, select several photos at once and add them all in one step, instead of one at a time.", "3d-image-gallery"),
          __("New: Albums & Filter Bar, group images into albums and let visitors filter the gallery with a clickable filter bar.", "3d-image-gallery"),
          __("New: Image Watermarking, overlay a text or logo watermark on gallery and lightbox images.", "3d-image-gallery"),
          __("New: Load More Pagination, show a limited number of images up front and reveal the rest on demand.", "3d-image-gallery"),
          __("New: Lightbox Toolbar, fullscreen, download, and share/copy-link buttons plus an image counter.", "3d-image-gallery"),
          __("New: Aspect Ratio Control, crop gallery thumbnails to Square, 4:3, 16:9, 3:2, or 9:16.", "3d-image-gallery"),
          __("New: Right-Click Protection, optionally prevent visitors from right-clicking to save images.", "3d-image-gallery"),
          __("Improved: gallery tiles and both lightboxes are now fully keyboard-operable with proper ARIA roles and focus handling.", "3d-image-gallery"),
          __("Improved: gallery and Polaroid thumbnails now lazy-load and carry real alt text.", "3d-image-gallery"),
          __("Fix: Polaroid photo wall section arrived empty; now ships with six framed photographs.", "3d-image-gallery"),
          __("Fix: Polaroid wall column count collapsed to one column; now sets 3/2/1 columns per device.", "3d-image-gallery"),
          __("Fix: Frame captions could be invisible on dark themes.", "3d-image-gallery"),
          __("Fix: Frame tilt reshuffled on every re-render.", "3d-image-gallery"),
          __("Fix: A Polaroid gallery with cleared photographs could throw before rendering.", "3d-image-gallery"),
          __("Fix: The block had no usable inserter preview.", "3d-image-gallery"),
          __("Fix: Copy-to-clipboard messages used the wrong text domain and could not be translated.", "3d-image-gallery"),
          __("Fix: block asset caching now uses the plugin's real version so styles update immediately after an update.", "3d-image-gallery"),
          __("New: activating the plugin now takes you straight to the Help & Demos page, so onboarding starts immediately instead of leaving you on the plugins list.", "3d-image-gallery"),
          __("Fix: an update package built with the wrong internal name could install as a separate copy of the plugin instead of replacing the existing one, which then showed as &quot;Plugin could not be activated because it triggered a fatal error.&quot; Update packages are now always named to match.", "3d-image-gallery"),
        ],
        type: "new",
      },
      {
        version: "2.3.0 - 30 Jun 26",
        list: [
          __("Add: New Admin Dashboard UI with improved layout and user experience.", "3d-image-gallery"),
        ],
        type: "new",
      },
      {
        version: "2.2.10 - 16 Mar 26",
        list: [__("Fix: Dashboard Default Color Scheme", "3d-image-gallery")],
        type: "fix",
      },
      {
        version: "2.2.9 - 15 Mar 26",
        list: [__("Fix: Overlay issue", "3d-image-gallery")],
        type: "fix",
      },
      {
        version: "2.2.8 - 05 Mar 26",
        list: [__("Fix: Product landing page link not working", "3d-image-gallery")],
        type: "fix",
      },
      {
        version: "2.2.6 - 23 Feb 26",
        list: [__("Add: New Dashboard", "3d-image-gallery")],
        type: "new",
      },
      {
        version: "2.1.5 - 14 Jan 26",
        list: [__("Added New Screenshots", "3d-image-gallery"), __("Fixed Frontend View Issue", "3d-image-gallery")],
        type: "new",
      },
      {
        version: "2.1.4 - 13 Jan 26",
        list: [__("Added New Features", "3d-image-gallery"), __("Fixed Theme Change Tooltip Issue", "3d-image-gallery")],
        type: "new",
      },

      {
        version: "2.0.3 - 18 Nov 25",
        list: [__("Added Inline Script", "3d-image-gallery")],
        type: "new",
      },

      {
        version: "2.0.2 - 04 Nov 25",
        list: [__("SDK updated", "3d-image-gallery")],
        type: "update",
      },
    ],
    startButton: {
      label: __("Start Now", "3d-image-gallery"),
      url: `${adminUrl}post-new.php?post_type=page&title=Image Gallery Block&content=<!-- wp:bigb/image-gallery {"cId":"20fab628-8","hideSamples":true} /-->&nonce=${nonce}`,
    },
  };
};

export const welcomeInfo = (adminUrl = "") => ({
  // Hero card keyword chips (rendered by the canonical Welcome/Overview).
  keywordsLabel: __("Styles", "3d-image-gallery"),
  keywords: [
    __("Default", "3d-image-gallery"),
    __("Style One (Polaroid)", "3d-image-gallery"),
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
            body: __("Choose a <strong>style</strong>, then fine-tune columns, gaps, shadows, and captions in the sidebar before you <strong>Publish</strong>.", "3d-image-gallery"),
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
            body: __("Go to <strong>Image Gallery, All Galleries</strong> and click the shortcode in the <strong>Shortcode</strong> column to copy it (e.g. <code>[bigb_image_gallery id=123]</code>).", "3d-image-gallery"),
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
            body: __("Go to <strong>Image Gallery, All Galleries</strong> and note the <strong>ID</strong> of the gallery you want to embed.", "3d-image-gallery"),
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
  allInOneLabel: __("See All Demos (Free and Pro)", "3d-image-gallery"),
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
          title: __("Style One (Polaroid)", "3d-image-gallery"),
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
    text: __("Recommended", "3d-image-gallery"),
  },
};
