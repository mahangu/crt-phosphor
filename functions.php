<?php
/**
 * CRT Phosphor — functions.php
 *
 * Bulk of the theme lives in theme.json + block templates. This file:
 *  - Loads the theme stylesheet and the CRT JS (cursor, typewriter, noise).
 *  - Registers a pattern category.
 *  - Registers block styles used by patterns (ASCII divider variants).
 *  - Adds small helper shortcodes for the `ls -la` homepage pattern.
 *
 * @package CRT_Phosphor
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! defined( 'CRT_PHOSPHOR_VERSION' ) ) {
    define( 'CRT_PHOSPHOR_VERSION', '0.0.15' );
}

/* -------------------------------------------------------------------------
 * Theme setup
 * ------------------------------------------------------------------------- */

add_action( 'after_setup_theme', function () {
    add_theme_support( 'wp-block-styles' );
    add_theme_support( 'editor-styles' );
    add_theme_support( 'responsive-embeds' );
    add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script' ) );
    add_theme_support( 'post-thumbnails' );
    add_theme_support( 'title-tag' );
    add_theme_support( 'menus' );

    add_editor_style( 'style.css' );

    // Register a "primary" location so existing Classic Menus assigned to
    // this location are auto-imported by the wp:navigation block on first
    // render. Without this, the block renders as a placeholder.
    register_nav_menus( array(
        'primary' => __( 'Primary', 'crt-phosphor' ),
    ) );

    load_theme_textdomain( 'crt-phosphor', get_template_directory() . '/languages' );
} );

/* -------------------------------------------------------------------------
 * Navigation fallback
 *
 * When a wp:navigation block is empty AND no wp_navigation post exists yet,
 * WordPress will use this filter's return value as the fallback. We try, in
 * order:
 *   1. The Classic Menu assigned to the "primary" location
 *   2. The Classic Menu assigned to any location
 *   3. The site's page list
 * This makes the theme respect existing menus on activation without the
 * user touching the Site Editor.
 * ------------------------------------------------------------------------- */

add_filter( 'block_core_navigation_render_fallback', function ( $fallback ) {

    // 1. Try the assigned "primary" classic menu.
    $locations = get_nav_menu_locations();
    $menu_id   = 0;

    if ( ! empty( $locations['primary'] ) ) {
        $menu_id = (int) $locations['primary'];
    } elseif ( ! empty( $locations ) ) {
        $menu_id = (int) reset( $locations );
    }

    if ( $menu_id ) {
        $items = wp_get_nav_menu_items( $menu_id );
        if ( $items ) {
            $inner    = '';
            $site_host = wp_parse_url( home_url(), PHP_URL_HOST );
            foreach ( $items as $item ) {
                $args = array(
                    'label'          => $item->title,
                    'url'            => $item->url,
                    'kind'           => 'custom',
                    'isTopLevelLink' => true,
                );
                $item_host = wp_parse_url( $item->url, PHP_URL_HOST );
                if ( $item_host && $site_host && $item_host !== $site_host ) {
                    $args['opensInNewTab'] = true;
                    $args['rel']           = 'noopener noreferrer';
                }
                $inner .= sprintf(
                    '<!-- wp:navigation-link %1$s /-->',
                    wp_json_encode( $args )
                );
            }
            return $inner;
        }
    }

    // 2. Otherwise, fall through to core's default (page list).
    return $fallback;
}, 10, 1 );

/* Open external navigation links in a new tab, no matter how the nav is
 * rendered (navigation post, classic menu, or the WP_Block_List fallback).
 * This filter runs after inner blocks are built, so it covers all paths. */
add_filter( 'block_core_navigation_render_inner_blocks', function ( $inner_blocks ) {
    if ( ! $inner_blocks instanceof WP_Block_List ) {
        return $inner_blocks;
    }

    $site_host = wp_parse_url( home_url(), PHP_URL_HOST );

    $walk = function ( $list ) use ( &$walk, $site_host ) {
        foreach ( $list as $block ) {
            if ( ! $block instanceof WP_Block ) {
                continue;
            }
            if ( 'core/navigation-link' === $block->name ) {
                $url  = $block->parsed_block['attrs']['url'] ?? '';
                $host = $url ? wp_parse_url( $url, PHP_URL_HOST ) : null;
                if ( $host && $site_host && $host !== $site_host ) {
                    $block->parsed_block['attrs']['opensInNewTab'] = true;
                    $rel = trim( (string) ( $block->parsed_block['attrs']['rel'] ?? '' ) );
                    if ( false === strpos( $rel, 'noopener' ) ) {
                        $rel = trim( $rel . ' noopener noreferrer' );
                    }
                    $block->parsed_block['attrs']['rel'] = $rel;
                }
            }
            // Recurse into nested blocks (e.g. navigation-submenu > navigation-link).
            if ( ! empty( $block->parsed_block['innerBlocks'] ) ) {
                $walk( $block->inner_blocks );
            }
        }
    };

    $walk( $inner_blocks );

    return $inner_blocks;
}, 10, 1 );

/* -------------------------------------------------------------------------
 * Enqueue
 * ------------------------------------------------------------------------- */

add_action( 'wp_enqueue_scripts', function () {
    wp_enqueue_style(
        'crt-phosphor',
        get_stylesheet_uri(),
        array(),
        CRT_PHOSPHOR_VERSION
    );

    wp_enqueue_script(
        'crt-phosphor-effects',
        get_theme_file_uri( '/assets/js/crt.js' ),
        array(),
        CRT_PHOSPHOR_VERSION,
        true
    );
} );

/* -------------------------------------------------------------------------
 * Pattern category
 * ------------------------------------------------------------------------- */

add_action( 'init', function () {
    if ( function_exists( 'register_block_pattern_category' ) ) {
        register_block_pattern_category(
            'crt-phosphor',
            array( 'label' => __( 'CRT Phosphor', 'crt-phosphor' ) )
        );
    }
} );

/* -------------------------------------------------------------------------
 * Block styles — ASCII divider variants on core/separator
 * ------------------------------------------------------------------------- */

add_action( 'init', function () {
    if ( ! function_exists( 'register_block_style' ) ) {
        return;
    }
    register_block_style( 'core/separator', array(
        'name'  => 'ascii-dots',
        'label' => __( 'ASCII · · ·', 'crt-phosphor' ),
    ) );
    register_block_style( 'core/separator', array(
        'name'  => 'ascii-equals',
        'label' => __( 'ASCII = = =', 'crt-phosphor' ),
    ) );
    register_block_style( 'core/group', array(
        'name'  => 'crt-callout',
        'label' => __( 'Echo callout', 'crt-phosphor' ),
    ) );
    register_block_style( 'core/group', array(
        'name'  => 'crt-file-grid',
        'label' => __( 'File grid', 'crt-phosphor' ),
    ) );
} );

/* -------------------------------------------------------------------------
 * Body classes — enables CRT curvature + noise layer markup.
 * ------------------------------------------------------------------------- */

add_filter( 'body_class', function ( $classes ) {
    $classes[] = 'crt-curvature';
    return $classes;
} );

add_action( 'wp_body_open', function () {
    echo '<div class="crt-noise" aria-hidden="true"></div>';
} );

/* -------------------------------------------------------------------------
 * Shared helper for post count + latest publish date.
 * Memoized per request so [crt_ls_total], [crt_ls_last], and [crt_status]
 * do not run duplicate queries.
 * ------------------------------------------------------------------------- */

function crt_phosphor_get_site_stats() {
    static $stats = null;
    if ( null !== $stats ) {
        return $stats;
    }

    $counts = wp_count_posts( 'post' );
    $count  = isset( $counts->publish ) ? (int) $counts->publish : 0;

    $latest = get_posts( array(
        'post_type'      => 'post',
        'posts_per_page' => 1,
        'orderby'        => 'date',
        'order'          => 'DESC',
        'post_status'    => 'publish',
        'fields'         => 'ids',
        'no_found_rows'  => true,
    ) );

    $last = empty( $latest ) ? 'unknown' : get_the_date( 'M j', $latest[0] );

    $stats = array(
        'count' => $count,
        'last'  => $last,
    );
    return $stats;
}

/* -------------------------------------------------------------------------
 * Helper: fake `ls -la` permissions string.
 * Used by the ls-posts pattern via a tiny shortcode so each post row
 * looks like a real file listing.
 * ------------------------------------------------------------------------- */

add_shortcode( 'crt_ls_perms', function () {
    return '<span class="crt-ls__perms">-rw-r--r--</span>';
} );

add_shortcode( 'crt_ls_owner', function () {
    $owner = get_the_author_meta( 'user_nicename' );
    return '<span class="crt-ls__links">1</span> '
         . '<span class="crt-ls__owner">' . esc_html( $owner ?: 'root' ) . '</span>';
} );

/* Always-current year for the footer (avoids wp:post-date pulling the first
 * post's year on archive pages). Use [crt_year] in any block. */
add_shortcode( 'crt_year', function () {
    return esc_html( wp_date( 'Y' ) );
} );

/*
 * [crt_ls_total] — real total for the `ls -la posts/` header.
 * Counts published posts so the line means something real.
 */
add_shortcode( 'crt_ls_total', function () {
    $stats = crt_phosphor_get_site_stats();
    return esc_html( 'total ' . $stats['count'] );
} );

/*
 * [crt_ls_last] — most recently published post's date, so the
 * `ls -la posts/` header can say when the blog was last touched.
 */
add_shortcode( 'crt_ls_last', function () {
    $stats = crt_phosphor_get_site_stats();
    return esc_html( $stats['last'] );
} );

/*
 * [crt_status] — one-line live status for the footer:
 * "status: 7 posts · last updated Nov 22 · theme v0.0.15".
 */
add_shortcode( 'crt_status', function () {
    $stats = crt_phosphor_get_site_stats();
    $posts = sprintf(
        /* translators: %d: number of published posts. */
        _n( '%d post', '%d posts', $stats['count'], 'crt-phosphor' ),
        $stats['count']
    );
    return sprintf(
        'status: %s · last updated %s · theme v%s',
        esc_html( $posts ),
        esc_html( $stats['last'] ),
        esc_html( CRT_PHOSPHOR_VERSION )
    );
} );

/*
 * [crt_cat_md] — filename line for `~$ cat <Page>.md` prompt on pages.
 * Pages carry no file name in the block, so we derive it from the title.
 */
add_shortcode( 'crt_cat_md', function () {
    return esc_html( get_the_title() ) . '.md';
} );

/* Make sure shortcodes inside post_content / template parts are processed.
 * (Block templates run shortcodes by default, but be explicit.) */
add_filter( 'render_block', function ( $block_content, $block ) {
    if ( false !== strpos( $block_content, '[crt_year]' )
      || false !== strpos( $block_content, '[crt_ls_perms]' )
      || false !== strpos( $block_content, '[crt_ls_owner]' )
      || false !== strpos( $block_content, '[crt_ls_total]' )
      || false !== strpos( $block_content, '[crt_ls_last]' )
      || false !== strpos( $block_content, '[crt_cat_md]' )
      || false !== strpos( $block_content, '[crt_status]' ) ) {
        return do_shortcode( $block_content );
    }
    return $block_content;
}, 10, 2 );
