<?php
/**
 * Plugin Name:       Intégration Claude
 * Description:       Donne à Claude un accès limité et révocable au site (pages, articles, médias, réglages SEO Rank Math, statistiques Independent Analytics en lecture seule) via l'API REST de WordPress, avec un utilisateur dédié de rôle Éditeur, une clé générée en un clic, un interrupteur et un journal de chaque modification.
 * Version:           1.1.1
 * Requires at least: 6.2
 * Requires PHP:      7.4
 * Author:            Aurea Media
 * Author URI:        https://aurea-media.fr/
 * Text Domain:       integration-claude
 */

defined( 'ABSPATH' ) || exit;

define( 'ICLAUDE_VERSION', '1.1.1' );
define( 'ICLAUDE_LOGIN', 'claude-integration' );
define( 'ICLAUDE_NOM_CLE', 'Claude' );
define( 'ICLAUDE_JOURNAL_MAX', 200 );

/*
 * Principe de sécurité
 * - Claude se connecte avec un utilisateur à part, de rôle Éditeur : il peut modifier les pages, articles et médias,
 *   mais ne peut ni installer d'extension, ni modifier le thème, ni gérer les utilisateurs, ni changer les réglages du site.
 * - La clé est un « mot de passe d'application » WordPress (fonction native, révocable, jamais réutilisable pour se connecter à l'administration).
 * - Un interrupteur coupe l'accès instantanément. Chaque écriture est notée dans un journal.
 */

/** Utilisateur dédié (créé au premier clic sur « Générer la clé »). */
function iclaude_utilisateur() {
	return get_user_by( 'login', ICLAUDE_LOGIN );
}

function iclaude_actif() {
	return '1' === get_option( 'iclaude_actif', '1' );
}

/* ------------------------------------------------------------------ */
/* Interrupteur : refuse l'authentification de l'utilisateur Claude     */
/* ------------------------------------------------------------------ */
add_action( 'wp_authenticate_application_password_errors', function ( $erreur, $utilisateur ) {
	if ( $utilisateur && ICLAUDE_LOGIN === $utilisateur->user_login && ! iclaude_actif() ) {
		$erreur->add( 'iclaude_coupe', 'L’accès de Claude est désactivé (Réglages → Intégration Claude).' );
	}
}, 10, 2 );

// L'utilisateur Claude ne peut jamais se connecter à l'administration (formulaire de connexion) : il ne sert qu'à l'API REST,
// où il s'authentifie par mot de passe d'application (ce contrôle-là ne passe pas par le filtre « authenticate »).
add_filter( 'authenticate', function ( $utilisateur, $login ) {
	if ( ICLAUDE_LOGIN === $login ) {
		return new WP_Error( 'iclaude_interdit', 'Ce compte est réservé à l’API.' );
	}
	return $utilisateur;
}, 99, 2 );

/* ------------------------------------------------------------------ */
/* Déblocage des mots de passe d'application (options explicites)       */
/* ------------------------------------------------------------------ */
// 1. HTTPS derrière un proxy (Cloudflare, certains hébergeurs) : WordPress ne voit pas le HTTPS et refuse les mots de passe d'application.
//    Option activée à la main par l'administrateur, uniquement si le proxy annonce bien « https ».
if ( '1' === get_option( 'iclaude_https_proxy' ) && empty( $_SERVER['HTTPS'] ) && isset( $_SERVER['HTTP_X_FORWARDED_PROTO'] ) && 'https' === strtolower( (string) $_SERVER['HTTP_X_FORWARDED_PROTO'] ) ) {
	$_SERVER['HTTPS'] = 'on';
}
// 2. Une extension de sécurité les désactive : l'administrateur peut les réautoriser explicitement.
//    Seul l'utilisateur Claude peut alors en utiliser : les autres comptes restent sans mot de passe d'application.
add_filter( 'wp_is_application_passwords_available', function ( $dispo ) {
	return '1' === get_option( 'iclaude_forcer' ) ? true : $dispo;
}, 999 );
add_filter( 'wp_is_application_passwords_available_for_user', function ( $dispo, $utilisateur ) {
	if ( '1' === get_option( 'iclaude_forcer' ) ) {
		return $utilisateur && ICLAUDE_LOGIN === $utilisateur->user_login;
	}
	return $dispo;
}, 999, 2 );

/** Pourquoi les mots de passe d'application sont-ils indisponibles ? */
function iclaude_diagnostic() {
	global $wp_filter;
	$d = array( 'https' => is_ssl(), 'proxy_https' => isset( $_SERVER['HTTP_X_FORWARDED_PROTO'] ) && 'https' === strtolower( (string) $_SERVER['HTTP_X_FORWARDED_PROTO'] ), 'environnement' => wp_get_environment_type(), 'bloqueurs' => array() );
	foreach ( array( 'wp_is_application_passwords_available', 'wp_is_application_passwords_available_for_user' ) as $crochet ) {
		if ( empty( $wp_filter[ $crochet ] ) ) {
			continue;
		}
		foreach ( $wp_filter[ $crochet ]->callbacks as $prio => $fns ) {
			foreach ( $fns as $fn ) {
				$f = $fn['function'];
				try {
					$ref  = is_array( $f ) ? new ReflectionMethod( $f[0], $f[1] ) : ( is_string( $f ) && strpos( $f, '::' ) ? new ReflectionMethod( $f ) : new ReflectionFunction( $f ) );
					$file = $ref->getFileName();
				} catch ( \Throwable $e ) {
					$file = '';
				}
				if ( $file && false === strpos( $file, 'integration-claude' ) ) {
					$d['bloqueurs'][] = preg_replace( '#^.*/(plugins|mu-plugins|themes)/#', '$1/', $file );
				}
			}
		}
	}
	$d['bloqueurs'] = array_values( array_unique( $d['bloqueurs'] ) );
	return $d;
}

/* ------------------------------------------------------------------ */
/* Champs Rank Math lisibles et modifiables via l'API REST              */
/* ------------------------------------------------------------------ */
add_action( 'init', function () {
	$champs = array(
		'rank_math_title'          => 'string',
		'rank_math_description'    => 'string',
		'rank_math_focus_keyword'  => 'string',
		'rank_math_canonical_url'  => 'string',
		'rank_math_facebook_title' => 'string',
		'rank_math_facebook_description' => 'string',
	);
	foreach ( array( 'post', 'page', 'aurea_realisation' ) as $type ) {
		foreach ( $champs as $cle => $format ) {
			register_post_meta( $type, $cle, array(
				'type'          => $format,
				'single'        => true,
				'show_in_rest'  => true,
				'auth_callback' => function ( $autorise, $cle, $id ) { return current_user_can( 'edit_post', $id ); },
			) );
		}
		register_post_meta( $type, 'rank_math_robots', array(
			'type'          => 'array',
			'single'        => true,
			'show_in_rest'  => array( 'schema' => array( 'type' => 'array', 'items' => array( 'type' => 'string', 'enum' => array( 'index', 'noindex', 'follow', 'nofollow', 'noarchive', 'nosnippet', 'noimageindex' ) ) ) ),
			'auth_callback' => function ( $autorise, $cle, $id ) { return current_user_can( 'edit_post', $id ); },
		) );
	}
} );

/* ------------------------------------------------------------------ */
/* Point d'accès de diagnostic (lecture seule)                          */
/* ------------------------------------------------------------------ */
add_action( 'rest_api_init', function () {
	register_rest_route( 'claude/v1', '/site', array(
		'methods'             => 'GET',
		'permission_callback' => function () { return current_user_can( 'edit_pages' ); },
		'callback'            => function () {
			if ( ! function_exists( 'get_plugins' ) ) {
				require_once ABSPATH . 'wp-admin/includes/plugin.php';
			}
			$actives = array();
			foreach ( (array) get_option( 'active_plugins', array() ) as $f ) {
				$d         = get_plugin_data( WP_PLUGIN_DIR . '/' . $f, false, false );
				$actives[] = array( 'nom' => $d['Name'], 'version' => $d['Version'] );
			}
			$theme = wp_get_theme();
			return array(
				'wordpress'      => get_bloginfo( 'version' ),
				'php'            => PHP_VERSION,
				'theme'          => array( 'nom' => $theme->get( 'Name' ), 'version' => $theme->get( 'Version' ) ),
				'extensions'     => $actives,
				'permaliens'     => get_option( 'permalink_structure' ),
				'langue'         => get_locale(),
				'indexation'     => '1' === (string) get_option( 'blog_public' ),
				'integration'    => ICLAUDE_VERSION,
			);
		},
	) );
} );

/* ------------------------------------------------------------------ */
/* Statistiques Independent Analytics (lecture seule, chiffres agrégés) */
/* ------------------------------------------------------------------ */
// Independent Analytics range ses données dans ses propres tables ({préfixe}independent_analytics_*), sans IP ni cookie.
// Ce point d'accès ne fait que des SELECT agrégés ; il s'adapte aux colonnes présentes (le schéma varie selon les versions).
function iclaude_ia_tables() {
	global $wpdb;
	$t = array();
	foreach ( (array) $wpdb->get_col( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $wpdb->prefix . 'independent_analytics_' ) . '%' ) ) as $nom ) {
		$t[ substr( $nom, strlen( $wpdb->prefix . 'independent_analytics_' ) ) ] = array( 'nom' => $nom, 'colonnes' => (array) $wpdb->get_col( "SHOW COLUMNS FROM `$nom`" ) );
	}
	return $t;
}
function iclaude_col( $tables, $table, $candidats ) {
	if ( empty( $tables[ $table ] ) ) {
		return null;
	}
	foreach ( (array) $candidats as $c ) {
		if ( in_array( $c, $tables[ $table ]['colonnes'], true ) ) {
			return $c;
		}
	}
	return null;
}
add_action( 'rest_api_init', function () {
	register_rest_route( 'claude/v1', '/statistiques', array(
		'methods'             => 'GET',
		'permission_callback' => function () { return current_user_can( 'edit_pages' ); },
		'args'                => array(
			'jours'   => array( 'type' => 'integer', 'default' => 30, 'minimum' => 1, 'maximum' => 365 ),
			'schema'  => array( 'type' => 'boolean', 'default' => false ),
		),
		'callback'            => function ( WP_REST_Request $r ) {
			global $wpdb;
			$tables = iclaude_ia_tables();
			if ( empty( $tables['views'] ) ) {
				return new WP_Error( 'iclaude_ia_absent', 'Independent Analytics n’est pas installé ou n’a encore rien enregistré.', array( 'status' => 404 ) );
			}
			$jours  = (int) $r['jours'];
			$depuis = gmdate( 'Y-m-d H:i:s', time() - $jours * DAY_IN_SECONDS );
			$v      = $tables['views']['nom'];
			$quand  = iclaude_col( $tables, 'views', array( 'viewed_at', 'created_at' ) );
			$sess   = iclaude_col( $tables, 'views', array( 'session_id' ) );
			$res    = iclaude_col( $tables, 'views', array( 'resource_id' ) );
			$out    = array( 'periode_jours' => $jours, 'depuis_utc' => $depuis );
			if ( ! $quand ) {
				return new WP_Error( 'iclaude_ia_schema', 'Format de données Independent Analytics non reconnu.', array( 'status' => 500, 'tables' => $tables ) );
			}
			$out['vues'] = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM `$v` WHERE `$quand` >= %s", $depuis ) );
			if ( $sess ) {
				$out['visites'] = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(DISTINCT `$sess`) FROM `$v` WHERE `$quand` >= %s", $depuis ) );
			}
			$out['vues_par_jour'] = $wpdb->get_results( $wpdb->prepare( "SELECT DATE(`$quand`) AS jour, COUNT(*) AS vues" . ( $sess ? ", COUNT(DISTINCT `$sess`) AS visites" : '' ) . " FROM `$v` WHERE `$quand` >= %s GROUP BY DATE(`$quand`) ORDER BY jour", $depuis ), ARRAY_A );
			// pages les plus vues
			if ( $res && ! empty( $tables['resources'] ) ) {
				$rt    = $tables['resources']['nom'];
				$titre = iclaude_col( $tables, 'resources', array( 'cached_title', 'title' ) );
				$url   = iclaude_col( $tables, 'resources', array( 'cached_url', 'url' ) );
				$champ = implode( ', ', array_filter( array( $titre ? "r.`$titre` AS titre" : null, $url ? "r.`$url` AS url" : null, iclaude_col( $tables, 'resources', array( 'resource' ) ) ? 'r.`resource` AS type' : null ) ) );
				if ( $champ ) {
					$out['pages'] = $wpdb->get_results( $wpdb->prepare( "SELECT $champ, COUNT(*) AS vues FROM `$v` v JOIN `$rt` r ON r.id = v.`$res` WHERE v.`$quand` >= %s GROUP BY r.id ORDER BY vues DESC LIMIT 25", $depuis ), ARRAY_A );
				}
			}
			// sources de trafic, pays et appareils (table des sessions)
			if ( $sess && ! empty( $tables['sessions'] ) ) {
				$st  = $tables['sessions']['nom'];
				$cle = iclaude_col( $tables, 'sessions', array( 'session_id', 'id' ) );
				$sel = "SELECT DISTINCT `$sess` FROM `$v` WHERE `$quand` >= %s";
				$ref = iclaude_col( $tables, 'sessions', array( 'referrer_id' ) );
				if ( $ref && ! empty( $tables['referrers'] ) ) {
					$rf  = $tables['referrers']['nom'];
					$dom = iclaude_col( $tables, 'referrers', array( 'domain' ) );
					$typ = iclaude_col( $tables, 'referrers', array( 'type' ) );
					if ( $dom ) {
						$out['sources'] = $wpdb->get_results( $wpdb->prepare( "SELECT f.`$dom` AS source" . ( $typ ? ", f.`$typ` AS type" : '' ) . ", COUNT(*) AS visites FROM `$st` s LEFT JOIN `$rf` f ON f.id = s.`$ref` WHERE s.`$cle` IN ($sel) GROUP BY f.id ORDER BY visites DESC LIMIT 20", $depuis ), ARRAY_A );
					}
				}
				// pays et appareils : [table, clé étrangère dans sessions, clés primaires possibles, libellés possibles]
				$dims = array(
					'pays'      => array( array( 'countries', 'country_codes' ), array( 'country_id', 'country_code_id' ), array( 'country_id', 'id' ), array( 'country', 'country_code' ) ),
					'appareils' => array( array( 'device_types' ), array( 'device_type_id' ), array( 'device_type_id', 'id' ), array( 'device_type', 'name' ) ),
					'navigateurs' => array( array( 'device_browsers' ), array( 'device_browser_id' ), array( 'device_browser_id', 'id' ), array( 'device_browser', 'name' ) ),
				);
				foreach ( $dims as $cle_out => $def ) {
					list( $tabs, $fk, $pks, $lib ) = $def;
					$tab = null;
					foreach ( $tabs as $x ) { if ( ! empty( $tables[ $x ] ) ) { $tab = $x; break; } }
					$c  = iclaude_col( $tables, 'sessions', $fk );
					$pk = $tab ? iclaude_col( $tables, $tab, $pks ) : null;
					$l  = $tab ? iclaude_col( $tables, $tab, $lib ) : null;
					if ( $c && $pk && $l ) {
						$out[ $cle_out ] = $wpdb->get_results( $wpdb->prepare( "SELECT t.`$l` AS valeur, COUNT(*) AS visites FROM `$st` s LEFT JOIN `{$tables[ $tab ]['nom']}` t ON t.`$pk` = s.`$c` WHERE s.`$cle` IN ($sel) GROUP BY t.`$pk` ORDER BY visites DESC LIMIT 15", $depuis ), ARRAY_A );
					}
				}
			}
			// formulaires envoyés (conversions)
			if ( ! empty( $tables['form_submissions'] ) && ( $fq = iclaude_col( $tables, 'form_submissions', array( 'created_at' ) ) ) ) {
				$out['formulaires_envoyes'] = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM `{$tables['form_submissions']['nom']}` WHERE `$fq` >= %s", $depuis ) );
			}
			if ( $r['schema'] ) {   // utile pour ajuster les requêtes si Independent Analytics change de format
				$out['schema'] = array_map( function ( $t ) { return $t['colonnes']; }, $tables );
			}
			return $out;
		},
	) );
} );

/* ------------------------------------------------------------------ */
/* Journal des écritures faites par Claude                              */
/* ------------------------------------------------------------------ */
add_filter( 'rest_request_after_callbacks', function ( $reponse, $gestionnaire, $requete ) {
	$u = wp_get_current_user();
	if ( ! $u || ICLAUDE_LOGIN !== $u->user_login || 'GET' === $requete->get_method() ) {
		return $reponse;
	}
	$journal   = (array) get_option( 'iclaude_journal', array() );
	$statut    = is_wp_error( $reponse ) ? 'erreur' : ( $reponse instanceof WP_REST_Response ? $reponse->get_status() : 200 );
	$journal[] = array( 'date' => current_time( 'mysql' ), 'methode' => $requete->get_method(), 'route' => $requete->get_route(), 'statut' => $statut );
	update_option( 'iclaude_journal', array_slice( $journal, -ICLAUDE_JOURNAL_MAX ), false );
	return $reponse;
}, 10, 3 );

/* ------------------------------------------------------------------ */
/* Page Réglages → Intégration Claude                                   */
/* ------------------------------------------------------------------ */
add_action( 'admin_menu', function () {
	add_options_page( 'Intégration Claude', 'Intégration Claude', 'manage_options', 'integration-claude', 'iclaude_page' );
} );

add_action( 'admin_post_iclaude', function () {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( 'Accès refusé.' );
	}
	check_admin_referer( 'iclaude' );
	$action = sanitize_key( $_POST['iclaude_action'] ?? '' );
	$retour = admin_url( 'options-general.php?page=integration-claude' );

	if ( 'generer' === $action ) {
		if ( ! wp_is_application_passwords_available() ) {
			wp_safe_redirect( add_query_arg( 'iclaude_msg', 'indispo', $retour ) );
			exit;
		}
		$u = iclaude_utilisateur();
		if ( ! $u ) {
			$id = wp_insert_user( array(
				'user_login'   => ICLAUDE_LOGIN,
				'user_pass'    => wp_generate_password( 64, true, true ),
				'user_email'   => 'claude-integration@' . wp_parse_url( home_url(), PHP_URL_HOST ),
				'display_name' => 'Claude (intégration)',
				'role'         => 'editor',
			) );
			if ( is_wp_error( $id ) ) {
				wp_die( esc_html( $id->get_error_message() ) );
			}
			$u = get_user_by( 'id', $id );
		}
		// une seule clé à la fois : les anciennes sont supprimées
		WP_Application_Passwords::delete_all_application_passwords( $u->ID );
		$cree = WP_Application_Passwords::create_new_application_password( $u->ID, array( 'name' => ICLAUDE_NOM_CLE ) );
		if ( is_wp_error( $cree ) ) {
			wp_die( esc_html( $cree->get_error_message() ) );
		}
		update_option( 'iclaude_actif', '1' );
		// la clé n'est affichée qu'une fois, puis oubliée (transitoire de 5 minutes, propre à cet administrateur)
		set_transient( 'iclaude_cle_' . get_current_user_id(), WP_Application_Passwords::chunk_password( $cree[0] ), 300 );
		wp_safe_redirect( add_query_arg( 'iclaude_msg', 'cle', $retour ) );
		exit;
	}
	if ( 'revoquer' === $action && ( $u = iclaude_utilisateur() ) ) {
		WP_Application_Passwords::delete_all_application_passwords( $u->ID );
		wp_safe_redirect( add_query_arg( 'iclaude_msg', 'revoque', $retour ) );
		exit;
	}
	if ( 'basculer' === $action ) {
		update_option( 'iclaude_actif', iclaude_actif() ? '0' : '1' );
		wp_safe_redirect( $retour );
		exit;
	}
	if ( 'forcer' === $action ) {
		update_option( 'iclaude_forcer', '1' === get_option( 'iclaude_forcer' ) ? '0' : '1' );
	}
	if ( 'https_proxy' === $action ) {
		update_option( 'iclaude_https_proxy', '1' === get_option( 'iclaude_https_proxy' ) ? '0' : '1' );
	}
	if ( 'vider' === $action ) {
		delete_option( 'iclaude_journal' );
	}
	wp_safe_redirect( $retour );
	exit;
} );

function iclaude_bouton( $action, $libelle, $classe = 'button', $confirmer = '' ) {
	echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" style="display:inline-block;margin-right:8px"' . ( $confirmer ? ' onsubmit="return confirm(\'' . esc_js( $confirmer ) . '\')"' : '' ) . '>';
	wp_nonce_field( 'iclaude' );
	echo '<input type="hidden" name="action" value="iclaude"><input type="hidden" name="iclaude_action" value="' . esc_attr( $action ) . '">';
	submit_button( $libelle, $classe, 'submit', false );
	echo '</form>';
}

function iclaude_page() {
	$u     = iclaude_utilisateur();
	$cles  = $u ? WP_Application_Passwords::get_user_application_passwords( $u->ID ) : array();
	$cle   = get_transient( 'iclaude_cle_' . get_current_user_id() );
	$msg   = sanitize_key( $_GET['iclaude_msg'] ?? '' );
	if ( $cle ) {
		delete_transient( 'iclaude_cle_' . get_current_user_id() );
	}
	echo '<div class="wrap"><h1>Intégration Claude</h1>';
	echo '<p style="max-width:760px">Cette extension donne à Claude un accès <strong>limité et révocable</strong> au site : modifier les pages, articles et médias, les réglages SEO de Rank Math, et lire les statistiques d’Independent Analytics. Claude ne peut <strong>pas</strong> installer d’extension, modifier le thème, gérer les utilisateurs ni changer les réglages du site.</p>';

	if ( ! wp_is_application_passwords_available() || 'indispo' === $msg ) {
		$d = iclaude_diagnostic();
		echo '<div class="notice notice-error" style="padding:12px 16px"><p style="font-size:14px"><strong>Les mots de passe d’application sont indisponibles sur ce site.</strong> Diagnostic :</p><ul style="list-style:disc;margin-left:20px">';
		echo '<li>HTTPS vu par WordPress : <strong>' . ( $d['https'] ? 'oui' : 'non' ) . '</strong>' . ( ! $d['https'] && $d['proxy_https'] ? ' (mais un proxy, Cloudflare ou l’hébergeur, annonce bien du HTTPS : activez l’option 1 ci-dessous)' : '' ) . '</li>';
		echo '<li>Extensions qui modifient ce réglage : <strong>' . ( $d['bloqueurs'] ? esc_html( implode( ', ', $d['bloqueurs'] ) ) : 'aucune' ) . '</strong></li></ul>';
		echo '<p><strong>Options de déblocage</strong> (à n’activer que si le diagnostic l’indique) :</p><p>';
		iclaude_bouton( 'https_proxy', ( '1' === get_option( 'iclaude_https_proxy' ) ? '✓ Option 1 active : ' : 'Option 1 : ' ) . 'reconnaître le HTTPS annoncé par le proxy' );
		echo '</p><p>';
		iclaude_bouton( 'forcer', ( '1' === get_option( 'iclaude_forcer' ) ? '✓ Option 2 active : ' : 'Option 2 : ' ) . 'autoriser les mots de passe d’application pour le seul compte Claude', 'button', '1' === get_option( 'iclaude_forcer' ) ? '' : 'Votre extension de sécurité les désactive pour tout le site. Cette option les autorise uniquement pour le compte claude-integration (Éditeur). Continuer ?' );
		echo '</p></div>';
	}
	if ( 'revoque' === $msg ) {
		echo '<div class="notice notice-success"><p>Clé révoquée : Claude n’a plus accès au site.</p></div>';
	}
	if ( $cle ) {
		echo '<div class="notice notice-warning" style="padding:14px 18px"><p style="font-size:15px"><strong>Votre clé, affichée une seule fois.</strong> Ne la collez pas dans la conversation : Claude vous ouvrira un formulaire sécurisé.</p>';
		echo '<table class="form-table" style="max-width:760px"><tr><th>Adresse du site</th><td><code>' . esc_html( wp_parse_url( home_url(), PHP_URL_HOST ) ) . '</code></td></tr>';
		echo '<tr><th>Identifiant</th><td><code style="font-size:15px">' . esc_html( ICLAUDE_LOGIN ) . '</code></td></tr>';
		echo '<tr><th>Mot de passe (clé)</th><td><code style="font-size:15px;user-select:all">' . esc_html( $cle ) . '</code></td></tr></table>';
		echo '<p>Dans le formulaire, choisissez le type « nom d’utilisateur et mot de passe ». Les espaces de la clé peuvent rester.</p></div>';
	}

	echo '<h2>Accès</h2><table class="form-table" style="max-width:760px">';
	echo '<tr><th>État</th><td>' . ( iclaude_actif() ? '<span style="color:#1f8f50;font-weight:600">● Actif</span>' : '<span style="color:#b32d2e;font-weight:600">● Coupé</span>' ) . '</td></tr>';
	echo '<tr><th>Utilisateur dédié</th><td>' . ( $u ? '<code>' . esc_html( ICLAUDE_LOGIN ) . '</code> (Éditeur)' : 'pas encore créé' ) . '</td></tr>';
	echo '<tr><th>Clé</th><td>' . ( $cles ? 'Une clé active, créée le ' . esc_html( wp_date( 'd/m/Y à H:i', $cles[0]['created'] ) ) . ( $cles[0]['last_used'] ? ', dernière utilisation le ' . esc_html( wp_date( 'd/m/Y à H:i', $cles[0]['last_used'] ) ) : ', jamais utilisée' ) : 'aucune' ) . '</td></tr></table><p>';
	iclaude_bouton( 'generer', $cles ? 'Générer une nouvelle clé (remplace l’ancienne)' : 'Générer la clé', 'button button-primary', $cles ? 'L’ancienne clé cessera de fonctionner. Continuer ?' : '' );
	if ( $u ) {
		iclaude_bouton( 'basculer', iclaude_actif() ? 'Couper l’accès' : 'Rétablir l’accès' );
	}
	if ( $cles ) {
		iclaude_bouton( 'revoquer', 'Révoquer la clé', 'button button-link-delete', 'Révoquer la clé de Claude ?' );
	}
	echo '</p>';

	$journal = array_reverse( (array) get_option( 'iclaude_journal', array() ) );
	if ( '1' === get_option( 'iclaude_forcer' ) || '1' === get_option( 'iclaude_https_proxy' ) ) {
		echo '<h2>Options de déblocage actives</h2><p>';
		if ( '1' === get_option( 'iclaude_https_proxy' ) ) { iclaude_bouton( 'https_proxy', 'Retirer l’option 1 (HTTPS du proxy)' ); }
		if ( '1' === get_option( 'iclaude_forcer' ) ) { iclaude_bouton( 'forcer', 'Retirer l’option 2 (mots de passe d’application pour Claude)' ); }
		echo '</p>';
	}
	echo '<h2>Journal des modifications faites par Claude</h2>';
	if ( ! $journal ) {
		echo '<p>Aucune modification pour le moment.</p>';
	} else {
		echo '<table class="widefat striped" style="max-width:960px"><thead><tr><th>Date</th><th>Action</th><th>Élément</th><th>Résultat</th></tr></thead><tbody>';
		foreach ( array_slice( $journal, 0, 50 ) as $l ) {
			echo '<tr><td>' . esc_html( $l['date'] ) . '</td><td>' . esc_html( $l['methode'] ) . '</td><td><code>' . esc_html( $l['route'] ) . '</code></td><td>' . esc_html( $l['statut'] ) . '</td></tr>';
		}
		echo '</tbody></table><p>';
		iclaude_bouton( 'vider', 'Vider le journal', 'button', 'Vider le journal ?' );
		echo '</p>';
	}
	echo '</div>';
}

// Désinstallation propre : à la suppression de l'extension, l'utilisateur Claude et ses clés disparaissent
register_uninstall_hook( __FILE__, 'iclaude_desinstaller' );
function iclaude_desinstaller() {
	$u = get_user_by( 'login', ICLAUDE_LOGIN );
	if ( $u ) {
		require_once ABSPATH . 'wp-admin/includes/user.php';
		wp_delete_user( $u->ID );
	}
	delete_option( 'iclaude_actif' );
	delete_option( 'iclaude_journal' );
	delete_option( 'iclaude_forcer' );
	delete_option( 'iclaude_https_proxy' );
}
