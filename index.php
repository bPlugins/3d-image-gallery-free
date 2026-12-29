<?php
/**
 * Plugin Name: Image Gallery Block
 * Plugin URI: https://bplugins.com/
 * Description: Create and display photo gallery/photo album
 * Version: 2.4.6
 * Requires at least: 6.5
 * Requires PHP: 7.4
 * Author: bPlugins
 * Author URI: https://bplugins.com/
 * License: GPLv3 or later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.txt
 * Text Domain: 3d-image-gallery
 */

// ABS PATH
if (! defined('ABSPATH')) {
	exit;
}

// Do nothing while the Pro plugin is active, and switch this one off.
$bigb_pro_files    = array_diff( array( '3d-image-gallery-pro/index.php', '3d-image-gallery/index.php' ), array( plugin_basename( __FILE__ ) ) );
$bigb_network      = is_multisite() ? array_keys( (array) get_site_option( 'active_sitewide_plugins', array() ) ) : array();
$bigb_pro_network  = (bool) array_intersect( $bigb_pro_files, $bigb_network );
// BIGB_HAS_PRO: Pro has already loaded, whatever its folder is called.
$bigb_pro_active   = $bigb_pro_network || defined( 'BIGB_HAS_PRO' ) || array_intersect( $bigb_pro_files, (array) get_option( 'active_plugins', array() ) );

if ( $bigb_pro_active ) {
	// Network active here but Pro only on this site: stay idle, or every other site would lose its galleries.
	if ( ! $bigb_pro_network && in_array( plugin_basename( __FILE__ ), $bigb_network, true ) ) {
		return;
	}

	// Switched on a moment ago: remember it, so the page after WordPress's redirect can say so.
	add_action( 'activated_plugin', static function ( $plugin ) {
		if ( plugin_basename( __FILE__ ) === $plugin ) {
			set_transient( 'bigb_just_activated', 1, MINUTE_IN_SECONDS );
		}
	} );

	$bigb_just_activated = false;
	add_action( 'admin_init', static function () use ( &$bigb_just_activated ) {
		// Wait for a real admin page, so the notice below is seen.
		if ( wp_doing_ajax() ) {
			return;
		}
		// Only then would WordPress say "Plugin activated." for a plugin that switches itself off.
		if ( get_transient( 'bigb_just_activated' ) ) {
			delete_transient( 'bigb_just_activated' );
			$bigb_just_activated = true;
			unset( $_GET['activate'] );
		}
		deactivate_plugins( plugin_basename( __FILE__ ), true );
	} );

	// Says why the plugin is not active. Shown once, on the request that switches it off.
	add_action( 'admin_notices', static function () use ( &$bigb_just_activated ) {
		if ( ! current_user_can( 'activate_plugins' ) ) {
			return;
		}
		$message = $bigb_just_activated
			? __( 'Image Gallery Block was not activated because its Pro version is active and already includes all of its features.', '3d-image-gallery' )
			: __( 'Image Gallery Block was turned off because its Pro version is active and already includes all of its features.', '3d-image-gallery' );
		echo '<div class="notice notice-warning is-dismissible"><p>' . esc_html( $message ) . '</p></div>';
	} );
	return;
}

	// Constant
    define('BIGB_PLUGIN_VERSION', '2.4.6');
    define('BIGB_DIR_URL', plugin_dir_url(__FILE__));
    define('BIGB_DIR_PATH', plugin_dir_path(__FILE__));
	// Clears this plugin's old entry from the fs_active_plugins option.
	require_once BIGB_DIR_PATH . 'includes/forget-old-freemius-sdk.php';

	// Released Pro versions look for this function to notice the free plugin. Without it Pro cannot be activated.
	if ( ! function_exists( 'ig_fs' ) ) {
		function ig_fs() { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedFunctionFound -- the name released Pro versions look for.
			return new class() {
				public function set_basename() {}
			};
		}
	}

	// Pro has a class named BIGBImageGallery, so this one needs its own name.
	class BIGBFreeImageGallery
	{
		function __construct()
		{
			add_action('init', [$this, 'onInit']);
			add_filter( 'default_title', [$this, 'defaultTitle'], 10, 2 );
			add_filter( 'default_content', [$this, 'defaultContent'], 10, 2 );
			add_filter( 'block_type_metadata', [ $this, 'versionBlockAssets' ] );

			// Redirect to the Help & Demos page on first activation.
			register_activation_hook( __FILE__, [ $this, 'onActivation' ] );
			add_action( 'admin_init', [ $this, 'maybeRedirectAfterActivation' ] );
		}

		/**
		 * Set a flag so we know a redirect is needed on the next admin page load.
		 */
		function onActivation( $network_wide = false ) {
			if ( ! $network_wide ) {
				$this->chooseClassNames();
			}

			// Only the first single-site activation redirects.
			if ( $network_wide || ( defined( 'WP_CLI' ) && WP_CLI ) || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || get_option( 'bigb_redirected_once' ) ) {
				return;
			}
			update_option( 'bigb_activation_redirect', true );
		}

		// Only a site that never used the gallery goes without the old class names. No saved choice keeps them.
		function chooseClassNames() {
			if ( get_option( 'bigb_redirected_once' ) || get_option( 'bigb_schema' ) ) {
				return;
			}

			global $wpdb;
			$like = '%' . $wpdb->esc_like( 'wp:bigb/image-gallery' ) . '%';
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- one look on activation.
			$used = $wpdb->get_var( $wpdb->prepare( "SELECT 1 FROM {$wpdb->posts} WHERE post_content LIKE %s UNION SELECT 1 FROM {$wpdb->options} WHERE option_name = 'widget_block' AND option_value LIKE %s LIMIT 1", $like, $like ) );
			if ( ! $used ) {
				add_option( 'bigb_legacy_classes', 0 );
			}
		}

		// The block scripts print the old class names unless this says otherwise.
		function classNamesFlag() {
			$legacy = apply_filters( 'bigb_legacy_class_names', (bool) get_option( 'bigb_legacy_classes', true ) );
			return $legacy ? '' : 'window.bigbLegacyClasses=false;';
		}

		/**
		 * Redirect to the Help & Demos dashboard page once after activation.
		 */
		function maybeRedirectAfterActivation() {
			if ( ! get_option( 'bigb_activation_redirect', false ) ) {
				return;
			}

			// Wait for a real admin page load, so a background request cannot use up the redirect.
			if ( wp_doing_ajax() || ! current_user_can( 'manage_options' ) || is_network_admin() ) {
				return;
			}

			delete_option( 'bigb_activation_redirect' );
			update_option( 'bigb_redirected_once', true );

			// Don't redirect on bulk activate or WP-CLI.
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended
			$activate_multi = isset( $_GET['activate-multi'] ) ? sanitize_text_field( wp_unslash( $_GET['activate-multi'] ) ) : '';
			if ( ( defined( 'WP_CLI' ) && WP_CLI ) || ! empty( $activate_multi ) ) {
				return;
			}

			wp_safe_redirect( admin_url( 'edit.php?post_type=image-gallery&page=3d-image-gallery-dashboard' ) );
			exit;
		}

		// block.json's own "version" is what register_block_style_handle()
		// falls back to for cache-busting once SCRIPT_DEBUG is off (the
		// normal state on a real site), so keep it pinned to the plugin's
		// actual version rather than whatever was last hand-edited there.
		function versionBlockAssets( $metadata ) {
			if ( isset( $metadata['name'] ) && 0 === strpos( $metadata['name'], 'bigb/' ) ) {
				$metadata['version'] = BIGB_PLUGIN_VERSION;
			}
			return $metadata;
		}

		// The dashboard Start button opens a new page with a title and a gallery block.
		// Only a link with its nonce may fill the page, so other links cannot.
		function isStartLink() {
			return isset( $_GET['nonce'] ) && wp_verify_nonce( sanitize_text_field( wp_unslash( $_GET['nonce'] ) ), 'bigb_activation_nonce' );
		}

		function defaultTitle( $title, $post ) {
			if ( 'page' === $post->post_type && isset( $_GET['title'] ) && $this->isStartLink() ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- the nonce is checked in isStartLink().
				return sanitize_text_field( wp_unslash( $_GET['title'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- the nonce is checked in isStartLink().
			}
			return $title;
		}

		function defaultContent( $content, $post ) {
			if ( 'page' === $post->post_type && isset( $_GET['content'] ) && is_string( $_GET['content'] ) && $this->isStartLink() ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- the nonce is checked in isStartLink().
				return wp_kses_post( wp_unslash( $_GET['content'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- the nonce is checked in isStartLink().
			}
			return $content;
		}

		function onInit()
		{
			$block = register_block_type(__DIR__ . '/build');
			if ( $block ) {
				foreach ( $block->editor_script_handles as $handle ) {
					wp_add_inline_script( $handle, bigbSubMenu::googleFontsFlag( true ) . $this->classNamesFlag(), 'before' );
				}
			}

			// Register frontend scripts for conditional loading
			$build_path = plugin_dir_path(__FILE__) . 'build/';
			$build_url = plugin_dir_url(__FILE__) . 'build/';

			// Core View
			if (file_exists($build_path . 'view.asset.php')) {
				$asset_file = include $build_path . 'view.asset.php';
				wp_register_script(
					'bigb-image-gallery-view',
					$build_url . 'view.js',
					$asset_file['dependencies'],
					$asset_file['version'],
					true
				);
				wp_set_script_translations('bigb-image-gallery-view', '3d-image-gallery', BIGB_DIR_PATH . 'languages');
				wp_add_inline_script( 'bigb-image-gallery-view', bigbSubMenu::googleFontsFlag() . $this->classNamesFlag(), 'before' );
			}
		}
	}

	new BIGBFreeImageGallery();

require_once BIGB_DIR_PATH . '/includes/PostType.php';
require_once __DIR__ . '/includes/plugin-links.php';
require_once __DIR__ . '/includes/block-category.php';
require_once BIGB_DIR_PATH . '/includes/BlockEditor.php';
require_once BIGB_DIR_PATH . '/includes/options.php';
require_once BIGB_DIR_PATH . '/includes/admin/SubMenu.php';
require_once BIGB_DIR_PATH . '/includes/admin/Pricing.php';
new BIGB\Pricing();
require_once BIGB_DIR_PATH . '/includes/attribute-migration.php';
require_once BIGB_DIR_PATH . '/includes/AttachmentInfo.php';
require_once BIGB_DIR_PATH . '/includes/responsive-images.php';
require_once BIGB_DIR_PATH . '/includes/demo-images.php';

// Ready-made sections for the inserter.
require_once BIGB_DIR_PATH . '/includes/patterns.php';

// One polite, dismissible review request (admins only, after a week).
require_once BIGB_DIR_PATH . '/includes/review-notice.php';

