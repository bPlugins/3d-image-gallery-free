<?php
/**
 * Responsive image sources for gallery images (IG-006).
 *
 * The gallery is drawn in the browser from the block's attributes, so the
 * browser never sees WordPress's image APIs. This adds a `responsive` map to
 * the attributes handed to the front end:
 *
 *   responsive[ <image url> ] = [ 'srcset' => '<url> 300w, <url> 768w, ...' ]
 *
 * The scripts then add `srcset`/`sizes` to the <img>. It is computed here, on
 * render, so galleries saved long ago get it without being re-saved, and
 * nothing extra is stored in post content.
 *
 * Safety rules:
 *  - Only Media Library images of THIS site qualify (resolved with the stored
 *    attachment id when the editor recorded one, otherwise by URL).
 *  - Only when the stored URL is the attachment's full-size file. A cropped
 *    size (e.g. "thumbnail") has a different aspect ratio than the sizes
 *    WordPress lists, so adding a srcset to it could swap the crop.
 *  - External URLs and anything unrecognised are left exactly as they were.
 *  - Results are cached per attachment, never per URL; the cache is
 *    invalidated whenever an attachment is edited, deleted or re-generated.
 *  - At most BIGB_RESPONSIVE_MAX_IMAGES images per render are examined.
 *
 * @package image-gallery
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// IGB_RESPONSIVE_MAX_IMAGES is the old name, still read if a site defines it.
if ( ! defined( 'BIGB_RESPONSIVE_MAX_IMAGES' ) ) {
	define( 'BIGB_RESPONSIVE_MAX_IMAGES', defined( 'IGB_RESPONSIVE_MAX_IMAGES' ) ? (int) constant( 'IGB_RESPONSIVE_MAX_IMAGES' ) : 200 );
}


function bigb_free_responsive_cache_version() {
	$ver = bigb_free_get_option( 'responsive_ver', '' );
	return $ver ? $ver : '1';
}

function bigb_responsive_bump_cache() {
	update_option( 'bigb_responsive_ver', (string) time(), false );
}

add_action( 'edit_attachment', 'bigb_responsive_bump_cache' );
add_action( 'delete_attachment', 'bigb_responsive_bump_cache' );
add_filter(
	'wp_update_attachment_metadata',
	static function ( $data ) {
		bigb_responsive_bump_cache();
		return $data;
	}
);



/**
 * srcset for one image URL, or '' when the image is not eligible.
 *
 * @param string $url           Image URL as stored in the gallery.
 * @param int    $attachment_id Attachment id recorded by the editor, 0 if unknown.
 * @return string
 */
function bigb_free_responsive_source_for( $url, $attachment_id = 0 ) {
	if ( ! is_string( $url ) || ! preg_match( '#^https?://#i', $url ) || strlen( $url ) > 2048 ) {
		return '';
	}

	$id = absint( $attachment_id );
	if ( ! $id || 'attachment' !== get_post_type( $id ) || ! wp_attachment_is_image( $id ) ) {
		return '';
	}

	// Cached per attachment, never per URL, so a request cannot add rows.
	$key    = 'bigb_rs_' . $id . '_' . bigb_free_responsive_cache_version();
	$cached = get_transient( $key );
	if ( ! is_array( $cached ) ) {
		$set    = wp_get_attachment_image_srcset( $id, 'full' );
		$cached = array(
			'full'   => (string) wp_get_attachment_url( $id ),
			'srcset' => is_string( $set ) ? $set : '',
		);
		set_transient( $key, $cached, 12 * HOUR_IN_SECONDS );
	}

	// Only the full-size file qualifies; compare without query string or fragment.
	$strip = static function ( $u ) {
		return is_string( $u ) ? strtok( $u, '?#' ) : '';
	};
	return ( $cached['full'] && $strip( $cached['full'] ) === $strip( $url ) ) ? $cached['srcset'] : '';
}



/**
 * Fill in missing attachment ids with one query for the whole gallery. The answer is
 * kept per post, in one row, so a visitor does not cause the query again.
 *
 * @param array $candidates Image URL => attachment id, 0 if unknown.
 * @return array Same map with the ids found.
 */
function bigb_free_find_attachment_ids( $candidates ) {
	// Only a file in this site's uploads folder can be an attachment.
	$uploads = wp_get_upload_dir();
	$base    = preg_replace( '#^https?:#i', '', (string) $uploads['baseurl'] ) . '/';
	$files   = array();
	foreach ( $candidates as $url => $id ) {
		$path = preg_replace( '#^https?:#i', '', (string) $url );
		if ( ! $id && 0 === strpos( $path, $base ) ) {
			$files[ $url ] = substr( $path, strlen( $base ) );
		}
	}
	if ( ! $files ) {
		return $candidates;
	}

	$post      = get_post();
	$cache_key = $post ? 'bigb_ids_' . $post->ID : '';
	$version   = $post ? bigb_free_responsive_cache_version() . '|' . $post->post_modified_gmt : '';
	$cache     = $post ? get_transient( $cache_key ) : false;
	$list      = md5( implode( '|', $files ) );
	if ( ! is_array( $cache ) || ! isset( $cache['version'], $cache['found'] ) || $cache['version'] !== $version || count( $cache['found'] ) > 20 ) {
		$cache = array( 'version' => $version, 'found' => array() );
	}
	if ( isset( $cache['found'][ $list ] ) && is_array( $cache['found'][ $list ] ) ) {
		return array_merge( $candidates, $cache['found'][ $list ] );
	}

	$ids = get_posts(
		array(
			'post_type'   => 'attachment',
			'post_status' => 'any',
			'nopaging'    => true,
			'fields'      => 'ids',
			'meta_query'  => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- one query for the gallery in place of one per photo.
				array(
					'key'     => '_wp_attached_file',
					'value'   => array_values( array_unique( $files ) ),
					'compare' => 'IN',
				),
			),
		)
	);

	_prime_post_caches( $ids, false, true );
	$found = array();
	foreach ( $ids as $id ) {
		$found[ get_post_meta( $id, '_wp_attached_file', true ) ] = $id;
	}
	$result = array();
	foreach ( $files as $url => $file ) {
		$result[ $url ] = isset( $found[ $file ] ) ? $found[ $file ] : 0;
	}
	if ( $post ) {
		$cache['found'][ $list ] = $result;
		set_transient( $cache_key, $cache, 12 * HOUR_IN_SECONDS );
	}
	return array_merge( $candidates, $result );
}



/**
 * Add the `responsive` map to block attributes (render-time only).
 *
 * @param array $attributes Block attributes.
 * @return array
 */
function bigb_free_add_responsive_sources( $attributes ) {
	if ( ! is_array( $attributes ) ) {
		return $attributes;
	}

	$candidates = array(); // url => attachment id (0 if unknown).
	$style      = isset( $attributes['styleSl'] ) ? $attributes['styleSl'] : 'styleDefault';

	if ( 'styleDefault' === $style ) {
		$gallery = isset( $attributes['gallery'] ) && is_array( $attributes['gallery'] ) ? $attributes['gallery'] : array();
		foreach ( $gallery as $group ) {
			if ( ! is_array( $group ) || empty( $group['images'] ) || ! is_array( $group['images'] ) ) {
				continue;
			}
			$metas = isset( $group['imageMeta'] ) && is_array( $group['imageMeta'] ) ? $group['imageMeta'] : array();
			foreach ( $group['images'] as $i => $url ) {
				if ( is_string( $url ) && '' !== $url && ! isset( $candidates[ $url ] ) ) {
					$meta               = isset( $metas[ $i ] ) && is_array( $metas[ $i ] ) ? $metas[ $i ] : array();
					$candidates[ $url ] = isset( $meta['attachmentId'] ) ? absint( $meta['attachmentId'] ) : 0;
				}
			}
		}
	} else {
		$items = isset( $attributes['imagesData']['images'] ) && is_array( $attributes['imagesData']['images'] )
			? $attributes['imagesData']['images']
			: array();
		foreach ( $items as $item ) {
			if ( is_array( $item ) && ! empty( $item['url'] ) && is_string( $item['url'] ) && ! isset( $candidates[ $item['url'] ] ) ) {
				$candidates[ $item['url'] ] = isset( $item['attachmentId'] ) ? absint( $item['attachmentId'] ) : 0;
			}
		}
	}

	if ( empty( $candidates ) ) {
		return $attributes;
	}

	$candidates = bigb_free_find_attachment_ids( array_slice( $candidates, 0, BIGB_RESPONSIVE_MAX_IMAGES, true ) );

	// Load the photos and their cached sizes together, not one by one.
	$ids = array_filter( array_unique( array_values( $candidates ) ) );
	$ver = bigb_free_responsive_cache_version();
	_prime_post_caches( $ids, false, true );
	if ( ! wp_using_ext_object_cache() ) {
		$options = array();
		foreach ( $ids as $id ) {
			$options[] = '_transient_bigb_rs_' . $id . '_' . $ver;
			$options[] = '_transient_timeout_bigb_rs_' . $id . '_' . $ver;
		}
		wp_prime_option_caches( $options );
	}

	$map = array();
	foreach ( $candidates as $url => $id ) {
		$srcset = bigb_free_responsive_source_for( $url, $id );
		if ( '' !== $srcset ) {
			$meta        = wp_get_attachment_metadata( $id );
			$map[ $url ] = array(
				'srcset' => $srcset,
				'ratio'  => ! empty( $meta['width'] ) && ! empty( $meta['height'] ) ? round( $meta['width'] / $meta['height'], 3 ) : 0,
			);
		}
	}

	if ( ! empty( $map ) ) {
		$attributes['responsive'] = $map;
	}

	return $attributes;
}

