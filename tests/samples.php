<?php
// Run: php tests/samples.php
define( 'ABSPATH', __DIR__ );
require __DIR__ . '/../includes/demo-images.php';
require __DIR__ . '/../includes/attribute-migration.php';

$demo  = 'https://x.test/wp-content/plugins/3d-image-gallery/build/images/city.jpg';
$own   = 'https://x.test/wp-content/uploads/a.jpg';
$shell = array( 'title' => 'Title 1', 'subtitle' => 'Subtitle 1', 'images' => array() );
$fails = 0;
$check = static function ( $name, $got, $want ) use ( &$fails ) {
	$ok     = wp_json( $got ) === wp_json( $want );
	$fails += $ok ? 0 : 1;
	echo ( $ok ? 'ok   ' : 'FAIL ' ) . $name . ( $ok ? '' : ' got ' . wp_json( $got ) ) . "\n";
};
function wp_json( $value ) {
	return json_encode( $value, JSON_UNESCAPED_SLASHES );
}

$old = array( 'gallery' => array( $shell ) );
$check( 'old untouched block stays', bigb_free_hide_samples( $old ), $old );
$old = array( 'imagesData' => array( 'images' => array( array( 'url' => $demo ) ) ) );
$check( 'old demo photos stay', bigb_free_hide_samples( $old ), $old );
$check( 'new untouched block is empty', bigb_free_hide_samples( array( 'hideSamples' => true, 'gallery' => array( $shell, $shell ) ) ), array() );
$check( 'new Polaroid samples are empty', bigb_free_hide_samples( array( 'hideSamples' => true, 'imagesData' => array( 'images' => array( array( 'url' => $demo ) ) ) ) ), array() );
$check( 'own Polaroid photo stays', bigb_free_hide_samples( array( 'hideSamples' => true, 'imagesData' => array( 'images' => array( array( 'url' => $demo ), array( 'url' => $own ) ) ) ) ), array( 'imagesData' => array( 'images' => array( array( 'url' => $own ) ) ) ) );
$text = array( 'title' => 'Mine', 'subtitle' => '', 'images' => array() );
$check( 'card with own text stays', bigb_free_hide_samples( array( 'hideSamples' => true, 'gallery' => array( $shell, $text ) ) ), array( 'gallery' => array( $text ) ) );
$check(
	'own photo keeps its details',
	bigb_free_hide_samples( array( 'hideSamples' => true, 'gallery' => array( array( 'title' => 'A', 'images' => array( $demo, $own ), 'imageMeta' => array( array( 'alt' => 'd' ), array( 'alt' => 'o' ) ) ) ) ) ),
	array( 'gallery' => array( array( 'title' => 'A', 'images' => array( $own ), 'imageMeta' => array( array( 'alt' => 'o' ) ) ) ) )
);
$check( 'emptied gallery is left alone', bigb_free_hide_samples( array( 'hideSamples' => true, 'gallery' => array() ) ), array( 'gallery' => array() ) );
$check(
	'wrong types are dropped',
	bigb_free_clean_items( array( 'gallery' => array( 'text', array( 'title' => array( 'a' ), 'subtitle' => 5, 'images' => 'x' ) ) ) ),
	array( 'gallery' => array( array( 'title' => '', 'subtitle' => 5, 'images' => array() ) ) )
);

exit( $fails ? 1 : 0 );
