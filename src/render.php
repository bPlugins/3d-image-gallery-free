<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

// Work on a local copy; $attributes itself is passed in by WordPress.
$bigb_attributes = ( isset( $attributes ) && is_array( $attributes ) ) ? $attributes : array();

// First, so every check below sees the text the browser will get.
$bigb_attributes = bigb_free_decode_entities( $bigb_attributes );

// Only [A-Za-z0-9_-] is allowed in the DOM id. Anything else falls back to a generated id.
$bigb_client_id = ( isset( $bigb_attributes['cId'] ) && is_string( $bigb_attributes['cId'] ) && preg_match( '/^[A-Za-z0-9_-]+$/', $bigb_attributes['cId'] ) ) ? $bigb_attributes['cId'] : wp_unique_id();
if ( isset( $bigb_attributes['cId'] ) ) {
	$bigb_attributes['cId'] = $bigb_client_id;
}
$bigb_id    = 'bigbImageGallery-' . $bigb_client_id;

// Migrate old blocks using centralized utility
$bigb_attributes = bigb_free_migrate_style_one_attributes( $bigb_attributes );

// Leave out what the page does not show: the editor's saved layouts and the other style's photos.
unset( $bigb_attributes['layoutStash'] );
$bigb_style = isset( $bigb_attributes['styleSl'] ) ? $bigb_attributes['styleSl'] : 'styleDefault';
if ( 'styleDefault' === $bigb_style ) {
	unset( $bigb_attributes['imagesData'] );
} elseif ( 'styleOne' === $bigb_style ) {
	unset( $bigb_attributes['gallery'] );
}

// Wrong value types would stop the gallery script, and samples are only for the editor.
$bigb_attributes = bigb_free_clean_items( $bigb_attributes );
$bigb_attributes = bigb_free_hide_samples( $bigb_attributes );
if ( ! $bigb_attributes ) {
	return;
}

// Drop any non-http(s) "link" value (e.g. a javascript: URI set via the
// block's Code Editor) before it reaches the front end.
$bigb_attributes = bigb_free_sanitize_link_attributes( $bigb_attributes );

// Old demo links from 2.4.5 point at the bundled photos (render-time only).
$bigb_attributes = bigb_free_use_bundled_demo_images( $bigb_attributes );

// Add srcset data for Media Library images (render-time only, not stored).
$bigb_attributes = bigb_free_add_responsive_sources( $bigb_attributes );

// HEX flags: a quote or "&" in a text cannot break the JSON inside the attribute.
$bigb_json = wp_json_encode($bigb_attributes, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);

// Fallback in case wp_json_encode fails
if (false === $bigb_json) {
    $bigb_json = '{}';
}

// WordPress also runs shortcodes inside attributes, so a "[caption]" in a title would break the JSON.
$bigb_data = str_replace( array( '[', ']' ), array( '&#91;', '&#93;' ), esc_attr( $bigb_json ) );

// Enqueue frontend assets
wp_enqueue_script('bigb-image-gallery-view');
?>

<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- already escaped by get_block_wrapper_attributes(). ?> id="<?php echo esc_attr($bigb_id); ?>"
    data-attributes="<?php echo $bigb_data; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by esc_attr() above. ?>">
</div>
<?php
// Crawlable image fallback + structured data for SEO (the gallery itself is
// rendered client-side, so the wrapper above is empty in the server HTML).
bigb_free_render_seo_fallback($bigb_attributes);
?>