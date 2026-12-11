<?php
/**
 * Snippet « Sitemap temporaire des redirections » (Code Snippets, exécuter partout).
 *
 * Sert https://aurea-media.fr/sitemap-redirections.xml : la liste des anciennes adresses redirigées
 * en 301 que Google montre encore. Il les recrawle, voit la redirection et transfère leurs signaux.
 * Plan SEO du 11 décembre 2026. À désactiver et à retirer de la Search Console fin février 2027.
 */
add_action( 'init', function () {
	$chemin = (string) wp_parse_url( (string) ( $_SERVER['REQUEST_URI'] ?? '' ), PHP_URL_PATH ); // phpcs:ignore
	if ( '/sitemap-redirections.xml' !== $chemin ) {
		return;
	}
	$anciennes = array(
		'/agence-web-collectivites-boulogne-billancourt/',
		'/branding-identite/',
		'/refonte-identite-visuelle-entreprise/',
		'/contact-agence/',
		'/creation-de-site-vitrine-paris/',
		'/creation-site-vitrine-tpe-paris/',
		'/creation-de-site-e-commerce-boulogne/',
		'/optimiser-fiche-google-my-business-coach/',
		'/agence-web-a-paris/',
		'/nos-services/',
		'/logo-et-charte-graphique/',
		'/ghostwriting-linkedin-paris/',
		'/nos-conseils-web/',
		'/creation-google-my-business/',
		'/creation-de-site-e-commerce-paris/',
		'/maquettes-de-presentation/',
		'/realisations-agence-web/',
		'/site-internet-boulogne-billancourt/',
		'/google-my-business-artisans-tpe/',
		'/anatomie-site-vitrine-qui-convertit/',
		'/optimiser-sa-fiche-google-my-business/',
		'/site-vitrine-kinesitherapeute/',
		'/site-vitrine-medecin/',
		'/creer-un-site-e-commerce-professionnel/',
		'/site-vitrine-architecte/',
		'/site-vitrine-photographe/',
		'/agence-seo-clamart/',
		'/creation-site-internet-clamart/',
		'/structure-homepage-site-web/',
		'/sites-vitrines-sur-mesure/',
		'/agence-web-site-vitrine/',
	);
	$date = '2026-12-11';
	status_header( 200 );
	header( 'Content-Type: application/xml; charset=UTF-8' );
	header( 'X-Robots-Tag: noindex' );
	echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
	echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
	foreach ( $anciennes as $a ) {
		echo '<url><loc>' . esc_url( home_url( $a ) ) . '</loc><lastmod>' . $date . '</lastmod></url>' . "\n";
	}
	echo '</urlset>';
	exit;
}, 0 );
