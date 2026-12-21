<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Group the block in its own inserter category instead of the shared "widgets" one.
add_filter( 'block_categories_all', function ( $categories ) {
	foreach ( $categories as $category ) {
		if ( isset( $category['slug'] ) && 'bigb-image-gallery' === $category['slug'] ) {
			return $categories;
		}
	}
	array_unshift( $categories, [
		'slug'  => 'bigb-image-gallery',
		'title' => __( 'Image Gallery', '3d-image-gallery' ),
		'icon'  => 'format-gallery',
	] );
	return $categories;
} );
