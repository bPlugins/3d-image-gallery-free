<?php
/**
 * Plugin settings.
 *
 * Before 2.4.6 they were saved under igb_ names. They now use bigb_ names.
 * The old values are still read as a fallback, so no one loses a choice.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Read a setting: the new name first, then the old one.
 *
 * @param string $name    Setting name without the prefix.
 * @param mixed  $default Value when neither is saved.
 * @return mixed
 */
function bigb_free_get_option( $name, $default = false ) {
	$value = get_option( 'bigb_' . $name, null );
	return null !== $value ? $value : get_option( 'igb_' . $name, $default );
}

/**
 * Drop the old gallery rewrite rules from the saved rules, once.
 * The post type no longer adds them, but sites upgrading keep the stored copy until a flush.
 * Runs on the first request after the update, so visitors do not wait for an admin page load.
 */
function bigb_free_flush_old_rewrite_rules() {
	if ( (int) get_option( 'bigb_schema', 0 ) >= 2 ) {
		return;
	}
	flush_rewrite_rules( false );
	update_option( 'bigb_schema', 2, false );
}
add_action( 'init', 'bigb_free_flush_old_rewrite_rules', 99 );
