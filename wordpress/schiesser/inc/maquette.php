<?php
/**
 * Blocs de la maquette.
 *
 * Chaque section caractéristique de la maquette (catalogue des créations,
 * deux étages, savoir-faire, ligne du temps, galerie, carte du salon,
 * ascension, archives, comparateur, plan, affluence, trajets, formulaire…)
 * est un bloc que l'on modifie dans l'éditeur, sans code.
 *
 * Le HTML produit reprend exactement celui de la maquette : ses styles
 * (assets/css/schiesser.css) et ses animations (assets/js/maquette.js)
 * s'appliquent tels quels.
 *
 * Deux sortes de blocs :
 * - les blocs « section » : une section complète, avec son en-tête
 *   (N°, titre, note), son fond et son ancre ;
 * - les blocs « élément » : un étage, une étape, une date, une photo…
 *   On les ajoute, les déplace ou les supprime comme n'importe quel bloc.
 *
 * Édition : assets/js/blocs-maquette.js.
 */

defined( 'ABSPATH' ) || exit;

/* ------------------------------------------------------------------ */
/* Déclaration des blocs                                               */
/* ------------------------------------------------------------------ */

/** Attributs WordPress à partir de valeurs par défaut (le type est déduit de la valeur). */
function schiesser_mq_attributs( $defauts ) {
	$attrs = array();
	foreach ( $defauts as $cle => $valeur ) {
		if ( is_bool( $valeur ) ) {
			$type = 'boolean';
		} elseif ( is_int( $valeur ) ) {
			$type = 'integer';
		} elseif ( is_array( $valeur ) ) {
			$type = 'object';
		} else {
			$type = 'string';
		}
		$attrs[ $cle ] = array(
			'type'    => $type,
			'default' => $valeur,
		);
	}
	return $attrs;
}

/** Réglages communs aux blocs « section » : en-tête, fond, ancre, filigrane. */
function schiesser_mq_attr_section( $fond = 'papier' ) {
	return array(
		'align'  => 'full',
		'numero' => '',
		'titre'  => '',
		'note'   => '',
		'fond'   => $fond,
		'ancre'  => '',
		'marque' => false,
	);
}

/** Une photo : identifiant dans la médiathèque, adresse, texte alternatif. */
function schiesser_mq_attr_image( $prefixe = 'image' ) {
	return array(
		$prefixe . 'Id'     => 0,
		$prefixe . 'Url'    => '',
		$prefixe . 'Alt'    => '',
		$prefixe . 'Sombre' => 0, // assombrir la photo, en % (0 à 80)
	);
}

/** Style d'une photo assombrie : variable --lum reprise par les filtres de la feuille de style. */
function schiesser_mq_style_sombre( $sombre ) {
	$sombre = max( 0, min( 80, (int) $sombre ) );
	return $sombre ? '--lum:' . round( 1 - $sombre / 100, 2 ) : '';
}

/**
 * Tous les blocs de la maquette.
 * nom => [ titre, description, icône, parent (blocs « élément »), attributs, rendu ].
 */
function schiesser_mq_blocs() {
	$s = 'schiesser_mq_attr_section';
	$i = 'schiesser_mq_attr_image';
	// Filtre « schiesser_mq_blocs » : nouveaux blocs du design 1.0 (inc/refonte-blocs.php).
	return apply_filters( 'schiesser_mq_blocs', array(
		/* ----- bandeaux ----- */
		'bandeau-live'   => array( 'Bandeau « ouvert / fermé »', 'Bandeau sombre sous la grande photo : état en direct (ouvert, fermé, fermeture dans…) et deux informations utiles.', 'clock', null,
			array( 'align' => 'full', 'c1Libelle' => 'Einkauf', 'c1Valeur' => 'Vor Ort, an der Theke', 'c1Detail' => '', 'c1Lien' => '', 'c1Auto' => '', 'c2Libelle' => 'Bestellen', 'c2Valeur' => '', 'c2Detail' => '', 'c2Lien' => '', 'c2Auto' => 'telephone' ) ),
		'vitrine-jour'   => array( 'Vitrine du jour', 'Bandeau « En vitrine aujourd’hui » : les produits du jour se modifient dans Réglages maison.', 'store', null,
			array( 'align' => 'full', 'titre' => 'Heute in der Vitrine' ) ),
		'chiffres'       => array( 'Chiffres clés', 'Bandeau de chiffres (année de fondation, générations…).', 'chart-bar', null,
			array( 'align' => 'full' ) ),
		'plaque'         => array( 'Plaque anniversaire', 'Plaque encadrée avec sceau, grand chiffre, dates et texte.', 'awards', null,
			array( 'align' => 'full', 'nombre' => '150', 'libelle' => 'Jahre Tradition', 'dates' => '1870 · 2020', 'texte' => '' ) ),
		'separateur'     => array( 'Séparateur losanges', 'Trois losanges entre deux sections.', 'minus', null,
			array( 'align' => 'full' ) ),
		'appel'          => array( 'Appel final', 'Grande section sombre centrée : surtitre, titre, texte et deux boutons.', 'megaphone', null,
			array( 'align' => 'full', 'ancre' => '', 'surtitre' => '', 'titre' => '', 'texte' => '', 'b1Texte' => '', 'b1Lien' => '', 'b2Texte' => '', 'b2Lien' => '' ) ),

		/* ----- sections ----- */
		'catalogue'      => array( 'Catalogue des créations', 'Liste numérotée des produits avec aperçu photo au survol. Les produits viennent du menu Produits.', 'list-view', null,
			$s() + array( 'limite' => 6, 'source' => 'auto', 'produits' => '', 'apercu' => false ) ),
		'etages'         => array( 'Deux étages (cartes photo)', 'Grandes cartes photo avec un grand chiffre (0, 1) : la boutique, le salon…', 'building', null,
			$s( 'alterne' ) ),
		'savoir-faire'   => array( 'Savoir-faire (étapes au défilement)', 'Étapes numérotées : la photo change à mesure que l’on fait défiler.', 'hammer', null,
			$s( 'clair' ) ),
		'frise'          => array( 'Ligne du temps', 'Dates clés sur fond sombre : cartes à faire glisser, ou chronologie à onglets.', 'backup', null,
			array( 'align' => 'full', 'numero' => '', 'titre' => '', 'note' => '', 'ancre' => '', 'affichage' => 'cartes', 'indication' => 'Ziehen zum Entdecken →', 'retenirLibelle' => 'Gut zu wissen' ) ),
		'adresse'        => array( 'Nous trouver (carte et adresse)', 'Carte interactive et fiche : adresse, horaires en direct, groupes, contact, boutons.', 'location', null,
			$s( 'alterne' ) + array( 'lieu' => '', 'carte' => true, 'fondCarte' => 'google', 'b1Texte' => 'Schreiben Sie uns', 'b1Lien' => '', 'b2Texte' => 'Route planen', 'b2Lien' => '' ) ),
		'galerie'        => array( 'Galerie (visionneuse)', 'Grande photo avec légende, flèches et vignettes.', 'format-gallery', null,
			$s( 'sombre' ) ),
		'infos'          => array( 'Bon à savoir (pictogrammes)', 'Grille d’informations pratiques, chacune avec un pictogramme.', 'info-outline', null,
			$s( 'sable' ) ),
		'cartes'         => array( 'Cartes numérotées', 'Cartes 01, 02, 03 : « Passer commande » (avec bouton) ou « Principes ».', 'screenoptions', null,
			$s( 'clair' ) + array( 'modele' => 'commande' ) ),
		'intro'          => array( 'Introduction (accroche et texte)', 'Phrase d’accroche à gauche, paragraphes à droite.', 'editor-quote', null,
			$s() + array( 'lead' => '', 'suite' => false, 'styleAccroche' => 'lisible' ) ),
		'ascension'      => array( 'Montée à l’étage (défilement)', 'Grande scène sombre : en faisant défiler, on passe d’un palier à l’autre (boutique, escalier, salon).', 'arrow-up-alt', null,
			array( 'align' => 'full', 'indication' => 'Scrollen Sie, um hinaufzusteigen' ) ),
		'encart'         => array( 'Encart d’exception', 'Photo, surtitre, titre, sous-titre, texte, dates et mention : « La doyenne ».', 'star-filled', null,
			$s( 'sombre' ) + $i() + array( 'surtitre' => '', 'encartTitre' => '', 'sousTitre' => '', 'texte' => '', 'mention' => '' ) ),
		'carte-salon'    => array( 'Carte du salon (onglets)', 'La carte du menu « Produits Tea Room » en onglets : photo par rubrique, prix, suggestion du jour.', 'food', null,
			$s( 'alterne' ) + array( 'source' => 'auto', 'mention' => '', 'sSurtitre' => 'Empfehlung des Hauses', 'sTitre' => '', 'sTexte' => '', 'sPied' => '', 'sPrix' => '' ) + $i( 's' ) ),
		'panneaux'       => array( 'Panneaux photo (dépliants)', 'Panneaux photo qui s’ouvrent au survol ou au clic.', 'columns', null,
			$s() + array( 'indication' => 'Klicken oder darüberfahren zum Entdecken' ) ),
		'moments'        => array( 'Moments de la journée', 'Choix d’un moment (07:30, 11:00…) : photo, heure, texte et conseil.', 'clock', null,
			$s( 'sombre' ) + array( 'conseilLibelle' => 'Unser Tipp' ) ),
		'venir'          => array( 'Passer nous voir (photo et infos)', 'Photo, titre, texte, lignes d’informations et deux boutons.', 'location-alt', null,
			$s( 'clair' ) + $i() + array( 'encartTitre' => '', 'texte' => '', 'b1Texte' => '', 'b1Lien' => '', 'b2Texte' => '', 'b2Lien' => '' ) ),
		'origine'        => array( 'Récit avec lettrine et photo', 'Texte avec lettrine et citation en exergue, photo d’archive légendée.', 'book', null,
			$s() + $i() + array( 'legende' => '', 'figure' => 'Abb. 01' ) ),
		'archives'       => array( 'Archives (agrandissables)', 'Grille de photos d’archive, agrandies au clic.', 'images-alt2', null,
			$s( 'clair' ) + array( 'credit' => '' ) ),
		'avant-apres'    => array( 'Hier et aujourd’hui (comparateur)', 'Deux photos superposées, un curseur à faire glisser.', 'image-flip-horizontal', null,
			array( 'align' => 'full', 'numero' => '', 'titre' => '', 'note' => '', 'ancre' => '', 'indication' => 'Ziehen zum Vergleichen' ) ),
		'plan-horaires'  => array( 'Plan et horaires', 'Carte interactive avec la fiche de la maison, tableau des horaires.', 'calendar-alt', null,
			$s() + array( 'carte' => true, 'fondCarte' => 'google', 'titreHoraires' => 'Öffnungszeiten', 'b1Texte' => 'Route planen', 'b2Texte' => 'Vergrössern', 'apercu' => false ) ),
		'affluence'      => array( 'Affluence (meilleur moment)', 'Graphique d’affluence par jour et par heure, heures calmes et animées calculées automatiquement.', 'chart-area', null,
			$s( 'sable' ) + array( 'debut' => 8, 'donnees' => schiesser_mq_affluence_defaut(), 'conseil' => 'Am Morgen ist alles ofenfrisch', 'apercu' => false ) ),
		'trajets'        => array( 'Composez votre trajet', 'Points de départ et itinéraires détaillés, étape par étape.', 'car', null,
			$s( 'sombre' ) + array( 'departLibelle' => 'Ich starte in', 'boutonTexte' => 'Route öffnen' ) ),
		'devanture'      => array( 'Grande photo légendée', 'Grande photo avec surtitre, titre et texte : « Reconnaître la maison ».', 'format-image', null,
			$s( 'clair' ) + $i() + array( 'surtitre' => '', 'encartTitre' => '', 'texte' => '' ) ),
		'faq'            => array( 'Questions fréquentes', 'Questions dépliables. Elles sont aussi transmises à Google (données structurées).', 'editor-help', null,
			$s() ),
		'formulaire'     => array( 'Formulaire de contact', 'Formulaire (nom, e-mail, téléphone, message) envoyé à l’adresse des Réglages maison, et moyens de contact à côté.', 'email', null,
			$s() + array( 'lNom' => 'Name', 'lEmail' => 'E-Mail', 'lTel' => 'Telefon', 'lMessage' => 'Ihre Nachricht', 'boutonTexte' => 'Senden', 'mentionLegale' => 'Ihre Angaben dienen ausschliesslich der Bearbeitung Ihrer Anfrage.', 'okTitre' => 'Ihre Nachricht ist unterwegs', 'okTexte' => 'Vielen Dank. Wir antworten Ihnen innerhalb von ein bis zwei Werktagen.' ) ),
		'avis'           => array( 'Avis clients (Google)', 'Note moyenne, étoiles et quelques avis : ceux de la fiche Google, ou ceux du menu « Avis clients ».', 'star-filled', null,
			$s( 'clair' ) + array( 'nombre' => 3, 'noteMin' => 4, 'resume' => true, 'longueur' => 260, 'lienTexte' => 'Alle Bewertungen ansehen', 'avisTexte' => 'Bewertung schreiben', 'apercu' => false ) ),
		'fiche-contact'  => array( 'Fiche de contact', 'Encadré : surtitre, nom, texte et lignes (e-mail, téléphone, adresse…).', 'id', null,
			$s( 'sable' ) + array( 'surtitre' => '', 'encartTitre' => '', 'texte' => '' ) ),

		/* ----- éléments ----- */
		'chiffre'        => array( 'Chiffre', 'Un chiffre et son libellé.', 'editor-ol', array( 'schiesser/chiffres', 'schiesser/encart' ),
			array( 'valeur' => '', 'libelle' => '' ) ),
		'etage'          => array( 'Étage', 'Carte photo avec grand chiffre, titre, texte et lien.', 'building', array( 'schiesser/etages' ),
			$i() + $i( 'fenetre' ) + array( 'numero' => '0', 'surtitre' => '', 'titre' => '', 'texte' => '', 'lienTexte' => '', 'lienUrl' => '', 'ouvrirTexte' => '' ) ),
		'geste'          => array( 'Étape du savoir-faire', 'Titre, texte et photo d’une étape.', 'yes', array( 'schiesser/savoir-faire' ),
			$i() + array( 'titre' => '', 'texte' => '' ) ),
		'date'           => array( 'Date', 'Une année, un titre, un texte, une photo.', 'calendar', array( 'schiesser/frise' ),
			$i() + array( 'annee' => '', 'libelle' => '', 'titre' => '', 'texte' => '', 'retenir' => '' ) ),
		'vue'            => array( 'Photo de galerie', 'Une photo, son titre et sa légende.', 'format-image', array( 'schiesser/galerie' ),
			$i() + array( 'titre' => '', 'texte' => '' ) ),
		'info'           => array( 'Information', 'Pictogramme, titre et texte.', 'info-outline', array( 'schiesser/infos' ),
			array( 'icone' => 'horloge', 'titre' => '', 'texte' => '' ) ),
		'carte'          => array( 'Carte numérotée', 'Titre, texte et bouton facultatif.', 'screenoptions', array( 'schiesser/cartes' ),
			array( 'titre' => '', 'texte' => '', 'boutonTexte' => '', 'boutonLien' => '', 'sombre' => false ) ),
		'palier'         => array( 'Palier', 'Un niveau de la montée : chiffre, libellé, titre, texte, photo.', 'arrow-up-alt2', array( 'schiesser/ascension' ),
			$i() + array( 'niveau' => '0', 'libelle' => '', 'surtitre' => '', 'titre' => '', 'texte' => '' ) ),
		'rubrique'       => array( 'Rubrique de la carte', 'Nom de la rubrique (onglet), photo et plats.', 'category', array( 'schiesser/carte-salon' ),
			$i() + array( 'nom' => '' ) ),
		'plat'           => array( 'Plat', 'Nom, prix, description et mention (Signature, En saison…).', 'carrot', array( 'schiesser/rubrique' ),
			array( 'nom' => '', 'prix' => '', 'description' => '', 'mention' => '' ) ),
		'panneau'        => array( 'Panneau photo', 'Photo, titre et texte d’un panneau.', 'format-image', array( 'schiesser/panneaux' ),
			$i() + array( 'titre' => '', 'texte' => '' ) ),
		'moment'         => array( 'Moment', 'Heure, libellé, photo, titre, sous-titre, texte et conseil.', 'clock', array( 'schiesser/moments' ),
			$i() + array( 'heure' => '', 'libelle' => '', 'titre' => '', 'sousTitre' => '', 'texte' => '', 'conseil' => '' ) ),
		'ligne'          => array( 'Ligne d’information', 'Libellé et valeur (adresse, horaires, téléphone… automatiques si vous le souhaitez).', 'editor-justify', array( 'schiesser/venir', 'schiesser/formulaire', 'schiesser/fiche-contact', 'schiesser/adresse', 'schiesser/etage' ),
			array( 'libelle' => '', 'valeur' => '', 'detail' => '', 'lien' => '', 'auto' => '' ) ),
		'exergue'        => array( 'Citation en exergue', 'Citation en italique avec son auteur.', 'format-quote', array( 'schiesser/origine' ),
			array( 'texte' => '', 'auteur' => '' ) ),
		'archive'        => array( 'Photo d’archive', 'Photo, titre, date et description (affichée en grand).', 'format-image', array( 'schiesser/archives' ),
			$i() + array( 'titre' => '', 'meta' => '', 'description' => '' ) ),
		'comparaison'    => array( 'Comparaison', 'Onglet, photo d’hier et photo d’aujourd’hui.', 'image-flip-horizontal', array( 'schiesser/avant-apres' ),
			$i( 'avant' ) + $i( 'apres' ) + array( 'onglet' => '', 'avantLibelle' => '', 'apresLibelle' => 'Heute', 'vieillir' => true ) ),
		'trajet'         => array( 'Point de départ', 'Point de départ et son itinéraire.', 'location', array( 'schiesser/trajets' ),
			array( 'icone' => 'train', 'depart' => '', 'detail' => '', 'titre' => '', 'sousTitre' => '', 'duree' => '', 'changements' => '', 'marche' => '', 'astuce' => '', 'origine' => '', 'arrivee' => '', 'mode' => '' ) ),
		'etape'          => array( 'Étape du trajet', 'Pictogramme, titre, texte et durée.', 'arrow-right-alt', array( 'schiesser/trajet' ),
			array( 'icone' => 'tram', 'titre' => '', 'texte' => '', 'duree' => '' ) ),
		'question'       => array( 'Question', 'Une question et sa réponse.', 'editor-help', array( 'schiesser/faq' ),
			array( 'question' => '', 'reponse' => '' ) ),
	) );
}

add_action( 'init', function () {
	wp_register_script(
		'schiesser-blocs-maquette',
		SCHIESSER_URI . '/assets/js/blocs-maquette.js',
		array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-data', 'wp-i18n', 'wp-server-side-render' ),
		SCHIESSER_VERSION,
		true
	);
	wp_register_style( 'schiesser-editeur-maquette', SCHIESSER_URI . '/assets/css/editeur-maquette.css', array(), SCHIESSER_VERSION );

	foreach ( schiesser_mq_blocs() as $nom => $b ) {
		$args = array(
			'api_version'          => 3,
			'title'                => $b[0],
			'description'          => $b[1],
			'icon'                 => $b[2],
			'category'             => 'schiesser',
			'attributes'           => schiesser_mq_attributs( $b[4] ),
			'supports'             => array(
				'html'  => false,
				'align' => isset( $b[4]['align'] ) ? array( 'full' ) : false,
			),
			'editor_script_handles' => array( 'schiesser-blocs-maquette' ),
			'editor_style_handles'  => array( 'schiesser-editeur-maquette' ),
			'style_handles'         => array( 'schiesser-site' ),
			'render_callback'      => function ( $attributes, $content, $block ) use ( $nom ) {
				$fonction = 'schiesser_mq_rendu_' . str_replace( '-', '_', $nom );
				return function_exists( $fonction ) ? $fonction( $attributes, $content, $block ) : '';
			},
		);
		if ( $b[3] ) {
			$args['parent'] = $b[3];
		}
		register_block_type( 'schiesser/' . $nom, $args );
	}
}, 20 );

/* Données des Réglages maison utiles aux aperçus de l'éditeur. */
add_action( 'enqueue_block_editor_assets', function () {
	$e      = schiesser_mq_etat();
	$pictos = array();
	foreach ( schiesser_mq_pictos() as $cle => $p ) {
		$pictos[ $cle ] = array( $p[0], $p[1] );
	}
	// Produits proposés dans le bloc Catalogue (les fiches WooCommerce s'il est actif).
	$produits = array();
	$types    = array( SCHIESSER_PRODUIT );
	if ( function_exists( 'schiesser_woo_actif' ) && schiesser_woo_actif() ) {
		$types[] = 'product';
	}
	foreach ( get_posts( array(
		'post_type'   => $types,
		'post_status' => 'publish',
		'numberposts' => 200,
		'orderby'     => array( 'menu_order' => 'ASC', 'title' => 'ASC' ),
	) ) as $p ) {
		$produits[] = array(
			'id'  => $p->ID,
			'nom' => html_entity_decode( get_the_title( $p ), ENT_QUOTES, 'UTF-8' ) . ( 'product' === $p->post_type ? ' (WooCommerce)' : '' ),
		);
	}
	// Carte du Tea Room (menu « Produits Tea Room ») pour le bloc « Carte du salon ».
	$carte   = function_exists( 'schiesser_carte_tearoom' ) ? schiesser_carte_tearoom() : array( 'rubriques' => array(), 'suggestion' => null );
	$tearoom = array(
		'rubriques'  => count( $carte['rubriques'] ),
		'nombre'     => array_sum( array_map( function ( $r ) {
			return count( $r['plats'] );
		}, $carte['rubriques'] ) ),
		'suggestion' => $carte['suggestion'] ? $carte['suggestion']['nom'] : '',
		// Texte de la carte, pour l'analyse SEO de Rank Math (la carte n'est pas dans le contenu de la page).
		'texte'      => implode( '', array_map( function ( $r ) {
			return '<h3>' . esc_html( $r['nom'] ) . '</h3>' . implode( '', array_map( function ( $p ) {
				return '<p>' . esc_html( $p['nom'] ) . ' ' . esc_html( $p['prix'] ) . '. ' . wp_strip_all_tags( $p['description'] ) . '</p>';
			}, $r['plats'] ) );
		}, $carte['rubriques'] ) ),
		'liste'      => admin_url( 'edit.php?post_type=' . ( defined( 'SCHIESSER_TEAROOM' ) ? SCHIESSER_TEAROOM : 'post' ) ),
		'transfert'  => current_user_can( 'edit_pages' ) ? wp_nonce_url( admin_url( 'admin-post.php?action=schiesser_transferer_carte' ), 'schiesser_transferer_carte' ) : '',
	);
	wp_localize_script( 'schiesser-blocs-maquette', 'SCHIESSER_ED', array(
		'logo'         => schiesser_logo_svg( 'droit' ),             // filigrane et sceau des blocs
		'logoSceau'    => schiesser_logo_svg_dans( 'droit', 100, 100, 116 ), // centre du sceau tournant du Hero
		'gmap'         => schiesser_mq_google_src( 16 ),
		'tearoom'      => $tearoom,
		'produits'     => $produits,
		'pictos'       => $pictos,
		'vitrine'      => array_values( array_filter( array_map( 'trim', (array) schiesser_reglage( 'vitrine' ) ) ) ),
		'rue'          => schiesser_reglage( 'rue' ),
		'ville'        => schiesser_reglage( 'ville' ),
		'adresseLigne' => implode( ', ', array_filter( schiesser_adresse_lignes() ) ),
		'telephone'    => schiesser_reglage( 'telephone' ),
		'email'        => schiesser_reglage( 'email' ),
		'aujourdhui'   => $e['aujourdhui'],
		'demain'       => $e['demain'],
		'ouvert'       => $e['ouvert'] ? 'oui' : 'non', // wp_localize_script transforme les booléens en texte
		'etatTexte'    => $e['texte'],
		'etatDuree'    => $e['duree'],
	) );
} );

/**
 * Sections de la page qui ont une ancre (réglage « Ancre » du bloc) :
 * liens « Sur cette page » du pied de page, comme dans la maquette.
 *
 * @return array Ancre => titre de la section.
 */
function schiesser_ancres_page( $post = null ) {
	$post  = get_post( $post );
	$liens = array();
	if ( ! $post ) {
		return $liens;
	}
	$parcourir = function ( $blocs ) use ( &$parcourir, &$liens ) {
		foreach ( $blocs as $b ) {
			if ( ! empty( $b['attrs'] ) && function_exists( 'schiesser_bloc_visible' ) && ! schiesser_bloc_visible( $b['attrs'] ) ) {
				continue; // section masquée en ce moment : pas de lien vers elle
			}
			$nom = (string) $b['blockName'];
			if ( 0 === strpos( $nom, 'schiesser/' ) ) {
				$ancre = sanitize_title( $b['attrs']['ancre'] ?? ( 'schiesser/produits' === $nom ? 'catalogue' : '' ) );
				$titre = trim( preg_replace( '/\s+/u', ' ', wp_strip_all_tags( str_replace( array( '<br>', '<br/>', '<br />' ), ' ', (string) ( $b['attrs']['titre'] ?? '' ) ) ) ) );
				if ( '' !== $ancre && '' !== $titre && ! isset( $liens[ $ancre ] ) ) {
					$liens[ $ancre ] = html_entity_decode( $titre, ENT_QUOTES, 'UTF-8' );
				}
			}
			if ( ! empty( $b['innerBlocks'] ) ) {
				$parcourir( $b['innerBlocks'] );
			}
		}
	};
	$parcourir( parse_blocks( (string) $post->post_content ) );
	return $liens;
}

/* ------------------------------------------------------------------ */
/* Outils de rendu                                                     */
/* ------------------------------------------------------------------ */

/** Texte d'un bloc : mise en forme simple et liens autorisés, codes courts exécutés. */
function schiesser_mq_texte( $html ) {
	return do_shortcode( wp_kses( (string) schiesser_t( (string) $html ), schiesser_kses_mise_en_forme( true ) ) );
}

/**
 * Texte court d'un bloc (titre, surtitre, légende…) avec la mise en forme choisie
 * dans l'éditeur : gras, italique, police, taille, couleur. Sans lien (souvent déjà dans un lien).
 */
function schiesser_mq_riche( $html ) {
	return wp_kses( (string) schiesser_t( (string) $html ), schiesser_kses_mise_en_forme( false ) );
}

/** Texte sans aucune balise (attributs HTML, légendes). */
function schiesser_mq_brut( $html ) {
	return schiesser_texte_brut( (string) schiesser_t( (string) $html ) ); // textes par défaut des blocs traduits (FR, EN)
}

/** Numéro sur deux chiffres : 1 → « 01 ». */
function schiesser_mq_num( $n ) {
	return str_pad( (string) $n, 2, '0', STR_PAD_LEFT );
}

/** Année mise en forme comme dans la maquette : « 18<span>70</span> ». */
function schiesser_mq_annee( $annee ) {
	$annee = trim( wp_strip_all_tags( (string) $annee ) );
	if ( preg_match( '/^\d{4}$/', $annee ) ) {
		return substr( $annee, 0, 2 ) . '<span>' . substr( $annee, 2 ) . '</span>';
	}
	return esc_html( $annee );
}

/** Éléments (blocs enfants) d'un bloc, avec leurs réglages. */
function schiesser_mq_enfants( $block ) {
	$liste = array();
	if ( $block instanceof WP_Block && $block->inner_blocks ) {
		foreach ( $block->inner_blocks as $enfant ) {
			$liste[] = $enfant;
		}
	}
	return $liste;
}

/**
 * Photo d'un bloc : responsive si elle vient de la médiathèque, sinon adresse simple.
 *
 * @param array  $a       Réglages du bloc.
 * @param string $prefixe Préfixe des réglages (image, avant, apres, s).
 * @param string $taille  Taille WordPress.
 * @param array  $attrs   Attributs HTML supplémentaires (class, data-…).
 */
/**
 * Photo d'un bloc : numéro de la médiathèque, vérifié contre l'adresse.
 * Si l'adresse a été changée à la main (éditeur de code) sans le numéro, c'est l'adresse qui
 * compte, comme dans l'aperçu de l'éditeur : on retrouve la photo correspondante.
 */
function schiesser_mq_image_id( $a, $prefixe = 'image' ) {
	static $cache = array();
	$id  = (int) ( $a[ $prefixe . 'Id' ] ?? 0 );
	$url = trim( (string) ( $a[ $prefixe . 'Url' ] ?? '' ) );
	if ( '' === $url ) {
		return $id;
	}
	$cle = $id . '|' . $url;
	if ( isset( $cache[ $cle ] ) ) {
		return $cache[ $cle ];
	}
	// Nom de fichier sans taille (-1024x683), sans « -scaled » ni extension.
	$base = function ( $chemin ) {
		$nom = pathinfo( (string) wp_parse_url( $chemin, PHP_URL_PATH ), PATHINFO_FILENAME );
		return strtolower( preg_replace( '/(-\d+x\d+|-scaled)+$/', '', $nom ) );
	};
	if ( $id && wp_attachment_is_image( $id ) ) {
		$fichier = (string) get_post_meta( $id, '_wp_attached_file', true );
		if ( $base( $fichier ) === $base( $url ) ) {
			return $cache[ $cle ] = $id;
		}
	}
	// Adresse d'une autre photo : on la retrouve dans la médiathèque (toutes tailles).
	$trouve = attachment_url_to_postid( $url );
	if ( ! $trouve ) {
		$sans_taille = preg_replace( '/-\d+x\d+(\.[a-z0-9]+)$/i', '$1', $url );
		$trouve      = attachment_url_to_postid( $sans_taille );
		if ( ! $trouve ) {
			$trouve = attachment_url_to_postid( preg_replace( '/(\.[a-z0-9]+)$/i', '-scaled$1', $sans_taille ) );
		}
	}
	return $cache[ $cle ] = ( $trouve && wp_attachment_is_image( $trouve ) ) ? (int) $trouve : 0;
}

function schiesser_mq_image( $a, $prefixe = 'image', $taille = 'large', $attrs = array() ) {
	$id  = schiesser_mq_image_id( $a, $prefixe );
	$url = (string) ( $a[ $prefixe . 'Url' ] ?? '' );
	$alt = trim( wp_strip_all_tags( (string) ( $a[ $prefixe . 'Alt' ] ?? '' ) ) );
	if ( '' === $alt && $id ) {
		$alt = (string) get_post_meta( $id, '_wp_attachment_image_alt', true );
	}
	if ( array_key_exists( 'alt', $attrs ) ) {
		$alt = $attrs['alt'];
	}
	$sombre = schiesser_mq_style_sombre( $a[ $prefixe . 'Sombre' ] ?? 0 );
	if ( $sombre ) {
		$attrs['style'] = trim( ( $attrs['style'] ?? '' ) . ';' . $sombre, ';' );
	}
	$attrs = array_merge( array( 'loading' => 'lazy', 'decoding' => 'async' ), $attrs, array( 'alt' => $alt ) );
	if ( $id && wp_attachment_is_image( $id ) ) {
		return wp_get_attachment_image( $id, $taille, false, $attrs );
	}
	if ( '' === $url ) {
		return '';
	}
	$html = '<img src="' . esc_url( $url ) . '"';
	foreach ( $attrs as $cle => $valeur ) {
		$html .= ' ' . esc_attr( $cle ) . '="' . esc_attr( $valeur ) . '"';
	}
	return $html . '>';
}

/** Adresse d'une photo (pour les agrandissements). */
function schiesser_mq_image_url( $a, $prefixe = 'image', $taille = 'full' ) {
	$id = schiesser_mq_image_id( $a, $prefixe );
	if ( $id && wp_attachment_is_image( $id ) ) {
		return (string) wp_get_attachment_image_url( $id, $taille );
	}
	return (string) ( $a[ $prefixe . 'Url' ] ?? '' );
}

/** Le bloc a-t-il une photo ? */
function schiesser_mq_a_image( $a, $prefixe = 'image' ) {
	return ! empty( $a[ $prefixe . 'Id' ] ) || ! empty( $a[ $prefixe . 'Url' ] );
}

/** Fonds proposés : nom => classe de la maquette. */
function schiesser_mq_fonds() {
	return array(
		'papier'  => '',
		'clair'   => 'bg-soft',
		'alterne' => 'bg-alt',
		'sable'   => 'bg-deep',
		'sombre'  => 'bg-ink',
	);
}

/** Filigrane des sections sombres : le logo incliné, très pâle. */
function schiesser_mq_marque() {
	return '<span class="x-mark" aria-hidden="true">' . schiesser_logo_svg( 'droit' ) . '</span>';
}

/** Sceau de la maison : le logo incliné (plaque, page 404). */
function schiesser_mq_sceau() {
	return '<span class="x-seal" aria-hidden="true">' . schiesser_logo_svg( 'droit' ) . '</span>';
}

/** En-tête de section : N° ——— / titre / note. */
function schiesser_mq_entete( $a ) {
	$titre  = trim( wp_strip_all_tags( (string) ( $a['titre'] ?? '' ) ) );
	$numero = trim( (string) ( $a['numero'] ?? '' ) );
	if ( '' === $titre && '' === $numero ) {
		return '';
	}
	$html = '<div class="sec-head rv"><span class="idx' . ( '' === $numero ? ' idx--vide' : '' ) . '"><i class="x-diamond"></i>' . esc_html( $numero ) . '</span>';
	if ( '' !== trim( wp_strip_all_tags( (string) ( $a['surtitreSection'] ?? '' ) ) ) ) { // petit titre au-dessus du titre (design 1.0)
		$html .= '<p class="lbl">' . schiesser_mq_riche( $a['surtitreSection'] ) . '</p>';
	}
	if ( '' !== $titre ) {
		$html .= '<h2>' . schiesser_kses_titre( $a['titre'] ) . '</h2>';
	}
	if ( '' !== trim( (string) ( $a['note'] ?? '' ) ) ) {
		$html .= '<p class="note">' . schiesser_kses_titre( $a['note'] ) . '</p>';
	}
	return $html . '</div>';
}

/**
 * Section complète de la maquette : <section class="sec …"><div class="wrap"> en-tête + contenu.
 *
 * @param array  $a       Réglages du bloc (fond, ancre, numéro, titre, note, filigrane).
 * @param string $contenu HTML du contenu.
 * @param string $classes Classes supplémentaires de la section.
 */
function schiesser_mq_section( $a, $contenu, $classes = '' ) {
	if ( ! empty( $a['apercu'] ) ) {
		return $contenu; // aperçu dans l'éditeur : l'en-tête y est déjà modifiable
	}
	$fonds  = schiesser_mq_fonds();
	$fond   = isset( $fonds[ $a['fond'] ?? '' ] ) ? $a['fond'] : 'papier';
	$attrs  = array( 'class' => trim( 'sec ' . $fonds[ $fond ] . ' ' . $classes ) );
	$ancre  = sanitize_title( $a['ancre'] ?? '' );
	if ( '' !== $ancre ) {
		$attrs['id'] = $ancre;
	}
	$marque = ( 'sombre' === $fond && ! empty( $a['marque'] ) ) ? schiesser_mq_marque() : '';
	return '<section ' . get_block_wrapper_attributes( $attrs ) . '>' . $marque . '<div class="wrap">' . schiesser_mq_entete( $a ) . $contenu . '</div></section>';
}

/** Bouton de la maquette : btn-kir (vert), btn-line (contour), btn-solid (crème), btn-ghost (contour clair). */
function schiesser_mq_bouton( $texte, $lien, $classe = 'btn-line', $fleche = false ) {
	$texte = trim( wp_strip_all_tags( (string) schiesser_t( (string) $texte ) ) );
	if ( '' === $texte ) {
		return '';
	}
	$lien    = (string) $lien;
	$pdf     = '#karte-pdf' === $lien && function_exists( 'schiesser_url_carte_pdf' ); // lien spécial : le PDF de la carte du Tea Room
	$lien    = $pdf ? schiesser_url_carte_pdf() : $lien;
	$externe = $pdf || ( 0 === strpos( $lien, 'http' ) && false === strpos( $lien, (string) wp_parse_url( home_url(), PHP_URL_HOST ) ) );
	return '<a href="' . esc_url( $lien ?: '#' ) . '" class="btn ' . esc_attr( $classe ) . '"' . ( $externe ? ' target="_blank" rel="noopener"' : '' ) . '>'
		. ( $fleche ? '<span>' . esc_html( $texte ) . '</span> <span class="a" aria-hidden="true">→</span>' : esc_html( $texte ) )
		. '</a>';
}

/** Lien de courriel, d'itinéraire et de carte à partir des Réglages maison. */
function schiesser_mq_liens_maison() {
	$email = schiesser_reglage( 'email' );
	$adr   = trim( implode( ' ', array_filter( array( schiesser_reglage( 'nom_etablissement' ), schiesser_reglage( 'rue' ), schiesser_reglage( 'code_postal' ), schiesser_reglage( 'ville' ) ) ) ) );
	return array(
		'email'      => $email ? 'mailto:' . $email : '',
		'itineraire' => schiesser_mq_itineraire(),
		'carte'      => schiesser_reglage( 'lien_maps' ) ?: 'https://www.google.com/maps/search/?api=1&query=' . rawurlencode( $adr ),
	);
}

/**
 * Itinéraire Google Maps. Sans départ, Google part de la position du visiteur ; sans arrivée,
 * on va à la fiche Google de la maison (nom et adresse, la position seulement à défaut d'adresse).
 *
 * @param string $depart  Lieu de départ (« Basel SBB »…).
 * @param string $mode    transit, walking, driving ou bicycling ; vide : au choix de Google.
 * @param string $arrivee Lieu d'arrivée (« Parkhaus Storchen, Basel »…).
 */
function schiesser_mq_itineraire( $depart = '', $mode = '', $arrivee = '' ) {
	if ( '' === $arrivee ) {
		$lat     = schiesser_reglage( 'latitude' );
		$lng     = schiesser_reglage( 'longitude' );
		$arrivee = trim( implode( ' ', array_filter( array( schiesser_reglage( 'nom_etablissement' ), schiesser_reglage( 'rue' ), schiesser_reglage( 'code_postal' ), schiesser_reglage( 'ville' ) ) ) ) )
			?: ( ( is_numeric( $lat ) && is_numeric( $lng ) ) ? $lat . ',' . $lng : '' );
	}
	return 'https://www.google.com/maps/dir/?api=1'
		. ( '' !== $depart ? '&origin=' . rawurlencode( $depart ) : '' )
		. '&destination=' . rawurlencode( $arrivee )
		. ( in_array( $mode, array( 'transit', 'walking', 'driving', 'bicycling' ), true ) ? '&travelmode=' . $mode : '' );
}

/**
 * Itinéraire d'un point de départ du bloc « Composez votre trajet » : départ, moyen de transport et
 * arrivée réglés dans le bloc, sinon déduits du pictogramme (voiture, marche, sinon transports publics)
 * et du nom du départ suivi de la ville. En voiture, sans départ réglé, Google part de la position du visiteur.
 */
function schiesser_mq_itineraire_trajet( $e ) {
	$modes = array( 'marche' => 'walking', 'voiture' => 'driving' );
	$mode  = ( $e['mode'] ?? '' ) ?: ( $modes[ $e['icone'] ?? '' ] ?? 'transit' );
	$depart = schiesser_texte_brut( (string) ( $e['origine'] ?? '' ) );
	if ( '' === $depart && 'driving' !== $mode ) {
		$depart = schiesser_mq_brut( $e['depart'] ?? '' );
		$ville  = (string) schiesser_reglage( 'ville' );
		if ( '' !== $depart && '' !== $ville && false === mb_stripos( $depart, $ville ) ) {
			$depart .= ', ' . $ville;
		}
	}
	return schiesser_mq_itineraire( $depart, $mode, schiesser_texte_brut( (string) ( $e['arrivee'] ?? '' ) ) );
}

/**
 * État d'ouverture actuel (heure de la boutique) : ouvert ou non, compte à rebours.
 *
 * @return array{ouvert:bool, texte:string, duree:string, aujourdhui:string, demain:string, fermeture:string}
 */
function schiesser_mq_etat() {
	static $memo = null;
	if ( null !== $memo ) {
		return $memo;
	}
	$now  = current_datetime();
	$heure = (int) $now->format( 'G' ) + (int) $now->format( 'i' ) / 60;
	// Horaires des 8 prochains jours, jours fériés et dates exceptionnelles compris (inc/horaires.php).
	$h = array();
	for ( $k = 0; $k <= 7; $k++ ) {
		$h[ $k ] = schiesser_horaires_date( $now->modify( '+' . $k . ' days' )->format( 'Y-m-d' ) );
	}
	$jour = 0;
	$part = schiesser_jour_particulier( $now->format( 'Y-m-d' ) );
	$fmt  = function ( $x ) {
		return schiesser_uhr( schiesser_heure_hhmm( $x ), false ); // « 7.30 », « 7 h 30 », « 7:30 »
	};
	$plage  = $h[ $jour ] ?? null;
	$ouvert = $plage && $heure >= $plage[0] && $heure < $plage[1];
	if ( $ouvert ) {
		$minutes = (int) round( ( $plage[1] - $heure ) * 60 );
		$texte   = schiesser_t( 'Schliesst in' );
	} else {
		$minutes = null;
		if ( $plage && $heure < $plage[0] ) {
			$minutes = (int) round( ( $plage[0] - $heure ) * 60 );
		} else {
			for ( $k = 1; $k <= 7; $k++ ) {
				$suivant = $h[ $k ] ?? null;
				if ( $suivant ) {
					$minutes = (int) round( ( 24 - $heure + 24 * ( $k - 1 ) + $suivant[0] ) * 60 );
					break;
				}
			}
		}
		$texte = schiesser_t( 'Öffnet in' );
	}
	$duree = '';
	if ( null !== $minutes ) {
		$hh    = intdiv( $minutes, 60 );
		$duree = $hh ? $hh . ' ' . schiesser_t( 'Std.' ) . ' ' . sprintf( '%02d', $minutes % 60 ) . ' ' . schiesser_t( 'Min.' ) : ( $minutes % 60 ) . ' ' . schiesser_t( 'Min.' );
	}
	$demain = $h[1] ?? null;
	return $memo = array(
		'ouvert'     => (bool) $ouvert,
		'texte'      => $texte,
		'duree'      => $duree,
		'aujourdhui' => ( $plage ? $fmt( $plage[0] ) . '–' . schiesser_uhr( schiesser_heure_hhmm( $plage[1] ) ) : schiesser_t( 'Heute geschlossen' ) ) . ( $part ? ' · ' . $part['motif'] : '' ),
		'motif'      => $part ? $part['motif'] : '',
		'demain'     => schiesser_t( 'Morgen' ) . ' · ' . ( $demain ? $fmt( $demain[0] ) . '–' . schiesser_uhr( schiesser_heure_hhmm( $demain[1] ) ) : schiesser_t( 'geschlossen' ) ),
		'fermeture'  => $plage ? schiesser_uhr( schiesser_heure_hhmm( $plage[1] ) ) : '',
		'plage'      => $plage ? $fmt( $plage[0] ) . '–' . schiesser_uhr( schiesser_heure_hhmm( $plage[1] ) ) : '',
	);
}

/** « Geöffnet bis 18.30 Uhr » / « Geschlossen » (fiche de l'accueil). */
function schiesser_mq_etat_court() {
	$e = schiesser_mq_etat();
	return $e['ouvert'] ? schiesser_tf( 'Geöffnet bis %s', $e['fermeture'] ) : schiesser_t( 'Geschlossen' );
}

/** « Geöffnet · 7.30–18.30 Uhr » (carte, tableau des horaires). */
function schiesser_mq_etat_plage() {
	$e = schiesser_mq_etat();
	return schiesser_t( $e['ouvert'] ? 'Geöffnet' : 'Geschlossen' ) . ( $e['plage'] ? ' · ' . $e['plage'] : '' );
}

/**
 * Valeur d'une ligne d'information : saisie, ou automatique depuis les Réglages maison.
 *
 * @return array{0:string,1:string} [ valeur HTML, détail HTML ]
 */
function schiesser_mq_ligne_valeurs( $a, $contexte = '' ) {
	$tel    = schiesser_reglage( 'telephone' );
	$email  = schiesser_reglage( 'email' );
	$adr    = schiesser_adresse_lignes();
	$detail = trim( (string) ( $a['detail'] ?? '' ) ) !== '' ? schiesser_mq_texte( $a['detail'] ) : '';
	$lien_t = $tel ? '<a href="' . esc_url( schiesser_lien_tel() ) . '">' . esc_html( $tel ) . '</a>' : '';
	$lien_e = $email ? '<a href="' . esc_url( 'mailto:' . $email ) . '">' . esc_html( $email ) . '</a>' : '';
	switch ( $a['auto'] ?? '' ) {
		case 'adresse':
			return array( esc_html( $adr[0] ), $detail ?: esc_html( $adr[1] ) );
		case 'adresse-ligne':
			return array( esc_html( implode( ', ', array_filter( array( $adr[0], trim( schiesser_reglage( 'code_postal' ) . ' ' . schiesser_reglage( 'ville' ) ) ) ) ) ), $detail );
		case 'horaires':
			$etat = 'vinfo' === $contexte
				? '<span class="live js-live-court' . ( schiesser_mq_etat()['ouvert'] ? '' : ' shut' ) . '" data-nosnippet>' . esc_html( schiesser_mq_etat_court() ) . '</span>'
				: '<span class="js-aujourdhui" data-nosnippet>' . esc_html( schiesser_mq_etat()['aujourdhui'] ) . '</span> ';
			return array( $etat, $detail ?: esc_html( schiesser_horaires_resume() ) );
		case 'contact':
			return array( $lien_t, $detail ?: $lien_e );
		case 'telephone':
			return array( $lien_t, $detail );
		case 'email':
			return array( $lien_e, $detail );
	}
	$valeur = schiesser_mq_texte( $a['valeur'] ?? '' );
	if ( ! empty( $a['lien'] ) && '' !== $valeur ) {
		$valeur = '<a href="' . esc_url( $a['lien'] ) . '">' . wp_strip_all_tags( $valeur ) . '</a>';
	}
	return array( $valeur, $detail );
}

/* ------------------------------------------------------------------ */
/* Pictogrammes                                                        */
/* ------------------------------------------------------------------ */

/** Pictogrammes de la maquette (tracés SVG) : nom => [ libellé, tracé ]. */
function schiesser_mq_pictos() {
	return array(
		'conservation'  => array( 'Conservation', '<path d="M12 3v18M5 8l7-5 7 5v8l-7 5-7-5z"/>' ),
		'avion'         => array( 'Voyage, avion', '<path d="M10 20l2-5 2 5 1.5-1-1-5.5 6-2.5a1.6 1.6 0 000-3l-6 2.5-4-4.5-1.5.6 2 4.6-3.5 1.4-2-1.6-1.2.6 2 3 3 1"/>' ),
		'gateau'        => array( 'Gâteau', '<path d="M4 20h16M4 20v-6a2 2 0 012-2h12a2 2 0 012 2v6M8 12V9M12 12V9M16 12V9"/>' ),
		'coffret'       => array( 'Coffret, cadeau', '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M8 6V4h8v2M3 11h18"/>' ),
		'paiement'      => array( 'Paiement', '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M2.5 10h19"/>' ),
		'horloge'       => array( 'Horloge', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' ),
		'langues'       => array( 'Langues', '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18"/>' ),
		'accessibilite' => array( 'Accessibilité', '<circle cx="12" cy="12" r="9"/><path d="M9 12h6M12 9v6"/>' ),
		'emporter'      => array( 'À emporter', '<path d="M6 3h12v5a6 6 0 01-12 0zM9 14h6M12 14v5M9 21h6"/>' ),
		'repere'        => array( 'Repère, lieu', '<path d="M12 21s-7-4.5-7-10a7 7 0 0114 0c0 5.5-7 10-7 10z"/><circle cx="12" cy="11" r="2.5"/>' ),
		'train'         => array( 'Train', '<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M4 11h16M7 20l2-4M17 20l-2-4"/>' ),
		'tram'          => array( 'Tram', '<rect x="5" y="3" width="14" height="14" rx="2"/><path d="M5 9h14M8 17l-2 4M16 17l2 4M9 21h6"/>' ),
		'marche'        => array( 'Marche', '<circle cx="13" cy="4" r="1.8"/><path d="M11 21l1.5-6-3-2.5 1-4.5 3.5 2 3 1M9.5 12.5L7 16M15.5 15l1.5 6"/>' ),
		'voiture'       => array( 'Voiture', '<path d="M5 17h14M4 13l1.6-4.4A2 2 0 017.5 7h9a2 2 0 011.9 1.6L20 13v4a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1H7v1a1 1 0 01-1 1H5a1 1 0 01-1-1z"/>' ),
		'bus'           => array( 'Bus', '<rect x="4" y="4" width="16" height="13" rx="2"/><path d="M4 11h16M7 21l1.5-4M17 21l-1.5-4"/>' ),
		'boutique'      => array( 'Boutique', '<path d="M4 9h16v10a1 1 0 01-1 1H5a1 1 0 01-1-1zM4 9l1.5-5h13L20 9M9 20v-6h6v6"/>' ),
	);
}

function schiesser_mq_picto( $nom ) {
	$p = schiesser_mq_pictos();
	$t = $p[ $nom ][1] ?? $p['horloge'][1];
	return '<svg viewBox="0 0 24 24" aria-hidden="true">' . $t . '</svg>';
}

/** Affluence par défaut (maquette) : jour => 11 valeurs de 0 à 100, de 8 h à 18 h. */
function schiesser_mq_affluence_defaut() {
	return array(
		'1' => array( 30, 50, 40, 55, 68, 60, 72, 66, 52, 40, 26 ),
		'2' => array( 32, 52, 42, 56, 70, 62, 74, 68, 54, 42, 28 ),
		'3' => array( 34, 54, 44, 58, 72, 64, 76, 70, 56, 44, 30 ),
		'4' => array( 36, 56, 46, 60, 74, 66, 78, 72, 58, 46, 32 ),
		'5' => array( 40, 62, 50, 66, 80, 72, 86, 80, 64, 52, 36 ),
		'6' => array( 45, 70, 60, 78, 88, 82, 95, 90, 74, 58, 0 ),
		'0' => array( 0, 0, 35, 48, 60, 66, 72, 62, 48, 0, 0 ),
	);
}

/* ------------------------------------------------------------------ */
/* Rendu des bandeaux                                                  */
/* ------------------------------------------------------------------ */

function schiesser_mq_rendu_bandeau_live( $a ) {
	$e    = schiesser_mq_etat();
	$html = '<section ' . get_block_wrapper_attributes( array( 'class' => 'live' ) ) . '><div class="wrap">';
	$html .= '<div class="lv-main" data-nosnippet><span class="lv-dot js-lv-dot' . ( $e['ouvert'] ? '' : ' shut' ) . '"></span>'
		. '<span class="lv-state js-lv-etat">' . esc_html( schiesser_t( $e['ouvert'] ? 'Geöffnet' : 'Geschlossen' ) ) . '</span>'
		. '<span class="lv-count js-lv-compte">' . esc_html( $e['texte'] ) . ' <b>' . esc_html( $e['duree'] ) . '</b></span></div>';
	foreach ( array( 1, 2 ) as $n ) {
		$auto = $a[ 'c' . $n . 'Auto' ] ?? '';
		if ( 'aujourdhui' === $auto ) {
			$valeur = '<span class="js-aujourdhui" data-nosnippet>' . esc_html( $e['aujourdhui'] ) . '</span>';
			$detail = '<span class="js-demain" data-nosnippet>' . esc_html( $e['demain'] ) . '</span>';
		} else {
			list( $valeur, $detail ) = schiesser_mq_ligne_valeurs( array(
				'valeur' => $a[ 'c' . $n . 'Valeur' ] ?? '',
				'detail' => $a[ 'c' . $n . 'Detail' ] ?? '',
				'lien'   => $a[ 'c' . $n . 'Lien' ] ?? '',
				'auto'   => $auto,
			) );
		}
		if ( '' === trim( wp_strip_all_tags( $a[ 'c' . $n . 'Libelle' ] ?? '' ) ) && '' === $valeur ) {
			continue;
		}
		$html .= '<div class="lv-cell"><div class="k">' . schiesser_mq_riche( $a[ 'c' . $n . 'Libelle' ] ?? '' ) . '</div><div class="v">' . $valeur . ( $detail ? '<small>' . $detail . '</small>' : '' ) . '</div></div>';
	}
	return $html . '</div></section>';
}

function schiesser_mq_rendu_vitrine_jour( $a ) {
	$produits = array_values( array_filter( array_map( 'trim', (array) schiesser_reglage( 'vitrine' ) ) ) );
	if ( ! $produits ) {
		return '';
	}
	$jours = schiesser_jours_site();
	$html  = '<div ' . get_block_wrapper_attributes( array( 'class' => 'vband' ) ) . '><div class="wrap">';
	$html .= '<div class="vt"><span class="dot"></span><b>' . schiesser_mq_riche( $a['titre'] ) . '</b></div><ul>';
	foreach ( $produits as $i => $p ) {
		$html .= '<li><b>' . schiesser_mq_num( $i + 1 ) . '</b>' . esc_html( $p ) . '</li>';
	}
	$html .= '</ul><div class="vday js-jour" data-nosnippet>' . esc_html( $jours[ (int) current_datetime()->format( 'w' ) ] ?? '' ) . '</div>';
	return $html . '</div></div>';
}

function schiesser_mq_rendu_chiffres( $a, $content, $block ) {
	$items = '';
	foreach ( schiesser_mq_enfants( $block ) as $c ) {
		$items .= '<div class="sb"><div class="n">' . esc_html( schiesser_mq_brut( $c->attributes['valeur'] ) ) . '</div><div class="l">' . schiesser_mq_riche( $c->attributes['libelle'] ) . '</div></div>';
	}
	return $items ? '<div ' . get_block_wrapper_attributes( array( 'class' => 'sband x-dia' ) ) . '><div class="wrap">' . $items . '</div></div>' : '';
}

function schiesser_mq_rendu_plaque( $a ) {
	return '<section ' . get_block_wrapper_attributes( array( 'class' => 'sec-plate' ) ) . '><div class="wrap"><div class="x-plate rv">'
		. '<div class="rule">' . schiesser_mq_sceau() . '</div>'
		. '<div class="n">' . esc_html( schiesser_mq_brut( $a['nombre'] ) ) . '</div>'
		. '<div class="l">' . schiesser_mq_riche( $a['libelle'] ) . '</div>'
		. ( '' !== trim( $a['dates'] ) ? '<div class="d">' . schiesser_mq_riche( $a['dates'] ) . '</div>' : '' )
		. ( '' !== trim( $a['texte'] ) ? '<p>' . schiesser_mq_texte( $a['texte'] ) . '</p>' : '' )
		. '</div></div></section>';
}

function schiesser_mq_rendu_separateur() {
	return '<div ' . get_block_wrapper_attributes( array( 'class' => 'wrap' ) ) . ' aria-hidden="true"><div class="x-sep"><i class="x-diamond"></i><i class="x-diamond"></i><i class="x-diamond"></i></div></div>';
}

function schiesser_mq_rendu_appel( $a ) {
	$attrs = array( 'class' => 'cta' );
	$ancre = sanitize_title( $a['ancre'] ?? '' );
	if ( $ancre ) {
		$attrs['id'] = $ancre;
	}
	$html = '<section ' . get_block_wrapper_attributes( $attrs ) . '><div class="wrap">';
	if ( '' !== trim( $a['surtitre'] ) ) {
		$html .= '<p class="eyebrow">' . schiesser_mq_riche( $a['surtitre'] ) . '</p>';
	}
	$html .= '<h2>' . schiesser_kses_titre( $a['titre'] ) . '</h2>';
	if ( '' !== trim( $a['texte'] ) ) {
		$html .= '<p>' . schiesser_mq_texte( $a['texte'] ) . '</p>';
	}
	$b = schiesser_mq_bouton( $a['b1Texte'], $a['b1Lien'], 'btn-solid', true ) . schiesser_mq_bouton( $a['b2Texte'], $a['b2Lien'], 'btn-ghost' );
	if ( $b ) {
		$html .= '<div class="cta-actions">' . $b . '</div>';
	}
	return $html . '</div></section>';
}

/* ------------------------------------------------------------------ */
/* Rendu des sections : accueil                                        */
/* ------------------------------------------------------------------ */

/**
 * Produits du catalogue : la sélection faite dans le bloc (dans cet ordre),
 * sinon les premiers produits du menu Produits. Un produit transféré dans
 * WooCommerce est remplacé par sa fiche WooCommerce.
 */
function schiesser_mq_produits_catalogue( $a ) {
	$ids = array_filter( array_map( 'intval', explode( ',', (string) ( $a['produits'] ?? '' ) ) ) );
	if ( ! $ids ) {
		return function_exists( 'schiesser_liste_produits' ) ? schiesser_liste_produits( ( $a['source'] ?? '' ) ?: 'auto', max( 0, (int) ( $a['limite'] ?? 6 ) ) ) : array();
	}
	$woo   = function_exists( 'schiesser_woo_actif' ) && schiesser_woo_actif() && function_exists( 'wc_get_product' );
	$liste = array();
	foreach ( array_unique( $ids ) as $id ) {
		$post = get_post( $id );
		if ( ! $post ) {
			continue;
		}
		if ( SCHIESSER_PRODUIT === $post->post_type ) {
			$wc = $woo ? wc_get_product( (int) get_post_meta( $id, '_schiesser_wc_id', true ) ) : null;
			if ( $wc && 'publish' === $wc->get_status() ) {
				$liste[] = schiesser_donnees_produit_wc( $wc );
			} elseif ( 'publish' === $post->post_status ) {
				$liste[] = schiesser_donnees_produit( $post );
			}
		} elseif ( 'product' === $post->post_type && $woo && 'publish' === $post->post_status ) {
			$wc = wc_get_product( $id );
			if ( $wc ) {
				$liste[] = schiesser_donnees_produit_wc( $wc );
			}
		}
	}
	// Aucun des produits choisis n'est disponible (supprimés, dépubliés…) : le catalogue reprend les premiers produits.
	if ( ! $liste && function_exists( 'schiesser_liste_produits' ) ) {
		$liste = schiesser_liste_produits( ( $a['source'] ?? '' ) ?: 'auto', max( 0, (int) ( $a['limite'] ?? 6 ) ) );
	}
	return $liste;
}

function schiesser_mq_rendu_catalogue( $a ) {
	// Liste pas encore en ligne (inc/lancement.php) : les spécialités restent présentées, avec la photo
	// de leur catégorie si besoin ; elles mènent à la page Confiserie au lieu des fiches pas encore publiques.
	$en_preparation = empty( $a['apercu'] ) && function_exists( 'schiesser_boutique_prete' ) && ! schiesser_boutique_prete();
	$vers_confiserie = $en_preparation ? schiesser_url_page( 'boutique', 'sortiment' ) : '';
	$produits = array_values( schiesser_mq_produits_catalogue( $a ) );
	if ( ! $produits ) {
		return '';
	}
	$lignes = '';
	$images = '';
	foreach ( $produits as $i => $p ) {
		$no       = schiesser_mq_num( $i + 1 );
		$accroche = trim( (string) ( $p['accroche'] ?? '' ) ) ?: (string) $p['categorie'];
		$photo    = function_exists( 'schiesser_photo_produit_ou_categorie' ) ? schiesser_photo_produit_ou_categorie( $p ) : (int) $p['image_id'];
		$vignette = $photo ? wp_get_attachment_image( $photo, 'medium_large', false, array( 'alt' => '', 'loading' => 'lazy', 'decoding' => 'async' ) ) : '';
		$lignes  .= '<a class="cat-row" data-img="' . $i . '" data-nom="' . esc_attr( $p['nom'] ) . '" data-no="' . esc_attr( schiesser_t( 'Nr.' ) ) . ' ' . esc_attr( $no ) . '" href="' . esc_url( $vers_confiserie ?: $p['url'] ) . '">'
			. '<span class="n">' . esc_html( $no ) . '</span>'
			. '<span class="nm">' . esc_html( $p['nom'] ) . ( $accroche ? '<small>' . esc_html( $accroche ) . '</small>' : '' ) . '</span>'
			. '<span class="go" aria-hidden="true">→</span>'
			. '<span class="cat-thumb ph" data-label="' . esc_attr( $p['nom'] ) . '">' . $vignette . '</span></a>';
		if ( $photo ) {
			$images .= wp_get_attachment_image( $photo, 'large', false, array(
				'loading'  => 'lazy',
				'decoding' => 'async',
				'data-i'   => (string) $i,
				'class'    => 0 === $i ? 'on' : '',
				'sizes'    => '(min-width: 900px) 440px, 100vw',
			) );
		}
	}
	$premier = $produits[0];
	$suite   = $en_preparation
		? '<p class="cat-suite"><span class="cat-suite-k">' . esc_html( schiesser_t( 'Produktliste folgt in Kürze' ) ) . '</span> ' . esc_html( schiesser_t( 'Alle Spezialitäten finden Sie schon heute an der Theke am Marktplatz.' ) ) . ' <a href="' . esc_url( schiesser_url_page( 'boutique' ) ) . '">' . esc_html( schiesser_t( 'Zum ganzen Sortiment' ) ) . '</a></p>'
		: '';
	$contenu = '<div class="cat"><div class="cat-list rv">' . $lignes . $suite . '</div>'
		. '<div class="cat-preview" aria-hidden="true"><div class="pv ph" data-label="' . esc_attr( schiesser_t( 'Vorschau' ) ) . '">' . $images . '</div>'
		. '<div class="cap"><span class="cap-nom js-cap-nom">' . esc_html( $premier['nom'] ) . '</span><span class="cap-no js-cap-no">' . esc_html( schiesser_t( 'Nr.' ) ) . ' 01</span></div></div></div>';
	return schiesser_mq_section( $a, $contenu );
}

function schiesser_mq_rendu_etages( $a, $content, $block ) {
	static $n = 0;
	$cartes   = '';
	$fenetres = '';
	foreach ( schiesser_mq_enfants( $block ) as $c ) {
		$e       = $c->attributes;
		$lien    = trim( (string) $e['lienUrl'] );
		$fenetre = schiesser_mq_fenetre_contenu( $c );
		$fc      = ( '' !== trim( $e['surtitre'] ) ? '<span class="x-lv">' . schiesser_mq_riche( $e['surtitre'] ) . '</span>' : '' )
			. '<span class="x-ft">' . schiesser_mq_riche( $e['titre'] ) . '</span>'
			. ( '' !== trim( $e['texte'] ) ? '<span class="x-fd">' . schiesser_mq_riche( $e['texte'] ) . '</span>' : '' );
		$image   = schiesser_mq_image( $e, 'image', 'large', array( 'sizes' => '(min-width: 820px) 50vw, 100vw' ) );
		$num     = '<span class="x-num" aria-hidden="true">' . esc_html( schiesser_mq_brut( $e['numero'] ) ) . '</span>';
		if ( '' !== $fenetre ) {
			// Carte avec fenêtre : un clic ouvre les informations détaillées, le lien devient le bouton de la fenêtre.
			$id       = 'x-fen-' . ( ++$n );
			$ouvrir   = trim( wp_strip_all_tags( (string) $e['ouvrirTexte'] ) ) ? schiesser_mq_riche( $e['ouvrirTexte'] ) : esc_html( schiesser_t( 'Mehr erfahren' ) );
			$cartes  .= '<button type="button" class="x-floor x-floor--fen js-fenetre" aria-haspopup="dialog" aria-controls="' . esc_attr( $id ) . '">'
				. $image . $num . '<span class="x-fc">' . $fc . '<span class="x-fb"><span>' . $ouvrir . '</span> <span aria-hidden="true">+</span></span></span></button>';
			$fenetres .= '<dialog class="x-fen" id="' . esc_attr( $id ) . '" aria-labelledby="' . esc_attr( $id ) . '-t">'
				. '<div class="x-fen-boite">'
				. '<button type="button" class="x-fen-x js-fenetre-fermer" aria-label="' . esc_attr( schiesser_t( 'Schliessen' ) ) . '"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg></button>'
				// Photo de la fenêtre (verticale de préférence) ; sans elle, celle de la carte.
				. '<div class="x-fen-im">' . schiesser_mq_image( $e, ( ! empty( $e['fenetreId'] ) || '' !== trim( (string) $e['fenetreUrl'] ) ) ? 'fenetre' : 'image', 'large', array( 'sizes' => '(min-width: 900px) 420px, 100vw', 'loading' => 'lazy' ) ) . '</div>'
				. '<div class="x-fen-tx">'
				. ( '' !== trim( $e['surtitre'] ) ? '<p class="x-fen-k">' . schiesser_mq_riche( $e['surtitre'] ) . '</p>' : '' )
				. '<h3 class="x-fen-t" id="' . esc_attr( $id ) . '-t">' . schiesser_mq_riche( $e['titre'] ) . '</h3>'
				. '<div class="x-fen-corps">' . $fenetre . '</div>'
				. ( '' !== trim( (string) $e['lienTexte'] ) && $lien ? '<div class="x-fen-cta">' . schiesser_mq_bouton( $e['lienTexte'], $lien, 'btn-kir', true ) . '</div>' : '' )
				. '</div></div></dialog>';
			continue;
		}
		$tag     = $lien ? 'a' : 'div';
		$cartes .= '<' . $tag . ' class="x-floor"' . ( $lien ? ' href="' . esc_url( $lien ) . '"' : '' ) . '>'
			. $image . $num . '<span class="x-fc">' . $fc
			. ( '' !== trim( $e['lienTexte'] ) ? '<span class="x-fb"><span>' . schiesser_mq_riche( $e['lienTexte'] ) . '</span> <span aria-hidden="true">→</span></span>' : '' )
			. '</span></' . $tag . '>';
	}
	return schiesser_mq_section( $a, '<div class="x-floors rv">' . $cartes . '</div>' . $fenetres );
}

/**
 * Contenu de la fenêtre d'une carte « étage » : les blocs ajoutés sous la carte dans l'éditeur
 * (paragraphes, intertitres, listes, lignes d'information). Vide : la carte reste un simple lien.
 */
function schiesser_mq_fenetre_contenu( $carte ) {
	$html   = '';
	$lignes = '';
	foreach ( schiesser_mq_enfants( $carte ) as $b ) {
		if ( 'schiesser/ligne' === $b->name ) {
			$l = $b->attributes;
			if ( ! schiesser_bloc_visible( $l ) ) {
				continue;
			}
			list( $v, $d ) = schiesser_mq_ligne_valeurs( $l, 'vn' );
			$lignes .= '<div class="vn-row"><span class="k">' . schiesser_mq_riche( $l['libelle'] ) . '</span><span class="v">' . $v . ( $d ? '<small>' . $d . '</small>' : '' ) . '</span></div>';
			continue;
		}
		if ( $lignes ) {
			$html  .= '<div class="vn-rows">' . $lignes . '</div>';
			$lignes = '';
		}
		$rendu = $b->render();
		if ( '' !== trim( wp_strip_all_tags( $rendu ) ) ) {
			$html .= $rendu; // un paragraphe laissé vide n'ouvre pas de fenêtre
		}
	}
	if ( $lignes ) {
		$html .= '<div class="vn-rows">' . $lignes . '</div>';
	}
	return trim( $html );
}

function schiesser_mq_rendu_savoir_faire( $a, $content, $block ) {
	$etapes = schiesser_mq_enfants( $block );
	if ( ! $etapes ) {
		return '';
	}
	$pile  = '';
	$liste = '';
	foreach ( $etapes as $i => $c ) {
		$e      = $c->attributes;
		$pile  .= schiesser_mq_image( $e, 'image', 'large', array( 'data-s' => (string) $i, 'class' => 0 === $i ? 'on' : '', 'sizes' => '(min-width: 900px) 50vw, 100vw' ) );
		$liste .= '<div class="cstep' . ( 0 === $i ? ' active' : '' ) . '" data-s="' . $i . '"><div class="cn">' . schiesser_mq_num( $i + 1 ) . '</div>'
			. '<h3>' . schiesser_mq_riche( $e['titre'] ) . '</h3>'
			. ( '' !== trim( $e['texte'] ) ? '<p>' . schiesser_mq_texte( $e['texte'] ) . '</p>' : '' )
			. ( schiesser_mq_a_image( $e ) ? '<div class="cthumb ph" data-label="' . esc_attr( schiesser_mq_brut( $e['titre'] ) ) . '">' . schiesser_mq_image( $e, 'image', 'medium_large' ) . '</div>' : '' )
			. '</div>';
	}
	$contenu = '<div class="craft-grid"><div class="craft-media" aria-hidden="true"><div class="cm-stack ph" data-label="' . esc_attr( schiesser_t( 'Backstube' ) ) . '">' . $pile . '</div>'
		. '<div class="cm-num"><span class="cm-n js-cm-num">01</span> / ' . schiesser_mq_num( count( $etapes ) ) . '</div></div>'
		. '<div class="craft-steps">' . $liste . '</div></div>';
	return schiesser_mq_section( $a, $contenu );
}

function schiesser_mq_rendu_frise( $a, $content, $block ) {
	$dates = schiesser_mq_enfants( $block );
	if ( ! $dates ) {
		return '';
	}
	$attrs = array( 'class' => 'tl' );
	$ancre = sanitize_title( $a['ancre'] ?? '' );
	if ( $ancre ) {
		$attrs['id'] = $ancre;
	}
	$tete = schiesser_mq_entete( $a );

	if ( 'onglets' !== $a['affichage'] ) {
		$cartes = '';
		foreach ( $dates as $c ) {
			$e       = $c->attributes;
			$cartes .= '<div class="tl-card ph" data-label="' . esc_attr( schiesser_mq_brut( $e['annee'] ) ) . '">'
				. schiesser_mq_image( $e, 'image', 'medium_large' )
				. '<div class="tc"><div class="ty">' . schiesser_mq_annee( $e['annee'] ) . '</div>'
				. '<div class="tt">' . schiesser_mq_riche( $e['titre'] ) . '</div>'
				. ( '' !== trim( $e['texte'] ) ? '<div class="tx">' . schiesser_mq_texte( $e['texte'] ) . '</div>' : '' )
				. '</div></div>';
		}
		return '<section ' . get_block_wrapper_attributes( $attrs ) . '><div class="sec wrap tl-sec">' . $tete
			. '<div class="tl-scroll rv js-tl-scroll" tabindex="0" role="region" aria-label="' . esc_attr( wp_strip_all_tags( schiesser_mq_brut( $a['titre'] ) ) ?: schiesser_t( 'Zeitleiste' ) ) . '">' . $cartes . '</div>'
			. '<div class="tl-hint"><span>' . esc_html( schiesser_mq_brut( $a['indication'] ) ) . '</span><div class="tl-arrows"><button type="button" class="js-tl-prec" aria-label="' . esc_attr( schiesser_t( 'Vorherige Epoche' ) ) . '">←</button><button type="button" class="js-tl-suiv" aria-label="' . esc_attr( schiesser_t( 'Nächste Epoche' ) ) . '">→</button></div></div>'
			. '</div></section>';
	}

	$images = '';
	$textes = '';
	$noeuds = '';
	foreach ( $dates as $i => $c ) {
		$e       = $c->attributes;
		$annee   = schiesser_mq_brut( $e['annee'] );
		$images .= schiesser_mq_image( $e, 'image', 'large', array( 'data-e' => (string) $i, 'class' => 0 === $i ? 'on' : '' ) );
		$textes .= '<div class="tl-txt rv' . ( $i ? ' is-off' : '' ) . '" data-e="' . $i . '"><div class="ty">' . schiesser_mq_annee( $annee ) . '</div>'
			. '<div class="tt">' . schiesser_mq_riche( $e['titre'] ) . '</div>'
			. ( '' !== trim( $e['texte'] ) ? '<div class="td">' . schiesser_mq_texte( $e['texte'] ) . '</div>' : '' )
			. ( '' !== trim( $e['retenir'] ) ? '<div class="tf"><b>' . esc_html( schiesser_mq_brut( $a['retenirLibelle'] ) ) . '</b> · <span>' . schiesser_mq_texte( $e['retenir'] ) . '</span></div>' : '' )
			. '</div>';
		$noeuds .= '<button type="button" class="tl-node' . ( 0 === $i ? ' on' : '' ) . '" data-e="' . $i . '" data-annee="' . esc_attr( $annee ) . '" aria-pressed="' . ( 0 === $i ? 'true' : 'false' ) . '">'
			. '<span class="bar"></span><span class="ny">' . esc_html( $annee ) . '</span><span class="nl">' . schiesser_mq_riche( $e['libelle'] ?: $e['titre'] ) . '</span></button>';
	}
	$premiere = schiesser_mq_brut( $dates[0]->attributes['annee'] );
	return '<section ' . get_block_wrapper_attributes( $attrs ) . '><div class="sec wrap">' . $tete
		. '<div class="tl-stage"><div class="tl-media ph rv" data-label="' . esc_attr( schiesser_t( 'Archiv' ) ) . '" aria-hidden="true">' . $images . '<span class="stamp js-tl-stamp">' . esc_html( $premiere ) . '</span></div>' . $textes . '</div>'
		. '<div class="tl-rail rv"><div class="tl-track">' . $noeuds . '</div>'
		. '<div class="tl-nav"><span class="hint">' . esc_html( schiesser_mq_brut( $a['indication'] ) ) . '</span><div class="arrows"><button type="button" class="ar js-tl-prec" aria-label="' . esc_attr( schiesser_t( 'Vorheriges Datum' ) ) . '">←</button><button type="button" class="ar js-tl-suiv" aria-label="' . esc_attr( schiesser_t( 'Nächstes Datum' ) ) . '">→</button></div></div></div>'
		. '</div></section>';
}

/** Données de la carte interactive (coordonnées des Réglages maison). */
/** Fond de carte choisi dans le bloc : Google Maps (par défaut), OpenStreetMap ou CARTO. */
function schiesser_mq_fond_carte( $a ) {
	$fond = (string) ( $a['fondCarte'] ?? 'google' );
	return in_array( $fond, array( 'google', 'osm', 'carto' ), true ) ? $fond : 'google';
}

/**
 * Adresse de la carte Google Maps intégrée (sans clé ni compte) : le code « Intégrer une carte »
 * collé dans les Réglages maison, sinon la fiche trouvée d'après le nom et l'adresse.
 */
function schiesser_mq_google_src( $zoom = 17 ) {
	$src = schiesser_reglage( 'carte_google' );
	if ( $src ) {
		return $src;
	}
	$q = implode( ', ', array_filter( array(
		schiesser_reglage( 'nom_etablissement' ) ?: get_bloginfo( 'name' ),
		schiesser_reglage( 'rue' ),
		trim( schiesser_reglage( 'code_postal' ) . ' ' . schiesser_reglage( 'ville' ) ),
	) ) );
	return 'https://www.google.com/maps?q=' . rawurlencode( $q ) . '&z=' . (int) $zoom . '&hl=' . substr( get_locale(), 0, 2 ) . '&output=embed';
}

/**
 * Carte Google Maps : cadre chargé au défilement, ou bouton « Afficher la carte »
 * si elle ne doit s'afficher qu'après un clic (Réglages maison, protection des données).
 */
function schiesser_mq_google_carte( $zoom, $liens ) {
	$nom   = schiesser_reglage( 'nom_etablissement' ) ?: get_bloginfo( 'name' );
	$src   = schiesser_mq_google_src( $zoom );
	$titre = schiesser_t( 'Google-Maps-Karte:' ) . ' ' . $nom;
	if ( schiesser_reglage( 'carte_au_clic' ) ) {
		return '<div class="gmap-consent js-gmap" data-src="' . esc_url( $src ) . '" data-titre="' . esc_attr( $titre ) . '">'
			. '<button type="button" class="btn btn-kir js-gmap-charger">' . esc_html( schiesser_t( 'Google-Maps-Karte anzeigen' ) ) . '</button>'
			. '<p>' . esc_html( schiesser_t( 'Die Karte wird von Google bereitgestellt: Beim Anzeigen wird Ihre IP-Adresse an Google übermittelt.' ) ) . '</p>'
			. '<a class="mapfallback" href="' . esc_url( $liens['carte'] ) . '" target="_blank" rel="noopener">' . esc_html( schiesser_t( 'In Google Maps öffnen' ) ) . ' →</a></div>';
	}
	return '<iframe class="gmap" src="' . esc_url( $src ) . '" title="' . esc_attr( $titre ) . '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>';
}

/** La page contient-elle une carte OpenStreetMap ou CARTO (bibliothèque Leaflet nécessaire) ? */
function schiesser_mq_page_a_leaflet( $post ) {
	foreach ( array( 'schiesser/adresse', 'schiesser/plan-horaires' ) as $nom ) {
		foreach ( schiesser_tous_les_blocs( $nom, schiesser_blocs_page( $post ) ) as $b ) {
			if ( false !== ( $b['attrs']['carte'] ?? true ) && 'google' !== schiesser_mq_fond_carte( $b['attrs'] ) ) {
				return true;
			}
		}
	}
	return false;
}

function schiesser_mq_carte_attrs( $zoom = 16, $style = 'osm' ) {
	$lat   = schiesser_reglage( 'latitude' );
	$lng   = schiesser_reglage( 'longitude' );
	$liens = schiesser_mq_liens_maison();
	if ( ! is_numeric( $lat ) || ! is_numeric( $lng ) ) {
		return ' data-lien="' . esc_url( $liens['carte'] ) . '"';
	}
	return ' data-lat="' . esc_attr( $lat ) . '" data-lng="' . esc_attr( $lng ) . '" data-zoom="' . (int) $zoom . '" data-style="' . esc_attr( $style ) . '"'
		. ' data-nom="' . esc_attr( schiesser_reglage( 'nom_etablissement' ) ?: get_bloginfo( 'name' ) ) . '" data-lien="' . esc_url( $liens['carte'] ) . '"';
}

/**
 * Logo de la maison sur un plan : autocollant dans le coin d'une carte Google (on ne peut pas y placer
 * de repère), ou modèle du repère des cartes OpenStreetMap et CARTO (lu par assets/js/maquette.js).
 */
function schiesser_mq_logo_carte( $repere = false ) {
	return $repere
		? '<template class="js-repere">' . schiesser_logo_svg( 'cartouche' ) . '</template>'
		: '<span class="map-logo" aria-hidden="true">' . schiesser_logo_svg( 'cartouche' ) . '</span>';
}

function schiesser_mq_rendu_adresse( $a, $content, $block ) {
	$liens  = schiesser_mq_liens_maison();
	$lignes = '';
	foreach ( schiesser_mq_enfants( $block ) as $c ) {
		list( $v, $d ) = schiesser_mq_ligne_valeurs( $c->attributes, 'vinfo' );
		$lignes       .= '<div class="vrow"><span class="k">' . schiesser_mq_riche( $c->attributes['libelle'] ) . '</span><span class="v">' . $v . ( $d ? '<small>' . $d . '</small>' : '' ) . '</span></div>';
	}
	$lieu    = trim( (string) $a['lieu'] ) ?: trim( schiesser_reglage( 'rue' ) . ', ' . schiesser_reglage( 'ville' ), ', ' );
	$boutons = schiesser_mq_bouton( $a['b1Texte'], $a['b1Lien'] ?: $liens['email'], 'btn-kir', true ) . schiesser_mq_bouton( $a['b2Texte'], $a['b2Lien'] ?: $liens['itineraire'], 'btn-line' );
	$fond    = schiesser_mq_fond_carte( $a );
	$secours = '<a class="mapfallback" href="' . esc_url( $liens['carte'] ) . '" target="_blank" rel="noopener">' . esc_html( schiesser_t( 'In Google Maps öffnen' ) ) . ' →</a>';
	if ( ! $a['carte'] ) {
		$carte = '<div class="vmap">' . $secours . '</div>';
	} elseif ( 'google' === $fond ) {
		$carte = '<div class="vmap vmap--google">' . schiesser_mq_google_carte( 16, $liens ) . schiesser_mq_logo_carte() . '</div>';
	} else {
		$carte = '<div class="vmap js-carte"' . schiesser_mq_carte_attrs( 16, $fond ) . '>' . $secours . schiesser_mq_logo_carte( true ) . '</div>';
	}
	// Photo facultative au-dessus de la carte (design 1.0) : vue sur l'Hôtel de Ville, avec légende.
	$photo   = schiesser_mq_a_image( $a ) ? '<figure class="visit-ph">' . schiesser_mq_image( $a, 'image', 'large', array( 'sizes' => '(max-width: 900px) 100vw, 50vw' ) )
		. ( '' !== trim( wp_strip_all_tags( (string) ( $a['legende'] ?? '' ) ) ) ? '<figcaption>' . schiesser_mq_riche( $a['legende'] ) . '</figcaption>' : '' ) . '</figure>' : '';
	$contenu = '<div class="visit rv' . ( $photo ? ' visit--photo' : '' ) . '">' . ( $photo ? '<div class="visit-g">' . $photo . $carte . '</div>' : $carte ) . '<div class="vinfo"><h3>' . esc_html( $lieu ) . '</h3>' . $lignes
		. ( $boutons ? '<div class="vcta">' . $boutons . '</div>' : '' ) . '</div></div>';
	return schiesser_mq_section( $a, $contenu );
}

/* ------------------------------------------------------------------ */
/* Rendu des sections : boutique                                       */
/* ------------------------------------------------------------------ */

function schiesser_mq_rendu_galerie( $a, $content, $block ) {
	$vues = schiesser_mq_enfants( $block );
	if ( ! $vues ) {
		return '';
	}
	$n       = count( $vues );
	$images  = '';
	$legendes = '';
	$vignettes = '';
	foreach ( $vues as $i => $c ) {
		$e          = $c->attributes;
		$images    .= schiesser_mq_image( $e, 'image', 'full', array( 'data-g' => (string) $i, 'class' => 0 === $i ? 'on' : '', 'sizes' => '(min-width: 1200px) 1140px, 100vw' ) );
		$legendes  .= '<div class="gv-cap' . ( $i ? ' is-off' : '' ) . '" data-g="' . $i . '"><div class="gn">' . schiesser_mq_num( $i + 1 ) . ' / ' . schiesser_mq_num( $n ) . '</div>'
			. '<div class="gt">' . schiesser_mq_riche( $e['titre'] ) . '</div>'
			. ( '' !== trim( $e['texte'] ) ? '<div class="gd">' . schiesser_mq_texte( $e['texte'] ) . '</div>' : '' ) . '</div>';
		$vignettes .= '<button type="button" class="gv-th' . ( 0 === $i ? ' on' : '' ) . '" data-g="' . $i . '" aria-label="' . esc_attr( 'Photo ' . ( $i + 1 ) . ' : ' . schiesser_mq_brut( $e['titre'] ) ) . '">'
			. schiesser_mq_image( $e, 'image', 'medium', array( 'alt' => '' ) ) . '</button>';
	}
	$contenu = '<div class="gv rv js-gv"><div class="gv-main ph" data-label="Galerie">' . $images . '<div class="gv-veil"></div>' . $legendes
		. '<div class="gv-arrows"><button type="button" class="js-gv-prec" aria-label="' . esc_attr( schiesser_t( 'Vorheriges Foto' ) ) . '">←</button><button type="button" class="js-gv-suiv" aria-label="' . esc_attr( schiesser_t( 'Nächstes Foto' ) ) . '">→</button></div></div>'
		. '<div class="gv-thumbs">' . $vignettes . '</div></div>';
	return schiesser_mq_section( $a, $contenu );
}

function schiesser_mq_rendu_infos( $a, $content, $block ) {
	$cellules = '';
	foreach ( schiesser_mq_enfants( $block ) as $c ) {
		$e         = $c->attributes;
		$cellules .= '<div class="pcell"><span class="pi">' . schiesser_mq_picto( $e['icone'] ) . '</span><div>'
			. '<h3>' . schiesser_mq_riche( $e['titre'] ) . '</h3>'
			. ( '' !== trim( $e['texte'] ) ? '<p>' . schiesser_mq_texte( $e['texte'] ) . '</p>' : '' ) . '</div></div>';
	}
	return schiesser_mq_section( $a, '<div class="prac rv">' . $cellules . '</div>' );
}

function schiesser_mq_rendu_cartes( $a, $content, $block ) {
	$cartes = '';
	foreach ( schiesser_mq_enfants( $block ) as $i => $c ) {
		$e = $c->attributes;
		if ( 'principes' === $a['modele'] ) {
			$cartes .= '<div class="val"><div class="vn">' . schiesser_mq_num( $i + 1 ) . '</div><h3>' . schiesser_mq_riche( $e['titre'] ) . '</h3>'
				. ( '' !== trim( $e['texte'] ) ? '<p>' . schiesser_mq_texte( $e['texte'] ) . '</p>' : '' ) . '</div>';
			continue;
		}
		$lien    = trim( (string) $e['boutonLien'] );
		$bouton  = schiesser_mq_bouton( $e['boutonTexte'], $lien, $e['sombre'] ? 'btn-solid' : 'btn-line', ! empty( $e['sombre'] ) );
		$cartes .= '<div class="oc' . ( $e['sombre'] ? ' oc-dark' : '' ) . '"><span class="on">' . schiesser_mq_num( $i + 1 ) . '</span>'
			. '<h3>' . schiesser_mq_riche( $e['titre'] ) . '</h3>'
			. ( '' !== trim( $e['texte'] ) ? '<p>' . schiesser_mq_texte( $e['texte'] ) . '</p>' : '' )
			. ( $bouton ? '<div class="ob">' . $bouton . '</div>' : '' ) . '</div>';
	}
	return schiesser_mq_section( $a, '<div class="' . ( 'principes' === $a['modele'] ? 'vals' : 'ord' ) . ' rv">' . $cartes . '</div>' );
}

/* ------------------------------------------------------------------ */
/* Rendu des sections : salon de thé                                   */
/* ------------------------------------------------------------------ */

function schiesser_mq_rendu_intro( $a, $content ) {
	$contenu = '<div class="asc-intro rv' . ( 'italique' === ( $a['styleAccroche'] ?? '' ) ? ' asc-intro--italique' : '' ) . '">'
		. ( '' !== trim( wp_strip_all_tags( $a['lead'] ) ) ? '<p class="lead">' . schiesser_mq_texte( $a['lead'] ) . '</p>' : '' )
		. '<div class="body">' . $content . '</div></div>';
	return schiesser_mq_section( $a, $contenu, $a['suite'] ? 'sec--suivi' : '' );
}

function schiesser_mq_rendu_ascension( $a, $content, $block ) {
	$paliers = schiesser_mq_enfants( $block );
	if ( ! $paliers ) {
		return '';
	}
	if ( 'grille' === ( $a['affichage'] ?? '' ) && function_exists( 'schiesser_rf_ascension_grille' ) ) {
		return schiesser_rf_ascension_grille( $a, $paliers ); // design 1.0 : trois photos côte à côte
	}
	$n       = count( $paliers );
	$images  = '';
	$noeuds  = '';
	$textes  = '';
	foreach ( $paliers as $i => $c ) {
		$e       = $c->attributes;
		$images .= schiesser_mq_image( $e, 'image', 'full', array( 'data-a' => (string) $i, 'class' => 0 === $i ? 'on' : '', 'sizes' => '100vw' ) );
		$haut    = $n > 1 ? round( $i / ( $n - 1 ) * 100, 2 ) : 0;
		$noeuds .= '<button type="button" class="asc-node' . ( 0 === $i ? ' on' : '' ) . '" data-a="' . $i . '" style="top:' . $haut . '%" aria-label="' . esc_attr( schiesser_mq_brut( $e['libelle'] ?: $e['titre'] ) ) . '">'
			. '<span class="dot">' . esc_html( schiesser_mq_brut( $e['niveau'] ) ) . '</span><span class="lb">' . schiesser_mq_riche( $e['libelle'] ) . '</span></button>';
		$textes .= '<div class="asc-copy' . ( $i ? ' is-off' : '' ) . '" data-a="' . $i . '"><div class="asc-floor"><span class="fn">' . esc_html( schiesser_mq_brut( $e['niveau'] ) ) . '</span><span class="fk">' . schiesser_mq_riche( $e['surtitre'] ) . '</span></div>'
			. '<h3>' . schiesser_mq_riche( $e['titre'] ) . '</h3>'
			. ( '' !== trim( $e['texte'] ) ? '<p>' . schiesser_mq_texte( $e['texte'] ) . '</p>' : '' ) . '</div>';
	}
	return '<section ' . get_block_wrapper_attributes( array( 'class' => 'sec sec--suite' ) ) . '><div class="wrap"><div class="ascend js-ascend">'
		. '<div class="asc-stage"><div class="asc-layers" aria-hidden="true">' . $images . '</div><div class="asc-veil"></div><div class="asc-grain"></div>'
		. '<div class="asc-in"><div class="asc-rail"><span class="track"></span><span class="fill js-asc-fill"></span><span class="cab js-asc-cab"></span>' . $noeuds . '</div>'
		. '<div class="asc-copies">' . $textes . '</div></div>'
		. '<div class="asc-hint js-asc-hint"><span>' . esc_html( schiesser_mq_brut( $a['indication'] ) ) . '</span><span class="arw"></span></div>'
		. '<div class="asc-bar"><span class="js-asc-bar"></span></div></div>'
		. '</div></div></section>';
}

function schiesser_mq_rendu_encart( $a, $content, $block ) {
	$dates = '';
	foreach ( schiesser_mq_enfants( $block ) as $c ) {
		$dates .= '<div class="dy-d"><div class="y">' . esc_html( schiesser_mq_brut( $c->attributes['valeur'] ) ) . '</div><div class="t">' . schiesser_mq_riche( $c->attributes['libelle'] ) . '</div></div>';
	}
	$contenu = '<div class="dy rv"><div class="dy-top"><div class="dy-im">' . schiesser_mq_image( $a, 'image', 'large' ) . '</div><div class="dy-tx">'
		. ( '' !== trim( $a['surtitre'] ) ? '<span class="dy-k">' . schiesser_mq_riche( $a['surtitre'] ) . '</span>' : '' )
		. '<h3>' . schiesser_mq_riche( $a['encartTitre'] ) . '</h3>'
		. ( '' !== trim( $a['sousTitre'] ) ? '<div class="dy-sub">' . schiesser_mq_riche( $a['sousTitre'] ) . '</div>' : '' )
		. ( '' !== trim( $a['texte'] ) ? '<p>' . schiesser_mq_texte( $a['texte'] ) . '</p>' : '' )
		. '</div></div>'
		. ( $dates ? '<div class="dy-dates">' . $dates . '</div>' : '' )
		. ( '' !== trim( $a['mention'] ) ? '<div class="dy-note">' . schiesser_mq_riche( $a['mention'] ) . '</div>' : '' )
		. '</div>';
	return schiesser_mq_section( $a, $contenu );
}

/**
 * Contenu de la carte du salon : le menu « Produits Tea Room » (s'il contient des produits
 * et que le bloc n'est pas réglé sur « rubriques de la page »), sinon les rubriques saisies
 * dans le bloc. Même format dans les deux cas (utilisé aussi pour les données structurées).
 *
 * @param array $a      Réglages du bloc.
 * @param array $parsed Bloc analysé (parse_blocks) : ses rubriques et plats.
 */
function schiesser_mq_carte_donnees( $a, $parsed ) {
	if ( 'page' !== ( $a['source'] ?? 'auto' ) && function_exists( 'schiesser_carte_tearoom' ) ) {
		$carte = schiesser_carte_tearoom();
		if ( $carte['rubriques'] ) {
			return array( 'origine' => 'tearoom', 'rubriques' => $carte['rubriques'], 'suggestion' => $carte['suggestion'] );
		}
	}
	$rubriques = array();
	foreach ( (array) ( $parsed['innerBlocks'] ?? array() ) as $r ) {
		if ( 'schiesser/rubrique' !== ( $r['blockName'] ?? '' ) ) {
			continue;
		}
		$ra    = (array) $r['attrs'];
		$plats = array();
		foreach ( (array) $r['innerBlocks'] as $p ) {
			if ( 'schiesser/plat' !== ( $p['blockName'] ?? '' ) ) {
				continue;
			}
			$pa      = (array) $p['attrs'];
			$plats[] = array(
				'nom'         => (string) ( $pa['nom'] ?? '' ),
				'prix'        => (string) ( $pa['prix'] ?? '' ),
				'description' => (string) ( $pa['description'] ?? '' ),
				'mention'     => (string) ( $pa['mention'] ?? '' ),
			);
		}
		$rubriques[] = array(
			'nom'         => (string) ( $ra['nom'] ?? '' ),
			'imageId'     => (int) ( $ra['imageId'] ?? 0 ),
			'imageUrl'    => (string) ( $ra['imageUrl'] ?? '' ),
			'imageAlt'    => (string) ( $ra['imageAlt'] ?? '' ),
			'imageSombre' => (int) ( $ra['imageSombre'] ?? 0 ),
			'plats'       => $plats,
		);
	}
	return array( 'origine' => 'page', 'rubriques' => $rubriques, 'suggestion' => null );
}

function schiesser_mq_rendu_carte_salon( $a, $content, $block ) {
	$d         = schiesser_mq_carte_donnees( $a, $block->parsed_block );
	$rubriques = $d['rubriques'];
	if ( ! $rubriques ) {
		return '';
	}
	$onglets = '';
	$listes  = '';
	$tous_al = array();
	foreach ( $rubriques as $i => $r ) {
		$nom      = schiesser_mq_brut( $r['nom'] );
		$onglets .= '<button type="button" class="mtab' . ( 0 === $i ? ' on' : '' ) . '" data-c="' . $i . '" data-nom="' . esc_attr( $nom ) . '" data-nb="' . count( $r['plats'] ) . '" aria-pressed="' . ( 0 === $i ? 'true' : 'false' ) . '"><span class="mtab-no" aria-hidden="true">' . schiesser_mq_num( $i + 1 ) . '</span>' . esc_html( $nom ) . '</button>';
		$plats    = '';
		foreach ( $r['plats'] as $k => $q ) {
			$al     = $q['al'] ?? null;
			$tous_al[] = $al ?: array();
			$plats .= '<div class="mi"' . ( $al ? schiesser_allergenes_attrs( $al ) : '' ) . ' style="animation-delay:' . esc_attr( round( $k * 0.05, 2 ) ) . 's"><div class="mi-top"><span class="mi-nm">' . schiesser_mq_riche( $q['nom'] ) . '</span>' . ( $al ? schiesser_allergenes_pictos( $al ) : '' ) . '<span class="mi-dots"></span><span class="mi-pr">' . esc_html( schiesser_mq_brut( $q['prix'] ) ) . '</span></div>'
				. ( '' !== trim( $q['description'] ) ? '<div class="mi-d">' . schiesser_mq_texte( $q['description'] ) . '</div>' : '' )
				. ( ! empty( $q['id'] ) && schiesser_est_epuise( $q['id'] ) ? '<span class="mi-tag mi-tag--epuise">' . esc_html( schiesser_t( 'Heute ausverkauft' ) ) . '</span>' : ( '' !== trim( $q['mention'] ) ? '<span class="mi-tag">' . schiesser_mq_riche( $q['mention'] ) . '</span>' : '' ) ) . '</div>';
		}
		$listes .= '<div class="mn-list' . ( $i ? ' is-off' : '' ) . '" data-c="' . $i . '"><div class="mn-head"><span class="mn-no">' . schiesser_mq_num( $i + 1 ) . '</span><h3 class="mn-titre">' . esc_html( $nom ) . '</h3><span class="mn-orn" aria-hidden="true"><i></i><b></b><i></i></span><span class="mn-nb">' . count( $r['plats'] ) . ' ' . schiesser_t( 1 === count( $r['plats'] ) ? 'Angebot' : 'Angebote' ) . '</span></div><div class="mn-items">' . $plats . '</div></div>';
	}

	// Suggestion du jour : le produit du Tea Room coché « Suggestion du jour », sinon celle saisie dans le bloc.
	$sg = $d['suggestion'];
	if ( $sg ) {
		$s_titre = $sg['nom'];
		$s_texte = $sg['description'];
		$s_prix  = $sg['prix'];
	} else {
		$s_titre = $a['sTitre'];
		$s_texte = $a['sTexte'];
		$s_prix  = $a['sPrix'];
	}
	$suggestion = '';
	if ( '' !== trim( wp_strip_all_tags( $s_titre ) ) ) {
		$suggestion = '<div class="sugg"><div class="sb">'
			. '<div class="sk">' . schiesser_mq_riche( $a['sSurtitre'] ) . '</div><div class="sh">' . schiesser_mq_riche( $s_titre ) . '</div>'
			. ( '' !== trim( $s_texte ) ? '<p class="sp">' . schiesser_mq_texte( $s_texte ) . '</p>' : '' )
			. '<div class="sf"><span>' . schiesser_mq_riche( $a['sPied'] ) . '</span><b>' . esc_html( schiesser_mq_brut( $s_prix ) ) . '</b></div></div></div>';
	}
	$pdf     = function_exists( 'schiesser_url_carte_pdf' )
		? '<a class="carte-pdf" href="' . esc_url( schiesser_url_carte_pdf() ) . '" target="_blank" rel="noopener" type="application/pdf">'
			. '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 16.5h6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>'
			. '<span><b>' . esc_html( schiesser_t( 'Die ganze Karte als PDF' ) ) . '</b><small>' . esc_html( schiesser_t( 'Zum Lesen, Drucken oder Teilen' ) ) . '</small></span><span class="a" aria-hidden="true">↗</span></a>'
		: '';
	$contenu = '<div class="carte rv js-carte-salon">'
		. '<div class="mn-bar"><div class="mn-tabs" role="group" aria-label="' . esc_attr( schiesser_t( 'Rubriken der Karte' ) ) . '">' . $onglets . '</div></div>'
		. '<div class="mn"><div class="mn-listes">' . ( empty( $a['apercu'] ) ? schiesser_allergenes_filtres( array_filter( $tous_al ) ) : '' ) . $listes . '</div><aside class="mn-side">'
		. $pdf . $suggestion // pas de photo dans la carte (demande du client, version 0.22)
		. ( array_filter( $tous_al ) ? schiesser_allergenes_note() : '' )
		. ( empty( $a['apercu'] ) && is_singular() ? schiesser_partage( get_permalink(), schiesser_t( 'Die Karte des Tea Room' ) . ' · ' . ( schiesser_reglage( 'nom_etablissement' ) ?: get_bloginfo( 'name' ) ), 'partage--carte' ) : '' )
		. ( '' !== trim( $a['mention'] ) ? '<p class="mn-note">' . schiesser_mq_riche( $a['mention'] ) . '</p>' : '' ) . '</aside></div></div>';
	return schiesser_mq_section( $a, $contenu );
}

function schiesser_mq_rendu_panneaux( $a, $content, $block ) {
	$panneaux = '';
	foreach ( schiesser_mq_enfants( $block ) as $i => $c ) {
		$e         = $c->attributes;
		$panneaux .= '<div class="gp ph' . ( 0 === $i ? ' on' : '' ) . '" data-g="' . $i . '" data-label="' . esc_attr( schiesser_mq_brut( $e['titre'] ) ) . '" tabindex="0">'
			. schiesser_mq_image( $e, 'image', 'large' )
			. '<div class="gp-c"><div class="gp-n">' . schiesser_mq_num( $i + 1 ) . '</div><div class="gp-t">' . schiesser_mq_riche( $e['titre'] ) . '</div>'
			. ( '' !== trim( $e['texte'] ) ? '<div class="gp-d">' . schiesser_mq_texte( $e['texte'] ) . '</div>' : '' ) . '</div></div>';
	}
	$contenu = '<div class="gal rv js-gal">' . $panneaux . '</div>'
		. ( '' !== trim( $a['indication'] ) ? '<p class="gal-hint">' . esc_html( schiesser_mq_brut( $a['indication'] ) ) . '</p>' : '' );
	return schiesser_mq_section( $a, $contenu );
}

function schiesser_mq_rendu_moments( $a, $content, $block ) {
	$moments = schiesser_mq_enfants( $block );
	if ( ! $moments ) {
		return '';
	}
	if ( 'grille' === ( $a['affichage'] ?? '' ) && function_exists( 'schiesser_rf_moments_grille' ) ) {
		return schiesser_rf_moments_grille( $a, $moments ); // design 1.0 : quatre colonnes
	}
	$images = '';
	$textes = '';
	$noeuds = '';
	foreach ( $moments as $i => $c ) {
		$e       = $c->attributes;
		$images .= schiesser_mq_image( $e, 'image', 'large', array( 'data-m' => (string) $i, 'class' => 0 === $i ? 'on' : '' ) );
		$textes .= '<div class="mo-txt' . ( $i ? ' is-off' : '' ) . '" data-m="' . $i . '"><div class="mh">' . schiesser_mq_riche( $e['titre'] ) . '</div>'
			. ( '' !== trim( $e['sousTitre'] ) ? '<div class="ms">' . schiesser_mq_riche( $e['sousTitre'] ) . '</div>' : '' )
			. ( '' !== trim( $e['texte'] ) ? '<div class="md">' . schiesser_mq_texte( $e['texte'] ) . '</div>' : '' )
			. ( '' !== trim( $e['conseil'] ) ? '<div class="mp"><div class="k">' . esc_html( schiesser_mq_brut( $a['conseilLibelle'] ) ) . '</div><div class="v">' . schiesser_mq_riche( $e['conseil'] ) . '</div></div>' : '' )
			. '</div>';
		$noeuds .= '<button type="button" class="mo-node' . ( 0 === $i ? ' on' : '' ) . '" data-m="' . $i . '" data-heure="' . esc_attr( schiesser_mq_brut( $e['heure'] ) ) . '" aria-pressed="' . ( 0 === $i ? 'true' : 'false' ) . '">'
			. '<span class="bar"></span><span class="nh">' . esc_html( schiesser_mq_brut( $e['heure'] ) ) . '</span><span class="nl">' . schiesser_mq_riche( $e['libelle'] ) . '</span></button>';
	}
	$contenu = '<div class="js-moments"><div class="mo rv"><div class="mo-media ph" data-label="Tea Room" aria-hidden="true">' . $images . '<span class="mo-clock js-mo-heure">' . esc_html( schiesser_mq_brut( $moments[0]->attributes['heure'] ) ) . '</span></div>'
		. $textes . '</div><div class="mo-rail rv">' . $noeuds . '</div></div>';
	return schiesser_mq_section( $a, $contenu );
}

/** Lignes d'informations d'une section (« .vn-row », « .dl », « .xs »…). */
function schiesser_mq_lignes( $block, $modele ) {
	$html = '';
	foreach ( schiesser_mq_enfants( $block ) as $c ) {
		$l = $c->attributes;
		list( $v, $d ) = schiesser_mq_ligne_valeurs( $l, $modele );
		$k = schiesser_mq_riche( $l['libelle'] );
		if ( 'dl' === $modele ) {
			$html .= '<div class="dl"><span class="k">' . $k . '</span><span>' . $v . '</span></div>';
		} elseif ( 'xs' === $modele ) {
			$html .= '<div class="xs"><div class="k">' . $k . '</div><div class="v">' . $v . '</div>' . ( $d ? '<div class="s">' . $d . '</div>' : '' ) . '</div>';
		} else {
			$html .= '<div class="vn-row"><span class="k">' . $k . '</span><span class="v">' . $v . ( $d ? '<small>' . $d . '</small>' : '' ) . '</span></div>';
		}
	}
	return $html;
}

function schiesser_mq_rendu_venir( $a, $content, $block ) {
	$boutons = schiesser_mq_bouton( $a['b1Texte'], $a['b1Lien'], 'btn-kir', true ) . schiesser_mq_bouton( $a['b2Texte'], $a['b2Lien'], 'btn-line' );
	$contenu = '<div class="vn rv"><div class="vn-im ph" data-label="Photo">' . schiesser_mq_image( $a, 'image', 'large' ) . '</div><div class="vn-tx">'
		. '<h3>' . schiesser_mq_riche( $a['encartTitre'] ) . '</h3>'
		. ( '' !== trim( $a['texte'] ) ? '<p>' . schiesser_mq_texte( $a['texte'] ) . '</p>' : '' )
		. '<div class="vn-rows">' . schiesser_mq_lignes( $block, 'vn' ) . '</div>'
		. ( $boutons ? '<div class="vn-cta">' . $boutons . '</div>' : '' ) . '</div></div>';
	return schiesser_mq_section( $a, $contenu );
}

/* ------------------------------------------------------------------ */
/* Rendu des sections : histoire                                       */
/* ------------------------------------------------------------------ */

function schiesser_mq_rendu_origine( $a, $content ) {
	// Lettrine : le premier paragraphe reçoit la classe « first » de la maquette.
	$content = preg_replace_callback( '/<p(\s[^>]*)?>/', function ( $m ) {
		$attrs = $m[1] ?? '';
		if ( preg_match( '/class="([^"]*)"/', $attrs ) ) {
			return '<p' . preg_replace( '/class="([^"]*)"/', 'class="first $1"', $attrs, 1 ) . '>';
		}
		return '<p class="first"' . $attrs . '>';
	}, $content, 1 );
	$legende = trim( wp_strip_all_tags( $a['legende'] ) );
	$contenu = '<div class="origin"><div class="origin-txt rv">' . $content . '</div>'
		. '<figure class="origin-fig rv"><div class="im ph" data-label="Archive">' . schiesser_mq_image( $a, 'image', 'large' ) . '</div>'
		. ( $legende || $a['figure'] ? '<figcaption><span>' . esc_html( $legende ) . '</span><span>' . schiesser_mq_riche( $a['figure'] ) . '</span></figcaption>' : '' )
		. '</figure></div>';
	return schiesser_mq_section( $a, $contenu );
}

function schiesser_mq_rendu_exergue( $a ) {
	return '<div class="pull"><q class="serif">' . schiesser_mq_texte( $a['texte'] ) . '</q>'
		. ( '' !== trim( $a['auteur'] ) ? '<div class="who">' . schiesser_mq_riche( $a['auteur'] ) . '</div>' : '' ) . '</div>';
}

function schiesser_mq_rendu_archives( $a, $content, $block ) {
	$archives = schiesser_mq_enfants( $block );
	if ( ! $archives ) {
		return '';
	}
	$n    = count( $archives );
	$grille = '';
	foreach ( $archives as $i => $c ) {
		$e       = $c->attributes;
		$grille .= '<button type="button" class="arch rv" data-a="' . $i . '" data-image="' . esc_url( schiesser_mq_image_url( $e ) ) . '" data-titre="' . esc_attr( schiesser_mq_brut( $e['titre'] ) ) . '" data-texte="' . esc_attr( schiesser_mq_brut( $e['description'] ?: $e['imageAlt'] ) ) . '" aria-label="' . esc_attr( schiesser_t( 'Vergrössern:' ) . ' ' . schiesser_mq_brut( $e['titre'] ) ) . '">'
			. '<span class="aim ph" data-label="' . esc_attr( schiesser_t( 'Archiv' ) ) . ' ' . schiesser_mq_num( $i + 1 ) . '">' . schiesser_mq_image( $e, 'image', 'medium_large' ) . '</span>'
			. '<span class="acap"><b>' . schiesser_mq_riche( $e['titre'] ) . '</b><span>' . schiesser_mq_riche( $e['meta'] ) . '</span></span></button>';
	}
	$boite = '<div class="lightbox js-lb" role="dialog" aria-modal="true" aria-label="' . esc_attr( schiesser_t( 'Archivbild vergrössert' ) ) . '" data-total="' . $n . '">'
		. '<button type="button" class="lb-close js-lb-fermer" aria-label="' . esc_attr( schiesser_t( 'Schliessen' ) ) . '">✕</button>'
		. '<div class="lb-inner"><div class="lb-im ph" data-label="' . esc_attr( schiesser_t( 'Archiv' ) ) . '"><img class="js-lb-img" alt="" decoding="async"></div>'
		. '<div class="lb-tx"><span class="lbi js-lb-num"></span><h3 class="js-lb-titre"></h3><p class="js-lb-texte"></p>'
		. '<div class="lb-nav"><button type="button" class="js-lb-prec" aria-label="' . esc_attr( schiesser_t( 'Vorheriges Archivbild' ) ) . '">←</button><button type="button" class="js-lb-suiv" aria-label="' . esc_attr( schiesser_t( 'Nächstes Archivbild' ) ) . '">→</button></div></div></div></div>';
	$contenu = '<div class="arch-grid js-archives">' . $grille . '</div>'
		. ( '' !== trim( $a['credit'] ) ? '<p class="x-credit">' . esc_html( schiesser_mq_brut( $a['credit'] ) ) . '</p>' : '' );
	return schiesser_mq_section( $a, $contenu . $boite );
}

function schiesser_mq_rendu_avant_apres( $a, $content, $block ) {
	$comparaisons = schiesser_mq_enfants( $block );
	if ( ! $comparaisons ) {
		return '';
	}
	$attrs = array( 'class' => 'tn' );
	$ancre = sanitize_title( $a['ancre'] ?? '' );
	if ( $ancre ) {
		$attrs['id'] = $ancre;
	}
	$onglets = '';
	foreach ( $comparaisons as $i => $c ) {
		$e = $c->attributes;
		if ( count( $comparaisons ) < 2 ) {
			break;
		}
		$onglets .= '<button type="button" class="x-cmptab' . ( 0 === $i ? ' on' : '' ) . '" data-k="' . $i . '" aria-pressed="' . ( 0 === $i ? 'true' : 'false' ) . '"'
			. ' data-avant="' . esc_url( schiesser_mq_image_url( $e, 'avant', 'large' ) ) . '" data-avant-alt="' . esc_attr( schiesser_mq_brut( $e['avantAlt'] ) ) . '"'
			. ' data-apres="' . esc_url( schiesser_mq_image_url( $e, 'apres', 'large' ) ) . '" data-apres-alt="' . esc_attr( schiesser_mq_brut( $e['apresAlt'] ) ) . '"'
			. ' data-l="' . esc_attr( schiesser_mq_brut( $e['avantLibelle'] ) ) . '" data-r="' . esc_attr( schiesser_mq_brut( $e['apresLibelle'] ) ) . '" data-vieillir="' . ( $e['vieillir'] ? '1' : '0' ) . '">'
			. schiesser_mq_riche( $e['onglet'] ) . '</button>';
	}
	$p = $comparaisons[0]->attributes;
	$contenu = ( $onglets ? '<div class="x-cmptabs rv">' . $onglets . '</div>' : '' )
		. '<div class="compare rv js-compare">'
		. schiesser_mq_image( $p, 'apres', 'large', array( 'class' => 'after' ) )
		. '<span class="cmp-tag r">' . esc_html( schiesser_mq_brut( $p['apresLibelle'] ) ) . '</span>'
		. '<div class="clip">' . schiesser_mq_image( $p, 'avant', 'large', array( 'class' => $p['vieillir'] ? 'is-vieilli' : '' ) ) . '<span class="cmp-tag l">' . esc_html( schiesser_mq_brut( $p['avantLibelle'] ) ) . '</span></div>'
		. '<div class="cmp-handle" role="slider" tabindex="0" aria-label="' . esc_attr( schiesser_t( 'Früher und heute vergleichen' ) ) . '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">⇄</div></div>'
		. ( '' !== trim( $a['indication'] ) ? '<p class="cmp-hint">' . esc_html( schiesser_mq_brut( $a['indication'] ) ) . '</p>' : '' );
	return '<section ' . get_block_wrapper_attributes( $attrs ) . '><div class="sec wrap">' . schiesser_mq_entete( $a ) . $contenu . '</div></section>';
}

/* ------------------------------------------------------------------ */
/* Rendu des sections : visite                                         */
/* ------------------------------------------------------------------ */

function schiesser_mq_rendu_plan_horaires( $a ) {
	$liens = schiesser_mq_liens_maison();
	$adr   = schiesser_adresse_lignes();
	$etat  = schiesser_mq_etat();
	$fond   = schiesser_mq_fond_carte( $a );
	$google = $a['carte'] && 'google' === $fond;
	// Avec Google Maps, la fiche de la maison passe sous la carte (Google affiche déjà la sienne en haut à gauche).
	$carte = '<div class="mapbox' . ( $google ? ' mapbox--google' : '' ) . '">'
		. ( $google
			? '<div class="mapel">' . schiesser_mq_google_carte( 17, $liens ) . schiesser_mq_logo_carte() . '</div>'
			: '<div class="mapel' . ( $a['carte'] ? ' js-carte' : '' ) . '"' . ( $a['carte'] ? schiesser_mq_carte_attrs( 17, $fond ) . ' data-zoom-perso="1"' : '' ) . '><a class="mapfallback" href="' . esc_url( $liens['carte'] ) . '" target="_blank" rel="noopener">' . esc_html( schiesser_t( 'In Google Maps öffnen' ) ) . ' →</a>' . ( $a['carte'] ? schiesser_mq_logo_carte( true ) : '' ) . '</div>' )
		. '<div class="mapcard"><div class="mt">' . esc_html( schiesser_reglage( 'nom_etablissement' ) ?: get_bloginfo( 'name' ) ) . '</div>'
		. '<div class="ma">' . esc_html( $adr[0] ) . '<br>' . esc_html( $adr[1] ) . '</div>'
		. '<div class="ms js-etat-plage' . ( $etat['ouvert'] ? '' : ' shut' ) . '" data-nosnippet><i></i><span>' . esc_html( schiesser_mq_etat_plage() ) . '</span></div>'
		. '<div class="mb">' . schiesser_mq_bouton( $a['b1Texte'], $liens['itineraire'], 'btn-kir' ) . schiesser_mq_bouton( $a['b2Texte'], $liens['carte'], 'btn-line' ) . '</div></div>'
		. ( $a['carte'] && ! $google ? '<div class="mapzoom"><button type="button" class="js-zoom-moins" aria-label="' . esc_attr( schiesser_t( 'Verkleinern' ) ) . '">−</button><button type="button" class="js-zoom-plus" aria-label="' . esc_attr( schiesser_t( 'Vergrössern' ) ) . '">+</button><button type="button" class="js-zoom-centre" aria-label="' . esc_attr( schiesser_t( 'Karte zentrieren' ) ) . '">⌖</button></div>' : '' )
		. '</div>';

	$tous   = schiesser_reglage( 'horaires' );
	$auj    = (int) current_datetime()->format( 'w' );
	$lignes = '';
	foreach ( schiesser_jours_site() as $n => $jour ) {
		$h       = $tous[ $n ] ?? array();
		$lignes .= '<div class="hrow' . ( $n === $auj ? ' today' : '' ) . '" data-j="' . $n . '"><span class="d" data-today="' . esc_attr( schiesser_t( 'Heute' ) ) . '">' . esc_html( $jour ) . '</span><span class="h">'
			. ( ! empty( $h['ferme'] ) ? esc_html( schiesser_t( 'Geschlossen' ) ) : esc_html( schiesser_uhr( $h['ouverture'] ?? '', false ) . '–' . schiesser_uhr( $h['fermeture'] ?? '' ) ) ) . '</span></div>';
	}
	$note     = schiesser_reglage( 'horaires_note' );
	$horaires = '<div class="hourspanel"><div class="hp-head"><span class="hp-k">' . esc_html( schiesser_mq_brut( $a['titreHoraires'] ) ) . '</span><span class="hp-live js-etat-plage' . ( $etat['ouvert'] ? '' : ' shut' ) . '" data-nosnippet><span>' . esc_html( schiesser_mq_etat_plage() ) . '</span></span></div>'
		. '<div class="htable js-htable">' . $lignes . '</div>'
		. schiesser_html_jours_particuliers()
		. ( $note ? '<p class="hnote">' . esc_html( $note ) . '</p>' : '' ) . '</div>';
	return schiesser_mq_section( $a, '<div class="findus rv">' . $carte . $horaires . '</div>' );
}

function schiesser_mq_rendu_affluence( $a ) {
	$donnees = is_array( $a['donnees'] ) ? $a['donnees'] : schiesser_mq_affluence_defaut();
	$debut   = max( 0, min( 23, (int) $a['debut'] ) );
	$courts  = array( 'de' => array( 1 => 'Mo', 2 => 'Di', 3 => 'Mi', 4 => 'Do', 5 => 'Fr', 6 => 'Sa', 0 => 'So' ), 'fr' => array( 1 => 'Lu', 2 => 'Ma', 3 => 'Me', 4 => 'Je', 5 => 'Ve', 6 => 'Sa', 0 => 'Di' ), 'en' => array( 1 => 'Mon', 2 => 'Tue', 3 => 'Wed', 4 => 'Thu', 5 => 'Fri', 6 => 'Sat', 0 => 'Sun' ) )[ schiesser_langue() ];
	$horaires = (array) schiesser_reglage( 'horaires' );
	// Jours fermés dans les Réglages maison : aucune affluence ce jour-là.
	$propre = array();
	foreach ( $courts as $j => $c ) {
		$valeurs = array_map( 'intval', (array) ( $donnees[ (string) $j ] ?? array() ) );
		if ( ! empty( $horaires[ $j ]['ferme'] ) ) {
			$valeurs = array_fill( 0, max( 1, count( $valeurs ) ), 0 );
		}
		$propre[ (string) $j ] = $valeurs;
	}
	$auj   = (int) current_datetime()->format( 'w' );
	$jours = '';
	foreach ( $courts as $j => $c ) {
		$jours .= '<button type="button" class="dchip' . ( $j === $auj ? ' on' : '' ) . '" data-j="' . $j . '" aria-pressed="' . ( $j === $auj ? 'true' : 'false' ) . '">' . esc_html( $c ) . '</button>';
	}
	// Graphique du jour (sans JavaScript, il reste lisible).
	$barres = '';
	$ouvert = array();
	foreach ( $propre[ (string) $auj ] as $k => $v ) {
		$h       = $debut + $k;
		$niveau  = schiesser_t( 0 === $v ? 'Geschlossen' : ( $v > 75 ? 'Sehr belebt' : ( $v > 50 ? 'Belebt' : 'Ruhig' ) ) );
		$barres .= '<div class="bar" style="height:' . max( $v, 4 ) . '%"><span class="bv">' . esc_html( $niveau ) . '</span><span class="bl">' . esc_html( schiesser_uhr( $h . ':00' ) ) . '</span></div>';
		if ( $v > 0 ) {
			$ouvert[ $h ] = $v;
		}
	}
	$calme = $ouvert ? array_search( min( $ouvert ), $ouvert, true ) : null;
	$anime = $ouvert ? array_search( max( $ouvert ), $ouvert, true ) : null;
	$contenu = '<div class="rv js-affluence" data-debut="' . $debut . '" data-donnees="' . esc_attr( wp_json_encode( $propre ) ) . '">'
		. '<div class="aff-days">' . $jours . '</div>'
		. '<div class="aff"><div class="chart-wrap"><div class="chart js-aff-chart" role="img" aria-label="' . esc_attr( schiesser_t( 'Übliche Besucherzahl Stunde für Stunde' ) ) . '">' . $barres . '</div></div>'
		. '<div class="aff-side">'
		. '<div class="ai"><div class="k">' . esc_html( schiesser_t( 'Am ruhigsten' ) ) . '</div><div class="v js-aff-calme">' . ( null !== $calme ? schiesser_uhr( $calme . ':00', false ) . '–' . schiesser_uhr( ( $calme + 1 ) . ':00' ) : esc_html( schiesser_t( 'Geschlossen' ) ) ) . '</div></div>'
		. '<div class="ai"><div class="k">' . esc_html( schiesser_t( 'Am belebtesten' ) ) . '</div><div class="v js-aff-anime">' . ( null !== $anime ? schiesser_uhr( $anime . ':00', false ) . '–' . schiesser_uhr( ( $anime + 1 ) . ':00' ) : esc_html( schiesser_t( 'Geschlossen' ) ) ) . '</div></div>'
		. ( '' !== trim( $a['conseil'] ) ? '<div class="ai"><div class="k">' . esc_html( schiesser_t( 'Unser Tipp' ) ) . '</div><div class="v">' . schiesser_mq_riche( $a['conseil'] ) . '</div></div>' : '' )
		. '</div></div></div>';
	return schiesser_mq_section( $a, $contenu );
}

function schiesser_mq_rendu_trajets( $a, $content, $block ) {
	$trajets = schiesser_mq_enfants( $block );
	if ( ! $trajets ) {
		return '';
	}
	$departs = '';
	$details = '';
	foreach ( $trajets as $i => $t ) {
		$e        = $t->attributes;
		$departs .= '<button type="button" class="ochip' . ( 0 === $i ? ' on' : '' ) . '" data-t="' . $i . '" aria-pressed="' . ( 0 === $i ? 'true' : 'false' ) . '"><span class="oi">' . schiesser_mq_picto( $e['icone'] ) . '</span>'
			. '<span><span class="ot">' . schiesser_mq_riche( $e['depart'] ) . '</span><span class="od">' . schiesser_mq_riche( $e['detail'] ) . '</span></span></button>';
		$etapes   = schiesser_mq_enfants( $t );
		$route    = '';
		foreach ( $etapes as $k => $s ) {
			$q      = $s->attributes;
			$classe = 0 === $k ? ' start' : ( count( $etapes ) - 1 === $k ? ' end' : '' );
			$route .= '<div class="leg' . $classe . '"><div class="lmark"><div class="lnode">' . schiesser_mq_picto( $q['icone'] ) . '</div><div class="lline' . ( 'marche' === $q['icone'] ? ' dashed' : '' ) . '"></div></div>'
				. '<div class="lbody"><div class="lt">' . schiesser_mq_riche( $q['titre'] ) . '</div>'
				. ( '' !== trim( $q['texte'] ) ? '<div class="ld">' . schiesser_mq_texte( $q['texte'] ) . '</div>' : '' )
				. ( '' !== trim( $q['duree'] ) ? '<div class="lmeta">' . esc_html( schiesser_mq_brut( $q['duree'] ) ) . '</div>' : '' ) . '</div></div>';
		}
		$kpi      = function ( $libelle, $valeur, $unite ) {
			return '' === trim( (string) $valeur ) ? '' : '<div class="kpi"><div class="kk">' . esc_html( $libelle ) . '</div><div class="kv">' . esc_html( $valeur ) . ( $unite ? '<em>' . esc_html( $unite ) . '</em>' : '' ) . '</div></div>';
		};
		$details .= '<div class="jp-main' . ( $i ? ' is-off' : '' ) . '" data-t="' . $i . '"><div class="jp-top"><div><div class="jt">' . schiesser_mq_riche( $e['titre'] ) . '</div>'
			. ( '' !== trim( $e['sousTitre'] ) ? '<div class="js">' . schiesser_mq_riche( $e['sousTitre'] ) . '</div>' : '' ) . '</div>'
			. '<div class="jp-kpis">' . $kpi( schiesser_t( 'Dauer' ), $e['duree'], schiesser_t( 'Min.' ) ) . $kpi( schiesser_t( 'Umsteigen' ), $e['changements'], '' ) . $kpi( schiesser_t( 'Fussweg' ), $e['marche'], schiesser_t( 'Min.' ) ) . '</div></div>'
			. '<div class="route route-anim">' . $route . '</div>'
			. '<div class="jp-foot">' . ( '' !== trim( $e['astuce'] ) ? '<div class="jp-tip"><span class="bulb" aria-hidden="true">i</span><span>' . schiesser_mq_texte( $e['astuce'] ) . '</span></div>' : '<div></div>' )
			. schiesser_mq_bouton( $a['boutonTexte'], schiesser_mq_itineraire_trajet( $e ), 'btn-solid', true ) . '</div></div>';
	}
	$contenu = '<div class="jp rv js-trajets"><div class="jp-side"><div class="jl">' . esc_html( schiesser_mq_brut( $a['departLibelle'] ) ) . '</div><div class="orig">' . $departs . '</div></div>' . $details . '</div>';
	return schiesser_mq_section( $a, $contenu );
}

function schiesser_mq_rendu_devanture( $a ) {
	$lien    = function_exists( 'schiesser_rf_lien' ) ? schiesser_rf_lien( $a['lienTexte'] ?? '', $a['lienUrl'] ?? '' ) : '';
	$cote    = 'droite' === ( $a['cote'] ?? '' ) ? ' x-front--droite' : '';
	$contenu = '<div class="x-front rv' . $cote . '">' . schiesser_mq_image( $a, 'image', 'full', array( 'sizes' => '(min-width: 1200px) 1140px, 100vw' ) ) . '<div class="x-frc">'
		. ( '' !== trim( $a['surtitre'] ) ? '<div class="x-frk">' . schiesser_mq_riche( $a['surtitre'] ) . '</div>' : '' )
		. '<div class="x-frt">' . schiesser_mq_riche( $a['encartTitre'] ) . '</div>'
		. ( '' !== trim( $a['texte'] ) ? '<div class="x-frd">' . schiesser_mq_texte( $a['texte'] ) . '</div>' : '' ) . $lien . '</div></div>';
	return schiesser_mq_section( $a, $contenu );
}

function schiesser_mq_rendu_faq( $a, $content, $block ) {
	$questions = '';
	foreach ( schiesser_mq_enfants( $block ) as $c ) {
		$q = $c->attributes;
		if ( '' === trim( wp_strip_all_tags( $q['question'] ) ) ) {
			continue;
		}
		$questions .= '<details class="fq"><summary><span class="q">' . schiesser_mq_riche( $q['question'] ) . '</span><span class="pm" aria-hidden="true">+</span></summary>'
			. '<div class="ans"><p>' . schiesser_mq_texte( $q['reponse'] ) . '</p></div></details>';
	}
	return $questions ? schiesser_mq_section( $a, '<div class="faq rv js-faq">' . $questions . '</div>' ) : '';
}

/* ------------------------------------------------------------------ */
/* Rendu des sections : contact                                        */
/* ------------------------------------------------------------------ */

function schiesser_mq_rendu_formulaire( $a, $content, $block ) {
	static $n = 0;
	$n++;
	$id     = 'xf' . $n;
	$etat   = isset( $_GET['contact'] ) ? sanitize_key( wp_unslash( $_GET['contact'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
	$maintenant = time();
	$jeton  = $maintenant . '.' . wp_hash( 'schiesser_contact' . $maintenant );
	$champ  = function ( $nom, $type, $libelle, $requis, $auto ) use ( $id ) {
		$balise = 'textarea' === $type
			? '<textarea id="' . $id . '-' . $nom . '" name="' . $nom . '"' . ( $requis ? ' required' : '' ) . ' rows="4"></textarea>'
			: '<input type="' . $type . '" id="' . $id . '-' . $nom . '" name="' . $nom . '"' . ( $requis ? ' required' : '' ) . ' autocomplete="' . $auto . '">';
		return '<div class="xg">' . $balise . '<label for="' . $id . '-' . $nom . '">' . esc_html( schiesser_mq_brut( $libelle ) ) . ( $requis ? ' <em>*</em>' : '' ) . '</label><span class="bar"></span></div>';
	};
	$form = '<form class="xf-form js-contact" method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">'
		. '<input type="hidden" name="action" value="schiesser_contact"><input type="hidden" name="jeton" value="' . esc_attr( $jeton ) . '">'
		. '<input type="hidden" name="retour" value="' . esc_url( get_permalink() ) . '">'
		. '<div class="xf-hp" aria-hidden="true"><label>' . esc_html( schiesser_t( 'Dieses Feld leer lassen' ) ) . ' <input type="text" name="site_web" tabindex="-1" autocomplete="off"></label></div>'
		. '<input type="hidden" name="humain" value="" class="js-humain">' // rempli au premier geste du visiteur (clavier, souris, doigt)
		. '<div class="xrow two">' . $champ( 'nom', 'text', $a['lNom'], true, 'name' ) . $champ( 'email', 'email', $a['lEmail'], true, 'email' ) . '</div>'
		. $champ( 'telephone', 'tel', $a['lTel'], false, 'tel' )
		. $champ( 'message', 'textarea', $a['lMessage'], true, 'off' )
		. '<div class="xf-send"><button class="btn btn-kir" type="submit"><span>' . esc_html( schiesser_mq_brut( $a['boutonTexte'] ) ) . '</span> <span class="a" aria-hidden="true">→</span></button>'
		. '<p class="xf-note">' . schiesser_mq_riche( $a['mentionLegale'] ) . '</p></div>'
		. '<div class="xf-ok' . ( 'ok' === $etat ? ' on' : '' ) . '" role="status"><span class="ck" aria-hidden="true">✓</span><div><b>' . esc_html( schiesser_mq_brut( $a['okTitre'] ) ) . '</b><p>' . esc_html( schiesser_mq_brut( $a['okTexte'] ) ) . '</p></div></div>'
		. ( 'erreur' === $etat ? '<div class="xf-err" role="alert">' . esc_html( schiesser_tf( 'Die Nachricht konnte nicht gesendet werden. Schreiben Sie uns direkt an %s oder rufen Sie uns an.', schiesser_reglage( 'email' ) ) ) . '</div>' : '' )
		. ( 'incomplet' === $etat ? '<div class="xf-err" role="alert">' . esc_html( schiesser_t( 'Bitte geben Sie Ihren Namen, eine gültige E-Mail-Adresse und Ihre Nachricht an.' ) ) . '</div>' : '' )
		. ( 'attente' === $etat ? '<div class="xf-err" role="alert">' . esc_html( schiesser_t( 'Von dieser Verbindung wurde gerade eine Nachricht gesendet. Bitte warten Sie eine Minute, bevor Sie eine weitere senden.' ) ) . '</div>' : '' )
		. '</form>';
	$cote = schiesser_mq_lignes( $block, 'xs' );
	return schiesser_mq_section( $a, '<div class="xf rv">' . $form . ( $cote ? '<aside class="xf-side">' . $cote . '</aside>' : '' ) . '</div>' );
}

function schiesser_mq_rendu_fiche_contact( $a, $content, $block ) {
	$contenu = '<div class="deps rv"><div class="dep">'
		. ( '' !== trim( $a['surtitre'] ) ? '<span class="dfloor">' . schiesser_mq_riche( $a['surtitre'] ) . '</span>' : '' )
		. '<h3>' . schiesser_mq_riche( $a['encartTitre'] ) . '</h3>'
		. ( '' !== trim( $a['texte'] ) ? '<p>' . schiesser_mq_texte( $a['texte'] ) . '</p>' : '' )
		. '<div class="dlines">' . schiesser_mq_lignes( $block, 'dl' ) . '</div></div></div>';
	return schiesser_mq_section( $a, $contenu );
}

/**
 * Envoi du formulaire de contact : à l'adresse des Réglages maison, par wp_mail().
 * Protection sans cookie ni captcha : champ piège, délai minimal, limite par adresse IP.
 */
function schiesser_mq_envoi_contact() {
	$retour = isset( $_POST['retour'] ) ? esc_url_raw( wp_unslash( $_POST['retour'] ) ) : home_url( '/' ); // phpcs:ignore WordPress.Security.NonceVerification
	$retour = wp_validate_redirect( $retour, home_url( '/' ) );
	$aller  = function ( $etat ) use ( $retour ) {
		wp_safe_redirect( add_query_arg( 'contact', $etat, $retour ) . '#schreiben' );
		exit;
	};
	// phpcs:disable WordPress.Security.NonceVerification
	$piege = isset( $_POST['site_web'] ) ? trim( (string) wp_unslash( $_POST['site_web'] ) ) : '';
	$jeton = isset( $_POST['jeton'] ) ? (string) wp_unslash( $_POST['jeton'] ) : '';
	$nom   = isset( $_POST['nom'] ) ? sanitize_text_field( wp_unslash( $_POST['nom'] ) ) : '';
	$email = isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
	$tel   = isset( $_POST['telephone'] ) ? sanitize_text_field( wp_unslash( $_POST['telephone'] ) ) : '';
	$msg   = isset( $_POST['message'] ) ? sanitize_textarea_field( wp_unslash( $_POST['message'] ) ) : '';
	$geste = isset( $_POST['humain'] ) ? (string) wp_unslash( $_POST['humain'] ) : '';
	// phpcs:enable

	// Robot : champ piège rempli, ou formulaire envoyé en moins de 3 secondes. On fait comme si tout allait bien.
	list( $moment, $signature ) = array_pad( explode( '.', $jeton, 2 ), 2, '' );
	if ( '' !== $piege || ! hash_equals( wp_hash( 'schiesser_contact' . $moment ), $signature ) || time() - (int) $moment < 3 ) {
		$aller( 'ok' );
	}
	if ( '' === $nom || ! is_email( $email ) || '' === $msg ) {
		$aller( 'incomplet' );
	}
	// Un seul message par minute, et 5 par heure, par connexion : évite les envois en rafale.
	$ip     = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$cle    = 'schiesser_contact_' . md5( $ip );
	$heure  = 'schiesser_contact_h_' . md5( $ip );
	$nb_h   = (int) get_transient( $heure );
	if ( get_transient( $cle ) || $nb_h >= 5 ) {
		$aller( 'attente' );
	}
	set_transient( $cle, 1, MINUTE_IN_SECONDS );
	set_transient( $heure, $nb_h + 1, HOUR_IN_SECONDS );

	// Envoi suspect : gardé dans « Messages reçus » (Spam probable) pour contrôle, sans e-mail.
	$raison = '';
	if ( '' === $geste ) {
		$raison = 'envoyé sans aucun geste du visiteur (ni clavier, ni souris)';
	} elseif ( preg_match_all( '~https?://|www\.~i', $msg ) > 2 ) {
		$raison = 'plus de deux liens dans le message';
	} elseif ( preg_match( '/[\x{0400}-\x{04FF}\x{4E00}-\x{9FFF}]{12,}/u', $msg ) ) {
		$raison = 'texte dans un alphabet inattendu';
	}
	$retour_page = wp_get_referer() ?: $retour;
	$id = function_exists( 'schiesser_message_enregistrer' ) ? schiesser_message_enregistrer( array(
		'nom'       => $nom,
		'email'     => $email,
		'telephone' => $tel,
		'message'   => $msg,
		'page'      => $retour_page,
		'statut'    => $raison ? 'spam' : 'nouveau',
		'raison'    => $raison,
	) ) : 0;
	if ( $raison ) {
		$aller( 'ok' );
	}

	$dest  = schiesser_reglage( 'email' ) ?: get_option( 'admin_email' );
	$sujet = 'Message depuis le site · ' . $nom;
	$corps = "Nom : $nom\nE-mail : $email\n" . ( $tel ? "Téléphone : $tel\n" : '' ) . "\nMessage :\n$msg\n\n--\nEnvoyé depuis " . home_url( '/' )
		. ( $id ? "\nTous les messages : " . admin_url( 'edit.php?post_type=schiesser_message' ) : '' );
	$ok    = wp_mail( $dest, $sujet, $corps, array( 'Reply-To: ' . $nom . ' <' . $email . '>' ) );
	if ( $id ) {
		update_post_meta( $id, '_m_mail', $ok ? '1' : '0' );
	}
	// Le message est gardé dans l'administration : même si l'e-mail ne part pas, il n'est pas perdu.
	$aller( ( $ok || $id ) ? 'ok' : 'erreur' );
}
add_action( 'admin_post_nopriv_schiesser_contact', 'schiesser_mq_envoi_contact' );
add_action( 'admin_post_schiesser_contact', 'schiesser_mq_envoi_contact' );

/* ------------------------------------------------------------------ */
/* Scripts du site                                                     */
/* ------------------------------------------------------------------ */

add_action( 'wp_enqueue_scripts', function () {
	wp_register_script( 'schiesser-maquette', SCHIESSER_URI . '/assets/js/maquette.js', array( 'schiesser-site' ), SCHIESSER_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_register_script( 'leaflet', SCHIESSER_URI . '/assets/vendor/leaflet/leaflet.js', array(), '1.9.4', array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_register_style( 'leaflet', SCHIESSER_URI . '/assets/vendor/leaflet/leaflet.css', array(), '1.9.4' );

	$post = get_post();
	if ( ! $post || false === strpos( $post->post_content, '<!-- wp:schiesser/' ) ) {
		return;
	}
	wp_enqueue_script( 'schiesser-maquette' );
	// La bibliothèque de carte n'est chargée que sur les pages qui affichent une carte.
	if ( schiesser_mq_page_a_leaflet( $post ) ) {
		wp_enqueue_script( 'leaflet' );
		wp_enqueue_style( 'leaflet' );
	}
} );
