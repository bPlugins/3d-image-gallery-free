<?php
/**
 * Uninstall handler for Image Gallery - Block (Free).
 *
 * Cleans up plugin data when the plugin is deleted from the admin.
 * Only runs if the user has opted in via the dashboard "Delete data on uninstall" setting.
 *
 * @package IGB
 */

// Exit if not called by WordPress.
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

$bigb_is_delete_data = get_option( 'igb_delete_data_on_uninstall', false );

if ( ! $bigb_is_delete_data ) {
	return;
}

// Pro uses the same posts and options, and so does a second copy of this plugin.
// Keep everything while another plugin with this text domain is installed, whatever its folder is called.
if ( ! function_exists( 'get_plugins' ) ) {
	require_once ABSPATH . 'wp-admin/includes/plugin.php';
}
foreach ( get_plugins() as $bigb_file => $bigb_data ) {
	if ( WP_UNINSTALL_PLUGIN !== $bigb_file && in_array( $bigb_data['TextDomain'] ?? '', array( '3d-image-gallery', 'image-gallery' ), true ) ) {
		return;
	}
}

// Delete plugin options.
$bigb_options_to_delete = array(
	'igb_delete_data_on_uninstall',
	'igb_google_fonts',
	'bigb_review_state',
	'bigb_activation_redirect',
	'bigb_redirected_once',
);

foreach ( $bigb_options_to_delete as $bigb_option ) {
	delete_option( $bigb_option );
}
