<?php
/**
 * Plugin Name: Crédit Aurea Media
 * Description: Ajoute discrètement « Site réalisé par Aurea Media » à la dernière ligne du pied de page, sans modifier le thème ni aucun texte du site. Désactiver l'extension retire la mention.
 * Version: 1.0.0
 * Author: Aurea Media
 * Author URI: https://aurea-media.fr/
 * License: GPL-2.0-or-later
 */

defined( 'ABSPATH' ) || exit;

/* La mention est insérée juste après « Gérer les cookies », dans la ligne du copyright. Si cette ligne change, rien n'est modifié. */
add_action( 'template_redirect', function () {
	if ( is_admin() || wp_doing_ajax() || is_feed() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
		return;
	}
	ob_start( function ( $html ) {
		$repere = 'Gérer les cookies</button></p>';
		$pos    = strpos( $html, $repere );
		if ( false === $pos || false !== strpos( $html, 'class="pied__credit"' ) ) {
			return $html;
		}
		$credit = '</button><span class="pied__credit"> · Site réalisé par <a href="https://aurea-media.fr/realisations/dual-tech/">Aurea Media</a></span></p>';
		return substr_replace( $html, 'Gérer les cookies' . $credit, $pos, strlen( $repere ) );
	} );
} );

/* Discret : même taille que la ligne, un peu plus pâle, sans soulignement (souligné au survol, comme les autres liens). */
add_action( 'wp_head', function () {
	echo '<style id="credit-aurea-media">.pied__credit{opacity:.6}.pied__credit a{color:inherit;text-decoration:none}.pied__credit a:hover{text-decoration:underline;text-underline-offset:3px}</style>' . "\n";
}, 99 );
