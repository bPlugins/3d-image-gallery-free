<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

// Ensure $attributes is defined and is an array
$attributes = ( isset( $attributes ) && is_array( $attributes ) ) ? $attributes : array();

// Only [A-Za-z0-9_-] is allowed in the DOM id. Anything else falls back to a generated id.
$clientId = ( isset( $attributes['cId'] ) && is_string( $attributes['cId'] ) && preg_match( '/^[A-Za-z0-9_-]+$/', $attributes['cId'] ) ) ? $attributes['cId'] : wp_unique_id();
if ( isset( $attributes['cId'] ) ) {
	$attributes['cId'] = $clientId;
}
$id       = 'bigbImageGallery-' . $clientId;

// Migrate old blocks using centralized utility
$attributes = bigb_migrate_style_one_attributes( $attributes );

// Drop any non-http(s) "link" value (e.g. a javascript: URI set via the
// block's Code Editor) before it reaches the front end.
$attributes = bigb_sanitize_link_attributes( $attributes );

// Add srcset data for Media Library images (render-time only, not stored).
$attributes = bigb_add_responsive_sources( $attributes );

$json_attributes = wp_json_encode($attributes);

// Fallback in case wp_json_encode fails
if (false === $json_attributes) {
    $json_attributes = '{}';
}

// Enqueue frontend assets
wp_enqueue_script('bigb-image-gallery-view');
?>

<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- already escaped by get_block_wrapper_attributes(). ?> id="<?php echo esc_attr($id); ?>"
    data-attributes="<?php echo esc_attr($json_attributes); ?>">
</div>
<?php
// Crawlable image fallback + structured data for SEO (the gallery itself is
// rendered client-side, so the wrapper above is empty in the server HTML).
bigb_render_seo_fallback($attributes);
?>