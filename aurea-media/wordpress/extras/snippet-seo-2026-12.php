<?php
/**
 * Correctifs SEO du 1er décembre 2026, en attendant le thème Aurea 3.2.3.
 * À coller dans Code Snippets (Extraits → Ajouter, « Exécuter partout »).
 * Se désactive tout seul quand le thème 3.2.3 (qui contient les mêmes correctifs) est installé.
 */
add_action( 'after_setup_theme', function () {
	if ( function_exists( 'aurea_h1_real_sous' ) ) {
		return; // Thème 3.2.3 ou plus récent : rien à faire.
	}

	// 1. Plan du site Rank Math vidé à chaque publication (il restait figé au 25 novembre).
	$vider = function () {
		if ( is_callable( array( '\RankMath\Sitemap\Cache', 'invalidate_storage' ) ) ) {
			\RankMath\Sitemap\Cache::invalidate_storage();
		}
	};
	add_action( 'transition_post_status', function ( $nouveau, $ancien, $post ) use ( $vider ) {
		if ( ( 'publish' === $nouveau || 'publish' === $ancien ) && ! wp_is_post_revision( $post ) ) {
			$vider();
		}
	}, 20, 3 );
	add_action( 'init', function () use ( $vider ) {
		if ( ! get_option( 'aurea_snippet_seo_1201' ) ) {
			update_option( 'aurea_snippet_seo_1201', 1 );
			$vider();
		}
	}, 100 );

	// 2. Réglages Rank Math des études de cas modifiables par l'intégration Claude.
	add_action( 'init', function () {
		if ( post_type_exists( 'aurea_realisation' ) ) {
			add_post_type_support( 'aurea_realisation', 'custom-fields' );
		}
	}, 20 );

	// 3. H1 des études de cas : le type de site sous le nom du client (tiré du titre SEO).
	add_filter( 'the_title', function ( $titre, $id = 0 ) {
		static $fait = false;
		if ( $fait || is_admin() || ! is_singular( 'aurea_realisation' ) || (int) $id !== get_queried_object_id() ) {
			return $titre;
		}
		$pile = wp_list_pluck( debug_backtrace( DEBUG_BACKTRACE_IGNORE_ARGS, 6 ), 'function' );
		if ( ! in_array( 'the_title', $pile, true ) ) {
			return $titre; // Fil d'Ariane, balises : titre inchangé.
		}
		$fait  = true; // Seul le premier the_title() de la page, le H1, est complété.
		$seo   = trim( (string) get_post_meta( $id, 'rank_math_title', true ) );
		$parts = $seo && false === strpos( $seo, '%' ) ? preg_split( '/[\s\x{00A0}\x{202F}]+:\s+/u', $seo, 2 ) : array();
		if ( 2 !== count( $parts ) || '' === trim( $parts[0] ) ) {
			return $titre;
		}
		return $titre . '<span class="h1-sous">' . esc_html( trim( $parts[0] ) ) . '</span>';
	}, 10, 2 );
	add_action( 'wp_head', function () {
		if ( is_singular( 'aurea_realisation' ) ) {
			echo '<style>.h1-sous{display:block;font-size:.42em;line-height:1.25;margin-top:.45em;color:var(--mute,#AEAEA8);font-weight:500;letter-spacing:0}</style>';
		}
	} );
} );
