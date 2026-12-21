<?php

if ( !defined( 'ABSPATH' ) ) { exit; }

class bigbSubMenu {
	public function __construct() {
		add_action( 'admin_menu', [ $this, 'adminMenu' ] );
		add_action('admin_enqueue_scripts', [$this, 'adminEnqueueScripts']);
		add_action( 'wp_ajax_bigbSaveUninstallOption', [ $this, 'handleUninstallOption' ] );
		add_action( 'admin_enqueue_scripts', [ $this, 'menuStyles' ] );
		add_action( 'wp_ajax_bigbSaveGoogleFonts', [ $this, 'handleGoogleFonts' ] );
	}

	// Orange "Help & Demos" and yellow-green "Upgrade" links in the admin menu.
	function menuStyles() {
		$link = 'a[href$="page=3d-image-gallery-dashboard"]';
		$css  = "#adminmenu $link, #adminmenu $link *, #adminmenu li.current $link, #adminmenu li.current $link * { color: #f18500 !important; }";
		$css .= ' #adminmenu .bigb-upgrade-menu { color: greenyellow; }';
		wp_add_inline_style( 'admin-menu', $css );
	}

	function adminMenu(){
		add_submenu_page(
			'edit.php?post_type=' . bigbFreePostType::POST_TYPE,
			__('Help - bPlugins', '3d-image-gallery'),
			__('Help & Demos', '3d-image-gallery'),
			'manage_options',
			'3d-image-gallery-dashboard',
            [$this, 'renderDashboard'],
		);
	}

    function renderDashboard(){ ?>
			<div
				id='bigbDashboard'
				data-info='<?php echo esc_attr( wp_json_encode( [
					'version' => BIGB_PLUGIN_VERSION,
					'adminUrl' => admin_url(),
					'logo' => BIGB_DIR_URL . 'assets/icon.svg',
					'nonce' => wp_create_nonce('bigb_activation_nonce'),
					'licenseActiveNonce' => wp_create_nonce( 'bigb_activation_nonce' ),
					'uninstallNonce' => wp_create_nonce('bigb_activation_nonce'),
					'deleteDataOnUninstall' => (bool) bigb_free_get_option( 'delete_data_on_uninstall' ),
					'googleFonts' => (bool) bigb_free_get_option( 'google_fonts' ),
					'googleFontsNonce' => wp_create_nonce( 'bigb_google_fonts' ),
				] ) ); ?>'
			></div>
		<?php }

	// Google Fonts stay off until the site owner turns them on in the dashboard Settings page.
	function handleGoogleFonts() {
		$nonce = isset( $_POST['nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['nonce'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, 'bigb_google_fonts' ) ) {
			wp_send_json_error( [ 'message' => __( 'Invalid security token.', '3d-image-gallery' ) ], 403 );
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( [ 'message' => __( 'You do not have permission to perform this action.', '3d-image-gallery' ) ], 403 );
		}

		$enabled = isset( $_POST['enabled'] ) && 'true' === sanitize_text_field( wp_unslash( $_POST['enabled'] ) );
		update_option( 'bigb_google_fonts', $enabled ? 1 : 0 );

		wp_send_json_success( [ 'enabled' => $enabled ] );
	}

	// Script that tells the block (editor and frontend) whether Google Fonts may load.
	// Administrators also get the Settings link for the "fonts are off" note in the editor.
	public static function googleFontsFlag( $editor = false ) {
		if ( bigb_free_get_option( 'google_fonts' ) ) {
			return 'window.bigbGoogleFonts=true;';
		}
		if ( $editor && current_user_can( 'manage_options' ) ) {
			$url = admin_url( 'edit.php?post_type=image-gallery&page=3d-image-gallery-dashboard#/settings' );
			return 'window.bigbGoogleFontsUrl=' . wp_json_encode( $url ) . ';';
		}
		return '';
	}

	function handleUninstallOption() {
		$nonce = isset( $_POST['nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['nonce'] ) ) : null;
		if ( ! wp_verify_nonce( $nonce, 'bigb_activation_nonce' ) ) {
			wp_send_json_error( [ 'message' => __( 'Invalid security token.', '3d-image-gallery' ) ] );
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( [ 'message' => __( 'You do not have permission to perform this action.', '3d-image-gallery' ) ] );
		}

		$enabled = isset( $_POST['enabled'] ) && in_array( sanitize_text_field( wp_unslash( $_POST['enabled'] ) ), [ 'true', '1' ], true );
		update_option( 'bigb_delete_data_on_uninstall', $enabled ? 1 : 0 );

		wp_send_json_success( [
			'enabled' => $enabled,
			'message' => __( 'Setting saved successfully.', '3d-image-gallery' ),
		] );
	}



    function adminEnqueueScripts($hook)
    {
        if (false !== strpos($hook, bigbFreePostType::POST_TYPE . '_page_3d-image-gallery-dashboard')) {
            // wp-util gives wp.ajax, which the bpl-tools Settings page uses.
            $asset = include BIGB_DIR_PATH . 'build/admin/dashboard.asset.php';
            wp_register_style('bigb-admin-fonts', BIGB_DIR_URL . 'assets/admin-fonts.css', [], BIGB_PLUGIN_VERSION);
            wp_enqueue_style('bigb-admin-dashboard', BIGB_DIR_URL . 'build/admin/dashboard.css', ['bigb-admin-fonts'], $asset['version']);
            wp_enqueue_script('bigb-admin-dashboard', BIGB_DIR_URL . 'build/admin/dashboard.js', array_merge( $asset['dependencies'], [ 'wp-util' ] ), $asset['version'], true);
            wp_set_script_translations('bigb-admin-dashboard', '3d-image-gallery', BIGB_DIR_PATH . 'languages');
        }
    }
}
new bigbSubMenu();