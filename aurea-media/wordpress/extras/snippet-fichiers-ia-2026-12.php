<?php
/**
 * Fichiers pour les agents IA servis en fichiers statiques (PageSpeed Insights, catégorie « Agentic browsing »).
 * À coller dans Code Snippets (Extraits → Ajouter, « Exécuter partout »).
 *
 * 1. llms.txt : PageSpeed n'attend que 2 secondes. Généré par WordPress à chaque visite, il dépassait ce délai.
 *    L'extrait l'écrit en vrai fichier à la racine : le serveur le sert directement, sans démarrer WordPress.
 * 2. /.well-known/ard.json : manifeste Agentic Resource Discovery (successeur de ai-catalog.json) qui décrit llms.txt.
 * Les deux fichiers sont réécrits au plus une fois par jour, et à chaque publication ou mise à jour d'un contenu.
 */
function aurea_fichiers_ia_ecrire() {
	if ( ! function_exists( 'aurea_llms_txt' ) || ! get_option( 'blog_public' ) ) {
		return;
	}
	$llms = aurea_llms_txt();
	if ( strlen( $llms ) > 200 ) {
		file_put_contents( ABSPATH . 'llms.txt', $llms );
	}
	$ard = array(
		'entries' => array(
			array(
				'identifier'            => 'urn:air:aurea-media.fr:site:llms-txt',
				'displayName'           => 'Aurea Media : présentation de l’agence web pour les agents IA',
				'type'                  => 'text/markdown',
				'url'                   => home_url( '/llms.txt' ),
				'description'           => 'Agence web indépendante à Paris : création de sites vitrines et e-commerce sur mesure, identité visuelle, sites pour artisans, professions libérales et collectivités.',
				'representativeQueries' => array( 'agence web sur mesure à Paris', 'création de site vitrine pour artisan', 'création de site internet pour une collectivité' ),
				'updatedAt'             => gmdate( 'c' ),
			),
		),
	);
	if ( ! is_dir( ABSPATH . '.well-known' ) ) {
		wp_mkdir_p( ABSPATH . '.well-known' );
	}
	file_put_contents( ABSPATH . '.well-known/ard.json', wp_json_encode( $ard, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) );
	set_transient( 'aurea_fichiers_ia', 1, DAY_IN_SECONDS );
}
add_action( 'init', function () {
	if ( ! get_transient( 'aurea_fichiers_ia' ) ) {
		aurea_fichiers_ia_ecrire();
	}
}, 99 );
add_action( 'save_post', function ( $id ) {
	if ( ! wp_is_post_revision( $id ) ) {
		delete_transient( 'aurea_fichiers_ia' );
	}
} );
