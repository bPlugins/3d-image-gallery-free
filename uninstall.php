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

// Pro uses the same posts and options, and so does a second copy of this plugin.
// Keep everything while one of them is installed, whatever its folder is called.
// Pro has the text domain "image-gallery", which plugins of others can use too, so its author counts as well.
if ( ! function_exists( 'get_plugins' ) ) {
	require_once ABSPATH . 'wp-admin/includes/plugin.php';
}
// WP_UNINSTALL_PLUGIN names only the first plugin of a bulk delete, so this copy is known by its folder.
// A copy deleted a moment ago can still be in the list, so its file is checked too.
foreach ( get_plugins() as $bigb_file => $bigb_data ) {
	if ( basename( __DIR__ ) === dirname( $bigb_file ) || ! file_exists( WP_PLUGIN_DIR . '/' . $bigb_file ) ) {
		continue;
	}
	$bigb_domain = $bigb_data['TextDomain'] ?? '';
	if ( '3d-image-gallery' === $bigb_domain || ( 'image-gallery' === $bigb_domain && false !== stripos( $bigb_data['Author'] ?? '', 'bplugins' ) ) ) {
		return;
	}
}

/**
 * Clean the current site, if its own "Delete data on uninstall" setting is on.
 * Not a named function: two copies deleted in one request would declare it twice.
 */
$bigb_uninstall_site = static function () {
	global $wpdb;

	// The old igb_ name is read too, for a site that has not opened the admin since 2.4.6.
	if ( ! get_option( 'bigb_delete_data_on_uninstall', get_option( 'igb_delete_data_on_uninstall', false ) ) ) {
		return;
	}

	$options = array(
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
	foreach ( $options as $option ) {
		delete_option( $option );
	}

	// The closed sale notice of 2.4.5, one entry per user.
	delete_metadata( 'user', 0, 'bpl_bfcm2026_3d_image_gallery_dismissed', '', true );

	// Cached srcset values (old per-URL keys and the current per-attachment keys) and photo ids per post.
	foreach ( array( 'igb_rs_', 'bigb_rs_', 'bigb_ids_' ) as $prefix ) {
		$wpdb->query( // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
			$wpdb->prepare(
				"DELETE FROM {$wpdb->options} WHERE option_name LIKE %s OR option_name LIKE %s",
				$wpdb->esc_like( '_transient_' . $prefix ) . '%',
				$wpdb->esc_like( '_transient_timeout_' . $prefix ) . '%'
			)
		);
	}
};

if ( is_multisite() ) {
	foreach ( get_sites( array( 'fields' => 'ids', 'number' => 0 ) ) as $bigb_site_id ) {
		switch_to_blog( $bigb_site_id );
		$bigb_uninstall_site();
		restore_current_blog();
	}
} else {
	$bigb_uninstall_site();
}
