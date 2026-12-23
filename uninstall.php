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

// The old igb_ name is read too, for a site that has not opened the admin since 2.4.6.
$bigb_is_delete_data = get_option( 'bigb_delete_data_on_uninstall', get_option( 'igb_delete_data_on_uninstall', false ) );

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
	'bigb_delete_data_on_uninstall',
	'bigb_google_fonts',
	'bigb_legacy_classes',
	'bigb_responsive_ver',
	'bigb_schema',
	'igb_delete_data_on_uninstall',
	'bigb_sdk_cleanup_done',
	'bigb_review_state',
	'bigb_activation_redirect',
	'bigb_redirected_once',
	'igb_responsive_ver',
);

foreach ( $bigb_options_to_delete as $bigb_option ) {
	delete_option( $bigb_option );
}

// Cached srcset values (old per-URL keys and the current per-attachment keys).
global $wpdb;
foreach ( array( 'igb_rs_', 'bigb_rs_' ) as $bigb_prefix ) {
	$wpdb->query( // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$wpdb->prepare(
			"DELETE FROM {$wpdb->options} WHERE option_name LIKE %s OR option_name LIKE %s",
			$wpdb->esc_like( '_transient_' . $bigb_prefix ) . '%',
			$wpdb->esc_like( '_transient_timeout_' . $bigb_prefix ) . '%'
		)
	);
}
