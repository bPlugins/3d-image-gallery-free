<?php
/**
 * Older versions listed this plugin's bundled SDK in the fs_active_plugins option.
 * The SDK is gone now, so another Freemius plugin that still picks that path as the
 * newest SDK would stop with a fatal error. Remove the old entry once, in the admin.
 *
 * @package BIGB
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Runs once, then this option stops every later admin request from touching the database.
if ( is_admin() && ! get_option( 'bigb_sdk_cleanup_done' ) ) {
	global $fs_active_plugins;
	$bigb_sdk_path = plugin_basename( BIGB_DIR_PATH . 'vendor/freemius-lite' );
	$bigb_fs       = is_object( $fs_active_plugins ) ? $fs_active_plugins : get_option( 'fs_active_plugins' );
	if ( is_object( $bigb_fs ) && isset( $bigb_fs->plugins[ $bigb_sdk_path ] ) ) {
		unset( $bigb_fs->plugins[ $bigb_sdk_path ] );
		if ( isset( $bigb_fs->newest->sdk_path ) && $bigb_sdk_path === $bigb_fs->newest->sdk_path ) {
			unset( $bigb_fs->newest );
		}
		update_option( 'fs_active_plugins', $bigb_fs );
	}
	unset( $bigb_sdk_path, $bigb_fs );
}

// Freemius lite (2.4.5 and older) also left its own options. Remove this plugin's
// part only; the shared options go when no other plugin has data in them.
if ( is_admin() && ! get_option( 'bigb_sdk_cleanup_done' ) ) {
	delete_option( '3d-image-gallery-redirect' );
	$bigb_accounts = get_option( 'fs_lite_accounts' );
	if ( is_array( $bigb_accounts ) ) {
		$bigb_changed = false;
		foreach ( $bigb_accounts as $bigb_key => $bigb_list ) {
			if ( is_array( $bigb_list ) && array_key_exists( '3d-image-gallery', $bigb_list ) ) {
				unset( $bigb_accounts[ $bigb_key ]['3d-image-gallery'] );
				$bigb_changed = true;
			}
		}
		if ( $bigb_changed ) {
			if ( array_filter( $bigb_accounts ) ) {
				update_option( 'fs_lite_accounts', $bigb_accounts );
			} else {
				delete_option( 'fs_lite_accounts' );
				delete_option( 'fs_lite_unique_id' );
			}
		}
	}
	unset( $bigb_accounts, $bigb_changed, $bigb_key, $bigb_list );
	update_option( 'bigb_sdk_cleanup_done', 1, false );
}
