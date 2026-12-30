<?php
/**
 * The Image Gallery post type, and the shortcode that places one.
 *
 * Every other block plugin in this family works this way -- Video Gallery,
 * Video Player, Text Typing -- so the shape here is deliberately theirs: one
 * gallery per post, a `[bigb_image_gallery id="12"]` shortcode, and a Shortcode
 * column in the list table you can click to copy.
 *
 * This does not replace putting the block straight into a page, and galleries
 * already built that way are untouched. It adds the thing the block alone
 * cannot do: reuse. A gallery built once and placed in a sidebar widget, a
 * page-builder row, a theme template or six different pages -- edited in one
 * place, changing everywhere.
 *
 * The post type carries a `template`, so the editing screen starts with the
 * gallery block already inserted. See BlockEditor.php for what that means when a site has switched the
 * block editor off, and why this file registers that guard alongside.
 *
 * @package image-gallery
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}


class bigbFreePostType {

/**
 * The post type, and the id half of the shortcode. It has no prefix because galleries of
 * existing sites are saved under this name, so it must stay as it is.
 */
const POST_TYPE = 'image-gallery';

/**
 * The block a gallery post is made of.
 */
const BLOCK = 'bigb/image-gallery';

public function __construct() {
	add_action( 'init', [ $this, 'registerPostType' ] );
	add_shortcode( 'bigb_image_gallery', [ $this, 'shortcode' ] );
	// Old tag, kept so existing pages keep working. Skipped if another plugin owns it.
	if ( ! shortcode_exists( 'image_gallery' ) ) {
		add_shortcode( 'image_gallery', [ $this, 'shortcode' ] );
	}

	add_filter( 'manage_' . self::POST_TYPE . '_posts_columns', [ $this, 'manageColumns' ] );
	add_action( 'manage_' . self::POST_TYPE . '_posts_custom_column', [ $this, 'manageCustomColumns' ], 10, 2 );

	add_action( 'admin_enqueue_scripts', [ $this, 'adminEnqueueScripts' ] );
}

/**
 * Register the post type.
 */
public function registerPostType() {
	register_post_type(
		self::POST_TYPE,
		[
			'label'  => __( 'Image Gallery', '3d-image-gallery' ),
			'labels' => [
				'name'               => __( 'Image Gallery', '3d-image-gallery' ),
				'singular_name'      => __( 'Image Gallery', '3d-image-gallery' ),
				'add_new'            => __( 'Add New', '3d-image-gallery' ),
				'add_new_item'       => __( 'Add New Image Gallery', '3d-image-gallery' ),
				'edit_item'          => __( 'Edit Image Gallery', '3d-image-gallery' ),
				'new_item'           => __( 'New Image Gallery', '3d-image-gallery' ),
				'view_item'          => __( 'View Image Gallery', '3d-image-gallery' ),
				'view_items'         => __( 'View Image Gallery', '3d-image-gallery' ),
				'search_items'       => __( 'Search Image Gallery', '3d-image-gallery' ),
				'not_found'          => __( 'No Image Gallery found.', '3d-image-gallery' ),
				'not_found_in_trash' => __( 'No Image Gallery found in Trash.', '3d-image-gallery' ),
				'all_items'          => __( 'All Galleries', '3d-image-gallery' ),
				'archives'           => __( 'Image Gallery Archives', '3d-image-gallery' ),
				'item_published'     => __( 'Image Gallery Published', '3d-image-gallery' ),
				'item_updated'       => __( 'Image Gallery Updated', '3d-image-gallery' ),
			],
			'show_in_rest'       => true,
			'rest_controller_class' => 'bigbFreeGalleryRestController',
			// Not public, so menus and the link search do not offer an address that does not exist.
			'public'             => false,
			'show_ui'            => true,
			'menu_icon'          => 'dashicons-format-gallery',
			// A gallery post is a container to be placed by shortcode, not a
			// page to be visited. Without this it would answer on its own URL
			// as a bare gallery with no theme around it, and land in search
			// results as a page nobody meant to publish.
			'publicly_queryable' => false,
			'exclude_from_search' => true,
			'has_archive'        => false,
			// No front-end URL, so no rewrite rules either. The default rules
			// caught /image-gallery/... on every site and hid child pages of a
			// page with that slug.
			'rewrite'            => false,
			'query_var'          => false,
			'template'           => [ [ self::BLOCK, [ 'hideSamples' => true ] ] ],
		]
	);
}

/**
 * `[bigb_image_gallery id="12"]`
 *
 * @param array $atts Shortcode attributes.
 * @return string
 */
public function shortcode( $atts ) {
	$atts = shortcode_atts( [ 'id' => 0 ], $atts, 'bigb_image_gallery' );

	$post_id = absint( $atts['id'] );

	if ( ! $post_id ) {
		return '';
	}

	$post = get_post( $post_id );

	if ( ! $post || self::POST_TYPE !== $post->post_type ) {
		return '';
	}

	if ( post_password_required( $post ) ) {
		return get_the_password_form( $post );
	}

	/*
	 * The shortcode obeys the post's status, which is the whole reason for
	 * the switch rather than a single `'publish' === $post->post_status`.
	 * A draft gallery placed on a live page must not show to visitors, but
	 * must show to the person editing it -- otherwise there is no way to
	 * preview one before publishing.
	 */
	switch ( $post->post_status ) {
		case 'publish':
			return $this->displayContent( $post );

		case 'private':
			return current_user_can( 'read_post', $post_id ) ? $this->displayContent( $post ) : '';

		case 'draft':
		case 'pending':
		case 'future':
			return current_user_can( 'edit_post', $post_id ) ? $this->displayContent( $post ) : '';

		default:
			return '';
	}
}

/**
 * Render the gallery block a post holds.
 *
 * The block name is checked and `render_block()` does the work, so there is
 * exactly one rendering path: whatever the block does in a page, it does
 * here. Running the output through `wp_kses_post()` instead would be worse
 * than useless -- render.php escapes everything it prints, and kses allows
 * no `<script>` at all, so it would silently strip the JSON-LD that
 * bigb_free_render_seo_fallback() emits. A gallery placed by shortcode would then
 * describe none of its images to search engines while the same gallery in a
 * page described all of them.
 *
 * @param WP_Post $post Gallery post.
 * @return string
 */
private function displayContent( $post ) {
	$block = $this->findGallery( parse_blocks( $post->post_content ) );

	return $block ? render_block( $block ) : '';
}

/**
 * The first gallery block. Without one at the top level, it looks inside Group and Columns blocks.
 *
 * @param array $blocks Parsed blocks.
 * @return array|null
 */
private function findGallery( $blocks ) {
	foreach ( $blocks as $block ) {
		if ( self::BLOCK === $block['blockName'] ) {
			return $block;
		}
	}

	foreach ( $blocks as $block ) {
		$found = $this->findGallery( $block['innerBlocks'] );
		if ( $found ) {
			return $found;
		}
	}

	return null;
}

/**
 * Add the Shortcode column, before Date.
 *
 * @param array $columns Existing columns.
 * @return array
 */
public function manageColumns( $columns ) {
	// Unset and re-add so Shortcode sits before Date rather than after it.
	unset( $columns['date'] );

	$columns['shortcode'] = __( 'Shortcode', '3d-image-gallery' );
	$columns['date']      = __( 'Date', '3d-image-gallery' );

	return $columns;
}

/**
 * Draw one Shortcode cell.
 *
 * @param string $column_name Column being drawn.
 * @param int    $post_id     Post being drawn.
 */
public function manageCustomColumns( $column_name, $post_id ) {
	if ( 'shortcode' !== $column_name ) {
		return;
	}

	printf(
		'<div class="bigb-admin-shortcode" id="bigb-admin-shortcode-%1$s">
			<input value="%2$s" aria-label="%4$s" onclick="bigbCopyShortcode(\'%1$s\')" onkeydown="if(\'Enter\'===event.key){event.preventDefault();bigbCopyShortcode(\'%1$s\')}" readonly>
			<span class="bigb-tooltip" role="status">%3$s</span>
		</div>',
		esc_attr( $post_id ),
		esc_attr( sprintf( '[bigb_image_gallery id=%d]', $post_id ) ),
		esc_html__( 'Copy To Clipboard', '3d-image-gallery' ),
		esc_attr__( 'Gallery shortcode, press Enter to copy', '3d-image-gallery' )
	);
}

/**
 * The click-to-copy behaviour, on this post type's screens only.
 */
public function adminEnqueueScripts() {
	global $typenow;

	if ( self::POST_TYPE !== $typenow ) {
		return;
	}

	$asset = include BIGB_DIR_PATH . 'build/admin/post.asset.php';
	wp_enqueue_script( 'bigb-admin-post', BIGB_DIR_URL . 'build/admin/post.js', array_merge( $asset['dependencies'], [ 'wp-i18n' ] ), $asset['version'], true );
	wp_set_script_translations( 'bigb-admin-post', '3d-image-gallery', BIGB_DIR_PATH . 'languages' );
	wp_enqueue_style( 'bigb-admin-post', BIGB_DIR_URL . 'build/admin/post.css', [], $asset['version'] );
}
}

new bigbFreePostType();

