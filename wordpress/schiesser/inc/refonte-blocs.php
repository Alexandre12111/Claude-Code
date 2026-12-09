<?php
/**
 * Nouveaux blocs du design 1.0 (accueil) et réglages ajoutés aux blocs existants.
 *
 * - Accroche centrée : petit titre, grande phrase, filet doré.
 * - Photo et texte : grande photo d'un côté, petit titre, titre, texte et lien de l'autre.
 * - Grille de photos (spécialités) et ses cases.
 * - Grande photo pleine largeur avec légende.
 * - Notre histoire (aperçu) : grande photo, dates clés, lien.
 * - Instagram : six photos en bande.
 * - Grande photo légendée (existante) : lien en plus, carte posée à gauche ou à droite.
 * - Nous trouver (existant) : photo facultative sous la carte.
 *
 * Éditeur : assets/js/refonte-blocs.js (mêmes outils que les autres blocs).
 */

defined( 'ABSPATH' ) || exit;

add_filter( 'schiesser_mq_blocs', function ( $blocs ) {
	$s = 'schiesser_mq_attr_section';
	$i = 'schiesser_mq_attr_image';

	$blocs['accroche']  = array( 'Accroche centrée', 'Petit titre, grande phrase centrée et filet doré (sous la grande photo de l’accueil).', 'editor-quote', null,
		array( 'align' => 'full', 'fond' => 'papier', 'ancre' => '', 'surtitre' => '', 'texte' => '', 'lienTexte' => '', 'lienUrl' => '' ) );
	$blocs['duo']       = array( 'Photo et texte', 'Grande photo d’un côté ; petit titre, titre, texte et lien de l’autre.', 'align-pull-left', null,
		$s() + $i() + array( 'surtitre' => '', 'sous' => '', 'texte' => '', 'lienTexte' => '', 'lienUrl' => '', 'inverse' => false, 'format' => 'portrait', 'legende' => '' ) );
	$blocs['cases']     = array( 'Grille de photos', 'Photos en grille avec titre et texte (spécialités, coffrets…).', 'grid-view', null,
		$s() + array( 'surtitre' => '', 'colonnes' => '4' ) );
	$blocs['case']      = array( 'Case photo', 'Photo, titre, texte et lien facultatif.', 'format-image', array( 'schiesser/cases' ),
		$i() + array( 'titre' => '', 'texte' => '', 'lienUrl' => '', 'lienTexte' => '' ) );
	$blocs['pause']     = array( 'Grande photo pleine largeur', 'Une photo sur toute la largeur, avec une légende.', 'cover-image', null,
		array( 'align' => 'full' ) + $i() + array( 'legende' => '' ) );
	$blocs['histoire']  = array( 'Notre histoire (aperçu)', 'Grande photo, dates clés sur une ligne et lien vers la page Geschichte.', 'backup', null,
		$s() + $i() + array( 'surtitre' => '', 'annee' => '1870', 'lienTexte' => '', 'lienUrl' => '' ) );
	$blocs['jalon']     = array( 'Date clé', 'Une année et une phrase.', 'calendar', array( 'schiesser/histoire' ),
		array( 'annee' => '', 'texte' => '' ) );
	$blocs['instagram'] = array( 'Instagram (bande de photos)', 'Six photos carrées vers le compte Instagram.', 'instagram', null,
		array( 'align' => 'full', 'surtitre' => '@confiserie_schiesser', 'titre' => '', 'lien' => '' ) + $i( 'i1' ) + $i( 'i2' ) + $i( 'i3' ) + $i( 'i4' ) + $i( 'i5' ) + $i( 'i6' ) );

	// Petit titre au-dessus du titre de chaque section (design 1.0).
	foreach ( $blocs as $nom => $b ) {
		if ( array_key_exists( 'numero', (array) $b[4] ) && ! array_key_exists( 'surtitreSection', $b[4] ) ) {
			$blocs[ $nom ][4]['surtitreSection'] = '';
		}
	}
	// Réglages ajoutés aux blocs existants (anciens contenus inchangés : valeurs vides par défaut).
	if ( isset( $blocs['devanture'] ) ) {
		$blocs['devanture'][4] += array( 'lienTexte' => '', 'lienUrl' => '', 'cote' => 'gauche' );
	}
	if ( isset( $blocs['adresse'] ) ) {
		$blocs['adresse'][4] += $i() + array( 'legende' => '' );
	}
	// Montée à l'étage et moments de la journée : présentation en grille de photos (design 1.0) ou d'origine (animée).
	foreach ( array( 'ascension', 'moments' ) as $nom ) {
		if ( isset( $blocs[ $nom ] ) ) {
			$blocs[ $nom ][4] += array( 'affichage' => 'anime', 'titre' => '', 'surtitreSection' => '', 'fond' => 'papier', 'ancre' => '' );
		}
	}
	return $blocs;
} );

/* Script de l'éditeur pour les nouveaux blocs (après celui des autres blocs). */
add_action( 'init', function () {
	wp_register_script( 'schiesser-refonte-blocs', SCHIESSER_URI . '/assets/js/refonte-blocs.js', array( 'schiesser-blocs-maquette', 'wp-hooks' ), SCHIESSER_VERSION, true );
}, 5 );
add_action( 'enqueue_block_editor_assets', function () {
	wp_enqueue_script( 'schiesser-refonte-blocs' );
} );

/* ------------------------------------------------------------------ */
/* Outils                                                              */
/* ------------------------------------------------------------------ */

/** Ouverture d'une section du design 1.0, avec les attributs du bloc (modifier cette section, ancre). */
function schiesser_rf_section( $a, $classes, $contenu, $balise = 'section' ) {
	$fonds = schiesser_mq_fonds();
	$fond  = isset( $fonds[ $a['fond'] ?? '' ] ) ? $a['fond'] : 'papier';
	$attrs = array( 'class' => trim( $classes . ' ' . $fonds[ $fond ] ) );
	$ancre = sanitize_title( $a['ancre'] ?? '' );
	if ( '' !== $ancre ) {
		$attrs['id'] = $ancre;
	}
	return '<' . $balise . ' ' . get_block_wrapper_attributes( $attrs ) . '>' . $contenu . '</' . $balise . '>';
}

/** Lien du design 1.0 : texte en petites capitales et filet. */
function schiesser_rf_lien( $texte, $url, $classes = 'lien' ) {
	$texte = trim( wp_strip_all_tags( (string) schiesser_t( (string) $texte ) ) );
	if ( '' === $texte ) {
		return '';
	}
	$url     = (string) $url;
	$pdf     = '#karte-pdf' === $url && function_exists( 'schiesser_url_carte_pdf' );
	$url     = $pdf ? schiesser_url_carte_pdf() : $url;
	$externe = $pdf || ( 0 === strpos( $url, 'http' ) && false === strpos( $url, (string) wp_parse_url( home_url(), PHP_URL_HOST ) ) );
	return '<a class="' . esc_attr( $classes ) . '" href="' . esc_url( $url ?: '#' ) . '"' . ( $externe ? ' target="_blank" rel="noopener"' : '' ) . '>' . esc_html( $texte ) . '</a>';
}

/** En-tête centré : petit titre, titre (h2), note. */
function schiesser_rf_entete( $a, $titre_balise = 'h2' ) {
	$html = '';
	if ( '' !== trim( wp_strip_all_tags( (string) ( $a['surtitre'] ?? '' ) ) ) ) {
		$html .= '<p class="lbl">' . schiesser_mq_riche( $a['surtitre'] ) . '</p>';
	}
	if ( '' !== trim( wp_strip_all_tags( (string) ( $a['titre'] ?? '' ) ) ) ) {
		$html .= '<' . $titre_balise . '>' . schiesser_kses_titre( schiesser_t( (string) $a['titre'] ) ) . '</' . $titre_balise . '>';
	}
	if ( '' !== trim( wp_strip_all_tags( (string) ( $a['note'] ?? '' ) ) ) ) {
		$html .= '<p class="entete-note">' . schiesser_mq_riche( $a['note'] ) . '</p>';
	}
	return $html ? '<div class="entete rv">' . $html . '</div>' : '';
}

/* ------------------------------------------------------------------ */
/* Rendus                                                              */
/* ------------------------------------------------------------------ */

function schiesser_mq_rendu_accroche( $a ) {
	$html  = '' !== trim( wp_strip_all_tags( (string) $a['surtitre'] ) ) ? '<p class="lbl rv">' . schiesser_mq_riche( $a['surtitre'] ) . '</p>' : '';
	$html .= '<p class="grand rv">' . schiesser_kses_titre( schiesser_t( (string) $a['texte'] ) ) . '</p>';
	$html .= schiesser_rf_lien( $a['lienTexte'], $a['lienUrl'], 'lien rv' );
	$html .= '<span class="ornement rv" aria-hidden="true"></span>';
	return schiesser_rf_section( $a, 'sec accroche', '<div class="wrap">' . $html . '</div>' );
}

function schiesser_mq_rendu_duo( $a ) {
	$classes = 'sec duo' . ( ! empty( $a['inverse'] ) ? ' duo--inverse' : '' ) . ( 'paysage' === ( $a['format'] ?? '' ) ? ' duo--paysage' : '' );
	$legende = '' !== trim( wp_strip_all_tags( (string) ( $a['legende'] ?? '' ) ) ) ? '<figcaption>' . schiesser_mq_riche( $a['legende'] ) . '</figcaption>' : '';
	$photo   = schiesser_mq_a_image( $a ) ? '<figure class="duo-ph">' . schiesser_mq_image( $a, 'image', 'large', array( 'sizes' => '(max-width: 900px) 100vw, 50vw' ) ) . $legende . '</figure>' : '';
	$texte   = '' !== trim( wp_strip_all_tags( (string) $a['texte'] ) ) ? '<div class="duo-texte">' . wpautop( schiesser_mq_texte( $a['texte'] ) ) . '</div>' : '';
	$tx      = '<div class="duo-tx rv">'
		. ( '' !== trim( wp_strip_all_tags( (string) $a['surtitre'] ) ) ? '<p class="lbl">' . schiesser_mq_riche( $a['surtitre'] ) . '</p>' : '' )
		. ( '' !== trim( wp_strip_all_tags( (string) $a['titre'] ) ) ? '<h2>' . schiesser_kses_titre( schiesser_t( (string) $a['titre'] ) ) . '</h2>' : '' )
		. ( '' !== trim( wp_strip_all_tags( (string) ( $a['sous'] ?? '' ) ) ) ? '<p class="sous">' . schiesser_mq_riche( $a['sous'] ) . '</p>' : '' )
		. $texte . schiesser_rf_lien( $a['lienTexte'], $a['lienUrl'] ) . '</div>';
	return schiesser_rf_section( $a, $classes, '<div class="duo-grille">' . $photo . $tx . '</div>' );
}

function schiesser_mq_rendu_cases( $a, $content ) {
	$cols = in_array( (string) ( $a['colonnes'] ?? '4' ), array( '2', '3', '4' ), true ) ? (string) $a['colonnes'] : '4';
	return schiesser_rf_section( $a, 'sec cases', '<div class="wrap">' . schiesser_rf_entete( $a ) . '<div class="cases-grille cases--' . $cols . '">' . $content . '</div></div>' );
}

function schiesser_mq_rendu_case( $a ) {
	$balise = '' !== trim( (string) $a['lienUrl'] ) ? 'a' : 'div';
	$lien   = 'a' === $balise ? ' href="' . esc_url( $a['lienUrl'] ) . '"' : '';
	return '<' . $balise . ' class="case rv"' . $lien . '><div class="case-im">' . schiesser_mq_image( $a, 'image', 'medium_large', array( 'sizes' => '(max-width: 520px) 100vw, (max-width: 900px) 50vw, 25vw' ) ) . '</div>'
		. '<div class="case-leg"><h3>' . schiesser_mq_riche( $a['titre'] ) . '</h3><span class="case-no" aria-hidden="true"></span></div>'
		. ( '' !== trim( wp_strip_all_tags( (string) $a['texte'] ) ) ? '<p>' . schiesser_mq_riche( $a['texte'] ) . '</p>' : '' )
		. ( '' !== trim( (string) ( $a['lienTexte'] ?? '' ) ) ? '<span class="lien">' . esc_html( wp_strip_all_tags( schiesser_t( (string) $a['lienTexte'] ) ) ) . '</span>' : '' ) . '</' . $balise . '>';
}

function schiesser_mq_rendu_pause( $a ) {
	if ( ! schiesser_mq_a_image( $a ) ) {
		return '';
	}
	$legende = '' !== trim( wp_strip_all_tags( (string) $a['legende'] ) ) ? '<figcaption>' . schiesser_mq_riche( $a['legende'] ) . '</figcaption>' : '';
	return '<figure ' . get_block_wrapper_attributes( array( 'class' => 'pause' ) ) . '>' . schiesser_mq_image( $a, 'image', 'full', array( 'sizes' => '100vw' ) ) . $legende . '</figure>';
}

function schiesser_mq_rendu_histoire( $a, $content ) {
	$annee = '' !== trim( (string) $a['annee'] ) ? '<span class="fond-annee" aria-hidden="true">' . esc_html( wp_strip_all_tags( (string) $a['annee'] ) ) . '</span>' : '';
	$photo = schiesser_mq_a_image( $a ) ? '<figure class="large rv">' . schiesser_mq_image( $a, 'image', 'full', array( 'sizes' => '(max-width: 1200px) 100vw, 1200px' ) ) . '</figure>' : '';
	return schiesser_rf_section( $a, 'sec histoire', $annee . '<div class="wrap">' . schiesser_rf_entete( $a ) . $photo . '<div class="frise-ligne rv">' . $content . '</div>' . schiesser_rf_lien( $a['lienTexte'], $a['lienUrl'] ) . '</div>' );
}

function schiesser_mq_rendu_jalon( $a ) {
	return '<div class="jalon"><b>' . esc_html( wp_strip_all_tags( schiesser_t( (string) $a['annee'] ) ) ) . '</b><span>' . schiesser_mq_riche( $a['texte'] ) . '</span></div>';
}

function schiesser_mq_rendu_instagram( $a ) {
	$lien   = trim( (string) $a['lien'] ) ?: (string) schiesser_reglage( 'instagram' );
	$photos = '';
	foreach ( array( 'i1', 'i2', 'i3', 'i4', 'i5', 'i6' ) as $p ) {
		if ( schiesser_mq_a_image( $a, $p ) ) {
			$img     = schiesser_mq_image( $a, $p, 'medium_large', array( 'sizes' => '(max-width: 900px) 33vw, 17vw' ) );
			$photos .= $lien ? '<a href="' . esc_url( $lien ) . '" rel="noopener" target="_blank">' . $img . '</a>' : '<span>' . $img . '</span>';
		}
	}
	$sur = '' !== trim( wp_strip_all_tags( (string) $a['surtitre'] ) ) ? '<p class="lbl rv">' . ( $lien ? '<a href="' . esc_url( $lien ) . '" rel="noopener" target="_blank">' . schiesser_mq_riche( $a['surtitre'] ) . '</a>' : schiesser_mq_riche( $a['surtitre'] ) ) . '</p>' : '';
	$tit = '' !== trim( wp_strip_all_tags( (string) $a['titre'] ) ) ? '<h2 class="rv">' . schiesser_kses_titre( schiesser_t( (string) $a['titre'] ) ) . '</h2>' : '';
	return '<section ' . get_block_wrapper_attributes( array( 'class' => 'insta' ) ) . '>' . $sur . $tit . ( $photos ? '<div class="rang">' . $photos . '</div>' : '' ) . '</section>';
}

/* ------------------------------------------------------------------ */
/* Montée à l'étage et moments : présentation en grille (design 1.0)    */
/* ------------------------------------------------------------------ */

/** Trois paliers côte à côte, du laden au premier étage (décalés vers le haut). */
function schiesser_rf_ascension_grille( $a, $paliers ) {
	$html = '';
	foreach ( $paliers as $c ) {
		$e     = $c->attributes;
		$html .= '<div class="palier rv"><div class="palier-im">' . schiesser_mq_image( $e, 'image', 'large', array( 'sizes' => '(max-width: 900px) 100vw, 33vw' ) ) . '</div>'
			. '<div class="niveau"><b>' . esc_html( schiesser_mq_brut( $e['niveau'] ) ) . '</b><span class="lbl">' . schiesser_mq_riche( $e['surtitre'] ) . '</span></div>'
			. '<h3>' . schiesser_mq_riche( $e['titre'] ) . '</h3>'
			. ( '' !== trim( (string) $e['texte'] ) ? '<p>' . schiesser_mq_texte( $e['texte'] ) . '</p>' : '' ) . '</div>';
	}
	$entete = schiesser_rf_entete( array( 'surtitre' => $a['surtitreSection'] ?? '', 'titre' => $a['titre'] ?? '' ) );
	return schiesser_rf_section( $a, 'sec ascension-grille', '<div class="wrap">' . $entete . '<div class="paliers">' . $html . '</div></div>' );
}

/** Quatre moments de la journée en colonnes : photo, heure, titre, texte, conseil. */
function schiesser_rf_moments_grille( $a, $moments ) {
	$html = '';
	foreach ( $moments as $c ) {
		$e     = $c->attributes;
		$html .= '<div class="moment rv"><div class="moment-im">' . schiesser_mq_image( $e, 'image', 'large', array( 'sizes' => '(max-width: 900px) 100vw, 25vw' ) ) . '</div>'
			. '<span class="heure">' . esc_html( schiesser_mq_brut( $e['heure'] ) ) . '</span>'
			. ( '' !== trim( (string) $e['libelle'] ) ? '<span class="lbl">' . schiesser_mq_riche( $e['libelle'] ) . '</span>' : '' )
			. '<h3>' . schiesser_mq_riche( $e['titre'] ) . '</h3>'
			. ( '' !== trim( (string) $e['sousTitre'] ) ? '<span class="sous">' . schiesser_mq_riche( $e['sousTitre'] ) . '</span>' : '' )
			. ( '' !== trim( (string) $e['texte'] ) ? '<p>' . schiesser_mq_texte( $e['texte'] ) . '</p>' : '' )
			. ( '' !== trim( (string) $e['conseil'] ) ? '<p class="conseil"><b>' . esc_html( schiesser_mq_brut( $a['conseilLibelle'] ) ) . '</b>' . schiesser_mq_riche( $e['conseil'] ) . '</p>' : '' ) . '</div>';
	}
	return schiesser_mq_section( $a, '<div class="moments-grille">' . $html . '</div>', 'moments-photos' );
}
