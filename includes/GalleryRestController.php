<?php
/**
 * REST access to the galleries, for the block editor only.
 *
 * WordPress lets anyone read published posts of a type that is open to REST. A gallery is
 * shown by its shortcode, so its list is only for users who can edit posts.
 *
 * @package image-gallery
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class bigbFreeGalleryRestController extends WP_REST_Posts_Controller {

	private function noAccess() {
		return new WP_Error(
			'rest_forbidden',
			__( 'You are not allowed to view galleries.', '3d-image-gallery' ),
			[ 'status' => rest_authorization_required_code() ]
		);
	}

	public function get_items_permissions_check( $request ) {
		return current_user_can( 'edit_posts' ) ? parent::get_items_permissions_check( $request ) : $this->noAccess();
	}

	public function get_item_permissions_check( $request ) {
		return current_user_can( 'edit_posts' ) ? parent::get_item_permissions_check( $request ) : $this->noAccess();
	}
}
