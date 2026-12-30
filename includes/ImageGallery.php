<?php
/**
 * Registers the block and handles activation. In its own file, because PHP declares a class
 * in index.php even when a second copy of the plugin stops early.
 *
 * @package image-gallery
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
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
		register_activation_hook( BIGB_PLUGIN_FILE, [ $this, 'onActivation' ] );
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
		if ( $network_wide || wp_doing_ajax() || ( defined( 'WP_CLI' ) && WP_CLI ) || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || get_option( 'bigb_redirected_once' ) ) {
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

	// The editor page is in the language of the user, the gallery dates are in the language of the site.
	function siteLanguage() {
		$lang = implode( '-', array_slice( explode( '_', get_locale() ), 0, 2 ) );
		return 'window.bigbSiteLanguage=' . wp_json_encode( $lang ) . ';';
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
		$block = register_block_type( BIGB_DIR_PATH . 'build' );
		if ( $block ) {
			foreach ( $block->editor_script_handles as $handle ) {
				wp_add_inline_script( $handle, bigbSubMenu::googleFontsFlag( true ) . $this->classNamesFlag() . $this->siteLanguage(), 'before' );
			}
		}

		// Register frontend scripts for conditional loading
		$build_path = BIGB_DIR_PATH . 'build/';
		$build_url = BIGB_DIR_URL . 'build/';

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
