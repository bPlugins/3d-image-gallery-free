<?php
/**
 * Demo photos used by older saved galleries.
 *
 * Version 2.4.5 saved links to templates.bplugins.com when a demo gallery was
 * inserted. The photos now ship with the plugin, so those links are swapped for
 * the bundled files when the block is shown. Saved posts are not changed.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Bundled file for each old demo link.
 *
 * @return array<string,string> Old file name => bundled file name.
 */
function bigb_free_old_demo_files() {
	return array(
		'pexels-photo-1001990-min-scaled.jpeg'                          => 'city.jpg',
		'pexels-photo-1001991-min-scaled.jpeg'                          => 'coffee.jpg',
		'misurina-sunset_181624-34793-min.jpg'                          => 'autumn.jpg',
		'old-rusty-fishing-boat-slope-along-shore-lake_181624-44902-min.jpg' => 'bicycle.jpg',
		'pexels-photo-1366931-min-scaled.jpeg'                          => 'colorful.jpg',
		'vestrahorn-mountains-stokksnes-iceland_335224-667-min.jpg'     => 'beach.jpg',
	);
}

/**
 * Swap old demo links for the bundled photos, at any depth.
 *
 * @param mixed $value Block attributes or one value of them.
 * @return mixed Same shape, with matching links replaced.
 */
function bigb_free_use_bundled_demo_images( $value ) {
	if ( is_array( $value ) ) {
		foreach ( $value as $key => $item ) {
			$value[ $key ] = bigb_free_use_bundled_demo_images( $item );
		}
		return $value;
	}
	$prefix = 'https://templates.bplugins.com/wp-content/uploads/2025/07/';
	if ( ! is_string( $value ) || 0 !== strpos( $value, $prefix ) ) {
		return $value;
	}
	$files = bigb_free_old_demo_files();
	$name  = substr( $value, strlen( $prefix ) );
	return isset( $files[ $name ] ) ? plugins_url( 'build/images/' . $files[ $name ], BIGB_DIR_PATH . 'index.php' ) : $value;
}
