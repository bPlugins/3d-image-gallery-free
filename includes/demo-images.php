<?php
/**
 * Demo photos used by older saved galleries.
 *
 * Version 2.4.5 saved links to templates.bplugins.com, and one background from
 * Unsplash, when a demo gallery was inserted. The photos now ship with the plugin, so those links are swapped for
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
	if ( ! is_string( $value ) ) {
		return $value;
	}
	$prefix = 'https://templates.bplugins.com/wp-content/uploads/2025/07/';
	$file   = '';
	if ( 0 === strpos( $value, $prefix ) ) {
		$files = bigb_free_old_demo_files();
		$name  = substr( $value, strlen( $prefix ) );
		$file  = isset( $files[ $name ] ) ? $files[ $name ] : '';
	} elseif ( 0 === strpos( $value, 'https://plus.unsplash.com/premium_photo-1672116453118-5971acb7b93b?' ) ) {
		// Background of the old Polaroid sample.
		$file = 'beach.jpg';
	}
	return $file ? plugins_url( 'build/images/' . $file, BIGB_DIR_PATH . 'index.php' ) : $value;
}

/**
 * Leave out the samples of a gallery made with 2.4.6 or later: demo photos and
 * the untouched "Title 1" cards. Older galleries have no `hideSamples` and keep
 * everything they show.
 *
 * @param array $attributes Block attributes.
 * @return array Attributes without samples, empty when nothing else is left.
 */
function bigb_free_hide_samples( $attributes ) {
	if ( empty( $attributes['hideSamples'] ) ) {
		return $attributes;
	}
	unset( $attributes['hideSamples'] );

	$is_demo = static function ( $url ) {
		return is_string( $url ) && preg_match( '#/build/images/(?:' . str_replace( '.jpg', '', implode( '|', bigb_free_old_demo_files() ) ) . ')\.jpg$#', $url );
	};

	if ( isset( $attributes['imagesData']['images'] ) && is_array( $attributes['imagesData']['images'] ) ) {
		$before = $attributes['imagesData']['images'];
		$items  = array_values( array_filter( $before, static function ( $item ) use ( $is_demo ) {
			return ! $is_demo( $item['url'] ?? '' );
		} ) );

		$attributes['imagesData']['images'] = $items;
		return $before && ! $items ? array() : $attributes;
	}

	if ( ! isset( $attributes['gallery'] ) || ! is_array( $attributes['gallery'] ) ) {
		return $attributes;
	}

	$groups = array();
	foreach ( $attributes['gallery'] as $group ) {
		$images = isset( $group['images'] ) ? $group['images'] : array();
		$own    = array_filter( $images, static function ( $url ) use ( $is_demo ) {
			return '' !== $url && ! $is_demo( $url );
		} );
		$demos  = array_filter( $images, $is_demo );

		if ( $demos ) {
			// Photo details sit at the same position as their photo.
			$metas              = isset( $group['imageMeta'] ) && is_array( $group['imageMeta'] ) ? $group['imageMeta'] : array();
			$group['images']    = array_values( $own );
			$group['imageMeta'] = array_map( static function ( $index ) use ( $metas ) {
				return isset( $metas[ $index ] ) ? $metas[ $index ] : (object) array();
			}, array_keys( $own ) );
		}

		$untouched = preg_match( '/^(Title \d+)?$/', $group['title'] ?? '' ) && preg_match( '/^(Subtitle \d+)?$/', $group['subtitle'] ?? '' );
		if ( $own || ( ! $demos && ! $untouched ) ) {
			$groups[] = $group;
		}
	}

	$had_groups            = (bool) $attributes['gallery'];
	$attributes['gallery'] = $groups;
	return $had_groups && ! $groups ? array() : $attributes;
}
