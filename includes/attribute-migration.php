<?php
/**
 * Attribute Migration Utilities
 * Centralized functions for migrating block attributes
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

/**
 * Recursively drops any non-http(s) "link" value from block attributes
 * before they are JSON-encoded into data-attributes.
 *
 * Gallery/album items carry a free-form "link" field (set via the block's
 * own link control, but also reachable unfiltered through the block's
 * Code Editor), which the front end and editor both assign straight to
 * window.location.href. wp_kses leaves a javascript: URI alone because
 * it isn't markup, so without this it reaches the browser intact. This
 * walks the whole attributes tree rather than special-casing one known
 * path (e.g. gallery[].link), so every layout's "link" field is covered,
 * including nested ones like imagesData.images[].link.
 *
 * @param mixed $value Attributes array, or a nested value while recursing.
 * @return mixed Same shape, with unsafe "link" values removed.
 */
function bigb_free_sanitize_link_attributes($value) {
    if (!is_array($value)) {
        return $value;
    }

    foreach ($value as $key => $item) {
        if ('link' === $key && is_string($item) && '' !== $item) {
            $safe = esc_url_raw($item, ['http', 'https']);
            $value[$key] = $safe !== '' ? $safe : '';
        } elseif (is_array($item)) {
            $value[$key] = bigb_free_sanitize_link_attributes($item);
        }
    }

    return $value;
}


/**
 * Get default card attributes for styleOne
 * 
 * @return array Default card attributes
 */
function bigb_free_get_default_card_attributes() {
    return [
        'width' => [
            'desktop' => '18rem',
            'tablet' => '18rem',
            'mobile' => '18rem',
        ],
        'height' => [
            'desktop' => '250px',
            'tablet' => '250px',
            'mobile' => '250px',
        ],
        'gap' => [
            'desktop' => '2rem',
            'tablet' => '2rem',
            'mobile' => '2rem',
        ],
    ];
}


/**
 * Migrate attributes for styleOne blocks
 * Adds missing card attributes with defaults
 * 
 * @param array $attributes Block attributes
 * @return array Migrated attributes
 */
function bigb_free_migrate_style_one_attributes($attributes) {
    // Only migrate styleOne blocks
    if (!isset($attributes['styleSl']) || $attributes['styleSl'] !== 'styleOne') {
        return $attributes;
    }

    // Missing or broken values start empty. Writing into a text or number stops the page.
    if (!isset($attributes['styles']) || !is_array($attributes['styles'])) {
        $attributes['styles'] = [];
    }

    if (!isset($attributes['styles']['card']) || !is_array($attributes['styles']['card'])) {
        $attributes['styles']['card'] = [];
    }

    // Get default card attributes
    $defaults = bigb_free_get_default_card_attributes();

    // Migrate each card attribute
    foreach ($defaults as $key => $value) {
        if (!isset($attributes['styles']['card'][$key])) {
            $attributes['styles']['card'][$key] = $value;
        }
    }

    return $attributes;
}


/**
 * Drop items and texts of a wrong type, such as a list in place of a title.
 * The gallery script cannot draw them, and one would leave the whole gallery empty.
 *
 * @param array $attributes Block attributes.
 * @return array
 */
function bigb_free_clean_items($attributes) {
    $clean = static function ($items) {
        $items = array_values(array_filter(is_array($items) ? $items : [], 'is_array'));
        foreach ($items as &$item) {
            foreach (['title', 'subtitle', 'description', 'alt', 'date', 'url', 'link'] as $key) {
                if (isset($item[$key]) && !is_scalar($item[$key])) {
                    $item[$key] = '';
                }
            }
        }
        unset($item);
        return $items;
    };

    if (isset($attributes['gallery'])) {
        $attributes['gallery'] = $clean($attributes['gallery']);
        foreach ($attributes['gallery'] as &$group) {
            if (isset($group['images']) && !is_array($group['images'])) {
                $group['images'] = [];
            }
        }
        unset($group);
    }
    if (isset($attributes['imagesData']['images'])) {
        $attributes['imagesData']['images'] = $clean($attributes['imagesData']['images']);
    }

    foreach ([['watermark', 'text'], ['watermark', 'image'], ['filter', 'allText']] as list($key, $text)) {
        if (isset($attributes[$key][$text]) && is_array($attributes[$key]) && !is_scalar($attributes[$key][$text])) {
            $attributes[$key][$text] = '';
        }
    }
    foreach (['titleTypo', 'subtitleTypo', 'filterBtnTypo', 'styles'] as $key) {
        if (isset($attributes[$key])) {
            $attributes[$key] = bigb_free_clean_fonts($attributes[$key]);
        }
    }

    return $attributes;
}


/**
 * The gallery script reads the font family and variant as text. A number becomes text and
 * anything else is dropped. The variant 400 is the script's own default and stays a number.
 *
 * @param mixed $value Typography settings, at any depth.
 * @return mixed
 */
function bigb_free_clean_fonts($value) {
    if (!is_array($value)) {
        return $value;
    }
    foreach ($value as $key => $item) {
        if ('fontFamily' === $key || ('fontVariant' === $key && 400 !== $item)) {
            if (is_int($item) || is_float($item)) {
                $value[$key] = (string) $item;
            } elseif (!is_string($item)) {
                unset($value[$key]);
            }
        } else {
            $value[$key] = bigb_free_clean_fonts($item);
        }
    }
    return $value;
}


/**
 * Extract a flat, crawlable list of images from block attributes.
 *
 * The gallery is rendered client-side (React), so the server HTML contains
 * no <img> tags by default. This collects every image across the supported
 * styles so render.php can emit a crawlable <noscript> fallback and
 * schema.org structured data for SEO / Google Images.
 *
 * @param array $attributes Block attributes.
 * @return array List of ['url' => string, 'title' => string, 'caption' => string].
 */
function bigb_free_get_seo_images($attributes) {
    $images = array();

    if (!is_array($attributes)) {
        return $images;
    }

    $style = isset($attributes['styleSl']) ? $attributes['styleSl'] : 'styleDefault';

    if ('styleOne' === $style) {
        // Polaroid style: attributes.imagesData.images[] = { url, title, description }.
        $items = isset($attributes['imagesData']['images']) && is_array($attributes['imagesData']['images'])
            ? $attributes['imagesData']['images']
            : array();

        foreach ($items as $item) {
            if (empty($item['url']) || !is_string($item['url']) || 0 === strpos($item['url'], 'data:')) {
                continue;
            }
            $title   = isset($item['title']) && is_scalar($item['title']) ? (string) $item['title'] : '';
            $caption = isset($item['description']) && is_scalar($item['description']) && '' !== $item['description']
                ? (string) $item['description']
                : $title;
            $images[] = array(
                'url'        => $item['url'],
                'title'      => $title,
                'caption'    => $caption,
                'alt'        => isset($item['alt']) && is_string($item['alt']) ? $item['alt'] : '',
                'decorative' => !empty($item['decorative']),
            );
        }

        return $images;
    }

    // Default style: attributes.gallery[] = { title, subtitle, images: [ url, ... ] }.
    $gallery = isset($attributes['gallery']) && is_array($attributes['gallery'])
        ? $attributes['gallery']
        : array();

    foreach ($gallery as $card) {
        $title    = isset($card['title']) && is_scalar($card['title']) ? (string) $card['title'] : '';
        $subtitle = isset($card['subtitle']) && is_scalar($card['subtitle']) ? (string) $card['subtitle'] : '';
        $caption  = trim($title . ('' !== $subtitle ? ' - ' . $subtitle : ''));
        $urls     = isset($card['images']) && is_array($card['images']) ? $card['images'] : array();

        $metas = isset($card['imageMeta']) && is_array($card['imageMeta']) ? $card['imageMeta'] : array();

        foreach ($urls as $idx => $url) {
            // Inline placeholder photos are not crawlable image URLs.
            if (!is_string($url) || '' === $url || 0 === strpos($url, 'data:')) {
                continue;
            }
            $meta     = isset($metas[$idx]) && is_array($metas[$idx]) ? $metas[$idx] : array();
            $images[] = array(
                'url'        => $url,
                'title'      => '' !== $title ? $title : $caption,
                'caption'    => $caption,
                'alt'        => isset($meta['alt']) && is_string($meta['alt']) ? $meta['alt'] : '',
                'decorative' => !empty($meta['decorative']),
            );
        }
    }

    return $images;
}


/**
 * Turn stored entities such as "&amp;" back into characters, at any depth.
 *
 * WordPress stores "&" as "&amp;" when the author has no unfiltered_html right. The
 * browser used to undo that while it read data-attributes; the JSON is now encoded
 * so it cannot, and the text would show "&amp;".
 *
 * @param mixed $value Block attributes or one value of them.
 * @return mixed Same shape, with entities decoded once.
 */
function bigb_free_decode_entities($value) {
    if (is_array($value)) {
        return array_map('bigb_free_decode_entities', $value);
    }
    return is_string($value) && false !== strpos($value, '&')
        ? html_entity_decode($value, ENT_QUOTES | ENT_HTML5, 'UTF-8')
        : $value;
}


/**
 * Echo a crawlable <noscript> image fallback + schema.org ImageGallery
 * JSON-LD for the given block attributes. Outputs nothing when there are
 * no images (e.g. a freshly inserted, empty block).
 *
 * @param array $attributes Block attributes.
 * @return void
 */
function bigb_free_render_seo_fallback($attributes) {
    $images = bigb_free_get_seo_images($attributes);

    if (empty($images)) {
        return;
    }

    // WordPress runs shortcodes over this output too, so brackets in a title are encoded.
    $brackets = array('[' => '&#91;', ']' => '&#93;');

    // Visible-to-crawlers fallback for non-JS agents (social scrapers, Bing, etc.).
    echo '<noscript>';
    foreach ($images as $image) {
        // Decorative => empty alt; a written alt wins; else the title (previous behaviour).
        if (!empty($image['decorative'])) {
            $alt = '';
        } elseif ('' !== trim((string) $image['alt'])) {
            $alt = $image['alt'];
        } else {
            $alt = '' !== $image['title'] ? $image['title'] : $image['caption'];
        }
        printf(
            '<figure class="bigb-seo-image"><img src="%s" alt="%s" loading="lazy" style="max-width:100%%;height:auto" />%s</figure>',
            esc_url($image['url']),
            strtr(esc_attr($alt), $brackets), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by esc_attr(), then brackets become entities.
            '' !== $image['caption']
                ? '<figcaption>' . strtr(esc_html($image['caption']), $brackets) . '</figcaption>' // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by esc_html(), then brackets become entities.
                : ''
        );
    }
    echo '</noscript>';

    // Structured data so search engines understand the gallery images.
    $objects = array();
    foreach ($images as $image) {
        $obj = array(
            '@type'      => 'ImageObject',
            'contentUrl' => $image['url'],
        );
        if ('' !== $image['title']) {
            $obj['name'] = $image['title'];
        }
        if ('' !== $image['caption']) {
            $obj['caption'] = $image['caption'];
        }
        // The object has no arrays, so every bracket in its JSON is inside a text.
        $objects[] = strtr((string) wp_json_encode($obj, JSON_HEX_TAG | JSON_HEX_AMP), array('[' => '\u005B', ']' => '\u005D'));
    }

    echo '<script type="application/ld+json">{"@context":"https:\/\/schema.org","@type":"ImageGallery","image":['
        . implode(',', array_filter($objects)) // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON from wp_json_encode() with < > & as \u codes.
        . ']}</script>';
}

