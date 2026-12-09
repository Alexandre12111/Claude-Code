<?php
/**
 * En-tête (design 1.0) : bouton « Menü » à gauche, logo au centre, langues à droite.
 * Sur une page qui commence par une grande photo, l'en-tête est posé sur la photo
 * puis devient ivoire au défilement. Le menu s'ouvre en plein écran.
 */
defined( 'ABSPATH' ) || exit;

$langues = array();
if ( function_exists( 'pll_the_languages' ) ) {
	$langues = pll_the_languages( array( 'raw' => 1, 'hide_if_empty' => 0 ) );
	$langues = is_array( $langues ) && count( $langues ) > 1 ? $langues : array();
	$ordre   = array_flip( array( 'de', 'en', 'fr' ) ); // les autres langues éventuelles à la suite
	uasort( $langues, function ( $x, $y ) use ( $ordre ) {
		return ( $ordre[ $x['slug'] ] ?? 9 ) <=> ( $ordre[ $y['slug'] ] ?? 9 );
	} );
}
$html_langues = '';
foreach ( $langues as $l ) {
	$html_langues .= '<a href="' . esc_url( $l['url'] ) . '" lang="' . esc_attr( $l['locale'] ? str_replace( '_', '-', $l['locale'] ) : $l['slug'] ) . '" hreflang="' . esc_attr( $l['slug'] ) . '"' . ( $l['current_lang'] ? ' class="on" aria-current="true"' : '' ) . '>' . esc_html( strtoupper( $l['slug'] ) ) . '</a>';
}
$accueil = schiesser_url_accueil();
$nom     = get_bloginfo( 'name' );
$tel     = schiesser_reglage( 'telephone' );
?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link" href="#contenu"><?php echo esc_html( schiesser_t( 'Zum Inhalt springen' ) ); ?></a>
<?php do_action( 'schiesser_avant_entete' ); // bandeau d'annonce (inc/annonces.php) ?>

<div class="pg on" id="page-<?php echo esc_attr( schiesser_cle_page() ); ?>">

<header class="site-header tete">
	<button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-plein" aria-label="<?php echo esc_attr( schiesser_t( 'Menü öffnen' ) ); ?>">
		<span class="menu-ico" aria-hidden="true"><i></i><i></i><i></i></span><span class="menu-lib"><?php echo esc_html( schiesser_t( 'Menü' ) ); ?></span>
	</button>
	<a href="<?php echo esc_url( $accueil ); ?>" class="brand tete-logo" aria-label="<?php echo esc_attr( $nom . ', ' . schiesser_t( 'Startseite' ) ); ?>">
		<?php schiesser_logo(); ?>
	</a>
	<div class="hact">
		<?php if ( $html_langues ) : ?>
			<nav class="lang" aria-label="<?php echo esc_attr( schiesser_t( 'Sprache' ) ); ?>"><?php echo $html_langues; // phpcs:ignore WordPress.Security.EscapeOutput ?></nav>
		<?php endif; ?>
		<?php if ( function_exists( 'schiesser_lien_panier' ) ) { schiesser_lien_panier(); } ?>
	</div>
</header>

<div class="menu-plein" id="menu-plein" role="dialog" aria-modal="true" aria-label="<?php echo esc_attr( schiesser_t( 'Menü' ) ); ?>">
	<button class="menu-fermer" type="button" aria-label="<?php echo esc_attr( schiesser_t( 'Menü schliessen' ) ); ?>"><span class="menu-croix" aria-hidden="true"></span><span><?php echo esc_html( schiesser_t( 'Schliessen' ) ); ?></span></button>
	<div class="menu-corps">
		<a class="brand menu-logo" href="<?php echo esc_url( $accueil ); ?>" aria-label="<?php echo esc_attr( $nom . ', ' . schiesser_t( 'Startseite' ) ); ?>"><?php schiesser_logo(); ?></a>
		<nav class="menu-nav" id="nav" aria-label="<?php echo esc_attr( schiesser_t( 'Hauptmenü' ) ); ?>">
			<ul class="menu-liste">
				<li><a href="<?php echo esc_url( $accueil ); ?>"<?php echo is_front_page() ? ' class="on" aria-current="page"' : ''; ?>><?php echo esc_html( schiesser_t( 'Startseite' ) ); ?></a></li>
				<?php foreach ( schiesser_liens_menu_complet() as $lien ) : ?>
					<li><a href="<?php echo esc_url( $lien['url'] ); ?>"<?php echo $lien['actif'] ? ' class="on" aria-current="page"' : ''; ?>><?php echo esc_html( $lien['titre'] ); ?></a></li>
				<?php endforeach; ?>
			</ul>
		</nav>
		<?php if ( $html_langues ) : ?>
			<nav class="menu-langues" aria-label="<?php echo esc_attr( schiesser_t( 'Sprache' ) ); ?>"><?php echo $html_langues; // phpcs:ignore WordPress.Security.EscapeOutput ?></nav>
		<?php endif; ?>
	</div>
	<div class="menu-cote">
		<?php echo schiesser_photo_menu(); // phpcs:ignore WordPress.Security.EscapeOutput ?>
		<div class="menu-infos">
			<span class="menu-adresse"><?php echo esc_html( implode( ' · ', array_filter( array( schiesser_reglage( 'rue' ), schiesser_reglage( 'ville' ) ) ) ) ); ?></span>
			<span class="status" data-nosnippet><span class="led js-led"></span><span class="js-statut"><?php echo esc_html( schiesser_t( 'Heute' ) ); ?></span> · <span class="js-heures"><?php echo esc_html( schiesser_horaires_du_jour() ); ?></span></span>
			<?php if ( $tel ) : ?><a href="<?php echo esc_url( schiesser_lien_tel() ); ?>"><?php echo esc_html( $tel ); ?></a><?php endif; ?>
		</div>
	</div>
</div>

<main id="contenu" class="site-main">
