<?php
/**
 * Snippet « Redirections complémentaires » (Code Snippets, exécuter partout).
 *
 * Redirections 301 d'anciennes adresses que l'API ne permet pas de créer dans Rank Math.
 * Passe avant Rank Math (hook init, priorité 0) : une redirection Rank Math existante sur la même
 * adresse est donc remplacée par celle ci. Pour en ajouter une, compléter le tableau.
 * Les mêmes redirections sont dans le thème (inc/redirections.php) pour une future réinstallation.
 */
add_action( 'init', function () {
	$chemin = trim( (string) wp_parse_url( (string) ( $_SERVER['REQUEST_URI'] ?? '' ), PHP_URL_PATH ), '/' ); // phpcs:ignore
	$plan   = array(
		// Ancienne politique de confidentialité, encore recherchée sur le nom (188 impressions, 6 clics)
		'politique-de-confidentialite'   => '/politique-confidentialite/',
		// Ancien comparatif : vers l'article qui répond à la même question
		'site-vitrine-ou-site-ecommerce' => '/site-vitrine-ou-site-e-commerce/',
	);
	if ( isset( $plan[ $chemin ] ) ) {
		wp_safe_redirect( home_url( $plan[ $chemin ] ), 301, 'Aurea' );
		exit;
	}
}, 0 );
