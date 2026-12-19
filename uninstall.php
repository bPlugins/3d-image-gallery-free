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

// The Pro plugin uses the same posts and options. Keep them while it is installed.
if ( file_exists( WP_PLUGIN_DIR . '/3d-image-gallery-pro/index.php' ) ) {
	return;
}

// Delete plugin options.
$bigb_options_to_delete = array(
	'igb_delete_data_on_uninstall',
	'igb_google_fonts',
	'bigb_review_state',
);

foreach ( $bigb_options_to_delete as $bigb_option ) {
	delete_option( $bigb_option );
}
