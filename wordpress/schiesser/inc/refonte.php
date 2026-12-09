<?php
/**
 * Design 1.0 (validé par la cliente en décembre 2026).
 *
 * - Feuille assets/css/refonte.css chargée après schiesser.css, sur le site ET dans l'éditeur
 *   (même rendu des deux côtés, l'édition « Modifier cette section » reste identique).
 * - En-tête posé sur la grande photo, menu plein écran (header.php), pied de page (footer.php).
 * - Script assets/js/refonte.js : en-tête, menu, ouverture douce des questions.
 * - Nouveaux blocs de l'accueil : inc/refonte-blocs.php.
 */

defined( 'ABSPATH' ) || exit;

require SCHIESSER_DIR . '/inc/refonte-blocs.php';

/* Garamond et Baskerville sont affichées à leur taille naturelle (les tailles du design 1.0 en tiennent compte). */
add_filter( 'schiesser_ajuster_tailles_polices', '__return_false' );

/* Styles : schiesser.css (base) puis refonte.css, sous le nom « schiesser-site » utilisé par tous les blocs. */
function schiesser_rf_styles() {
	$styles = wp_styles();
	if ( empty( $styles->registered['schiesser-site'] ) || ! empty( $styles->registered['schiesser-base'] ) ) {
		return;
	}
	// La feuille d'origine devient « schiesser-base » ; « schiesser-site » charge refonte.css après elle,
	// en gardant les styles ajoutés en ligne (charte graphique, CSS personnalisé).
	wp_register_style( 'schiesser-base', SCHIESSER_URI . '/assets/css/schiesser.css', array( 'schiesser-polices' ), SCHIESSER_VERSION );
	$site       = $styles->registered['schiesser-site'];
	$site->src  = SCHIESSER_URI . '/assets/css/refonte.css';
	$site->deps = array( 'schiesser-base' );
}
add_action( 'init', 'schiesser_rf_styles', 20 );
add_action( 'wp_enqueue_scripts', 'schiesser_rf_styles', 1 );
add_action( 'enqueue_block_assets', 'schiesser_rf_styles', 1 );

add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_script( 'schiesser-refonte', SCHIESSER_URI . '/assets/js/refonte.js', array( 'schiesser-site' ), SCHIESSER_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );
}, 20 );

/** La page commence-t-elle par une grande photo (bloc Hero) ? L'en-tête se pose alors dessus. */
function schiesser_debut_photo() {
	static $r = null;
	if ( null !== $r ) {
		return $r;
	}
	$r = false;
	if ( ! is_singular() ) {
		return $r;
	}
	$n = 0;
	foreach ( parse_blocks( (string) get_post_field( 'post_content', get_queried_object_id() ) ) as $b ) {
		if ( empty( $b['blockName'] ) || ( function_exists( 'schiesser_bloc_visible' ) && ! schiesser_bloc_visible( (array) $b['attrs'] ) ) ) {
			continue;
		}
		if ( 'schiesser/hero' === $b['blockName'] ) {
			$r = true;
			break;
		}
		if ( ++$n >= 2 ) {
			break;
		}
	}
	return $r;
}

add_filter( 'body_class', function ( $classes ) {
	$classes[] = 'refonte';
	$classes[] = schiesser_debut_photo() ? 'a-photo' : 'sans-photo';
	return $classes;
} );

/** Liens du menu plein écran : menu principal puis menu du pied de page, sans doublon. */
function schiesser_liens_menu_complet() {
	$liens = array();
	$vus   = array();
	foreach ( array( 'principal', 'pied' ) as $position ) {
		foreach ( schiesser_liens_menu( $position ) as $l ) {
			$cle = untrailingslashit( strtok( (string) $l['url'], '#' ) ) . '#' . (string) wp_parse_url( $l['url'], PHP_URL_FRAGMENT );
			if ( isset( $vus[ $cle ] ) || untrailingslashit( $l['url'] ) === untrailingslashit( schiesser_url_accueil() ) ) {
				continue;
			}
			$vus[ $cle ] = true;
			$liens[]     = $l;
		}
	}
	return $liens;
}

/** Photo du menu plein écran : celle de la grande photo de l'accueil (dans la langue affichée). */
function schiesser_photo_menu() {
	$id = (int) get_option( 'page_on_front' );
	if ( $id && function_exists( 'schiesser_post_traduit' ) ) {
		$id = (int) schiesser_post_traduit( $id );
	}
	$photo = 0;
	foreach ( parse_blocks( (string) get_post_field( 'post_content', $id ) ) as $b ) {
		if ( 'schiesser/hero' === $b['blockName'] && ! empty( $b['attrs']['imageId'] ) ) {
			$photo = (int) $b['attrs']['imageId'];
			break;
		}
	}
	$photo = (int) apply_filters( 'schiesser_photo_menu', $photo );
	return $photo && wp_attachment_is_image( $photo ) ? wp_get_attachment_image( $photo, 'large', false, array( 'alt' => '', 'loading' => 'lazy', 'sizes' => '45vw' ) ) : '';
}

/*
 * Pages renommées : l'ancienne adresse renvoie vers la nouvelle (redirection 301, le référencement suit).
 * Ne joue que si l'ancienne adresse ne mène plus à rien (page introuvable).
 * Filtre « schiesser_adresses_renommees » : ancien chemin => nouveau chemin de page.
 */
add_action( 'template_redirect', function () {
	if ( ! is_404() ) {
		return;
	}
	$chemin = trim( (string) wp_parse_url( (string) ( $_SERVER['REQUEST_URI'] ?? '' ), PHP_URL_PATH ), '/' ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
	$table  = apply_filters( 'schiesser_adresses_renommees', array( 'firmengeschenke' => 'bestellungen' ) );
	if ( empty( $table[ $chemin ] ) ) {
		return;
	}
	$page = get_page_by_path( $table[ $chemin ] );
	if ( $page && 'publish' === $page->post_status ) {
		wp_safe_redirect( get_permalink( $page ), 301 );
		exit;
	}
} );
