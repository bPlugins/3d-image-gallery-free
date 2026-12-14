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

if ( is_admin() ) {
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
