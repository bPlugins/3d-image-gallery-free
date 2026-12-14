<?php
namespace BIGB;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Green "Upgrade" link in the plugin's admin submenu. It opens the Pricing tab of the plugin's Help & Demos dashboard, so
 * there is only one pricing page to keep up to date.
 */
class Pricing {
    const PARENT_SLUG = 'edit.php?post_type=image-gallery';
    const PRICING_URL = 'edit.php?post_type=image-gallery&page=3d-image-gallery-dashboard#/pricing';

    function __construct() {
        add_action( 'admin_menu', [ $this, 'addMenu' ], 20 );
        add_action( 'admin_head', [ $this, 'menuStyle' ] );
    }

    function addMenu() {
        // No callback: WordPress then uses the slug itself as the link.
        add_submenu_page(
            self::PARENT_SLUG,
            __( 'Upgrade', '3d-image-gallery' ),
            '<span class="bigb-upgrade-menu">' . esc_html__( 'Upgrade', '3d-image-gallery' ) . '&nbsp;&nbsp;&#x27A4;</span>',
            'manage_options',
            self::PRICING_URL
        );
    }

    /** Yellow-green for the "Upgrade" link. */
    function menuStyle() { ?>
        <style>
            #adminmenu .bigb-upgrade-menu { color: greenyellow; }
        </style>
    <?php }
}
