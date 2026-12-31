<?php
/**
 * Plugin Name: Image Gallery Block
 * Plugin URI: https://bplugins.com/products/3d-image-gallery/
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

// Do nothing while the Pro plugin or the main copy of this one is active, and switch this one off.
$bigb_pro_files    = array_diff( array( '3d-image-gallery-pro/index.php', '3d-image-gallery/index.php' ), array( plugin_basename( __FILE__ ) ) );
// The name of a plugin whose folder was deleted by hand can still be in the list of active plugins.
$bigb_pro_files    = array_filter( $bigb_pro_files, static function ( $file ) {
	return file_exists( WP_PLUGIN_DIR . '/' . $file );
} );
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
	$bigb_off_notice = static function () use ( &$bigb_just_activated ) {
		if ( ! current_user_can( 'activate_plugins' ) ) {
			return;
		}
		$message = $bigb_just_activated
			? __( 'Image Gallery Block was not activated because another version of it is already active.', '3d-image-gallery' )
			: __( 'Image Gallery Block was turned off because another version of it is already active.', '3d-image-gallery' );
		echo '<div class="notice notice-warning is-dismissible"><p>' . esc_html( $message ) . '</p></div>';
	};
	add_action( 'admin_notices', $bigb_off_notice );
	add_action( 'network_admin_notices', $bigb_off_notice );
	return;
}

	// A copy in another folder has loaded first. Two cannot run together, so this one stays idle.
	if ( defined( 'BIGB_PLUGIN_VERSION' ) ) {
		$bigb_two_copies_notice = static function () {
			if ( in_array( get_current_screen()->id, array( 'plugins', 'plugins-network' ), true ) && current_user_can( 'activate_plugins' ) ) {
				echo '<div class="notice notice-warning"><p>' . esc_html__( 'Two copies of Image Gallery Block are active, so only one of them runs. Please deactivate the copy you do not need.', '3d-image-gallery' ) . '</p></div>';
			}
		};
		add_action( 'admin_notices', $bigb_two_copies_notice );
		add_action( 'network_admin_notices', $bigb_two_copies_notice );
		return;
	}

	// Constant
    define('BIGB_PLUGIN_VERSION', '2.4.6');
    define('BIGB_PLUGIN_FILE', __FILE__);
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

	require_once BIGB_DIR_PATH . 'includes/ImageGallery.php';
	new BIGBFreeImageGallery();

require_once BIGB_DIR_PATH . '/includes/GalleryRestController.php';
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

