<?php
/**
 * Plugin settings.
 *
 * Before 2.4.6 they were saved under igb_ names. They now use bigb_ names.
 * The old values are copied once and still read as a fallback, so no one loses a choice.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Setting names, without the prefix.
 *
 * @return string[]
 */
function bigb_free_option_names() {
	return array( 'google_fonts', 'delete_data_on_uninstall', 'responsive_ver' );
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
 * Copy old values to the new names, once. A new value is never overwritten.
 */
function bigb_free_copy_old_options() {
	if ( (int) get_option( 'bigb_schema', 0 ) >= 1 ) {
		return;
	}
	foreach ( bigb_free_option_names() as $name ) {
		$old = get_option( 'igb_' . $name, null );
		if ( null !== $old && null === get_option( 'bigb_' . $name, null ) ) {
			update_option( 'bigb_' . $name, $old, false );
		}
	}
	update_option( 'bigb_schema', 1, false );
}
add_action( 'admin_init', 'bigb_free_copy_old_options' );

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
