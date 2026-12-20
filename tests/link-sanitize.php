<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
// Run on a WordPress site: studio wp eval-file tests/link-sanitize.php
// Fails (exit 1) if an unsafe gallery link survives bigb_free_sanitize_link_attributes().
require_once dirname( __DIR__ ) . '/includes/attribute-migration.php';

$bad = array(
	'javascript:alert(1)',
	'JaVaScRiPt:alert(1)',
	' javascript:alert(1)',
	"java\tscript:alert(1)",
	'data:text/html,<script>alert(1)</script>',
	'vbscript:msgbox(1)',
	'file:///etc/passwd',
);

$attrs = array(
	'gallery'    => array(),
	'imagesData' => array( 'images' => array() ),
);
foreach ( $bad as $i => $url ) {
	$attrs['gallery'][]                  = array( 'title' => 't' . $i, 'link' => $url, 'images' => array() );
	$attrs['imagesData']['images'][]     = array( 'url' => 'https://x.test/a.jpg', 'link' => $url );
}
$attrs['gallery'][]                  = array( 'link' => 'https://example.com/ok' );
$attrs['imagesData']['images'][]     = array( 'link' => 'http://example.com/ok' );

$out    = bigb_free_sanitize_link_attributes( $attrs );
$failed = 0;
$check  = function ( $label, $ok ) use ( &$failed ) {
	echo esc_html( ( $ok ? 'PASS ' : 'FAIL ' ) . $label ) . "\n";
	if ( ! $ok ) {
		++$failed;
	}
};

$n = count( $bad );
for ( $i = 0; $i < $n; $i++ ) {
	$check( 'gallery[' . $i . '] removed: ' . json_encode( $bad[ $i ] ), '' === $out['gallery'][ $i ]['link'] );
	$check( 'imagesData[' . $i . '] removed', '' === $out['imagesData']['images'][ $i ]['link'] );
}
$check( 'https link kept', 'https://example.com/ok' === $out['gallery'][ $n ]['link'] );
$check( 'http link kept', 'http://example.com/ok' === $out['imagesData']['images'][ $n ]['link'] );

echo $failed ? "FAILED: " . (int) $failed . "\n" : "ALL PASSED\n";
exit( $failed ? 1 : 0 );
