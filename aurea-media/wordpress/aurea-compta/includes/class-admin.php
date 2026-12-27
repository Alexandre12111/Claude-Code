<?php
/**
 * Page de l'application en plein écran et tâches planifiées (adresse courte et installation : voir class-socle.php).
 */
defined( 'ABSPATH' ) || exit;

class AC_Admin {

	const SLUG = 'aurea-compta';

	public static function init(): void {
		add_action( 'admin_menu', array( __CLASS__, 'menu' ) );
		add_action( 'admin_init', array( __CLASS__, 'render_standalone' ), 1 );
		add_action( 'aurea_compta_hourly', array( __CLASS__, 'hourly' ) );
		add_action( 'init', function () {
			if ( ! wp_next_scheduled( 'aurea_compta_hourly' ) ) {
				wp_schedule_event( time() + 300, 'hourly', 'aurea_compta_hourly' );
			}
		} );
		add_filter( 'plugin_action_links_aurea-compta/aurea-compta.php', function ( $links ) {
			array_unshift( $links, '<a href="' . esc_url( self::url() ) . '">Ouvrir</a>' );
			return $links;
		} );
	}

	public static function url(): string {
		return AC_Socle::url();
	}

	public static function menu(): void {
		add_menu_page( 'Aurea Compta', 'Aurea Compta', AC_CAP, self::SLUG, '__return_null', 'dashicons-chart-pie', 3 );
	}

	/** Tâche horaire : synchronisation Qonto et sauvegarde quotidienne. */
	public static function hourly(): void {
		AC_Ledger::ensure_fiscal_year( AC_DB::today() );
		try {
			AC_Backup::daily();
		} catch ( Throwable $e ) {
			error_log( 'Aurea Compta, sauvegarde : ' . $e->getMessage() );
		}
		AC_Qonto::maybe_sync();
		if ( get_option( AC_DB::opt( 'recurring_day' ) ) !== AC_DB::today() ) {
			update_option( AC_DB::opt( 'recurring_day' ), AC_DB::today(), false );
			AC_Subscriptions::refresh();
		}
		try {
			AC_Calendar::send_reminders();
		} catch ( Throwable $e ) {
			// un rappel manqué ne doit pas bloquer la tâche planifiée
		}
	}

	/** L'application s'affiche en plein écran, sans l'habillage de l'administration. */
	public static function render_standalone(): void {
		if ( wp_doing_ajax() || ( $_GET['page'] ?? '' ) !== self::SLUG ) {
			return;
		}
		if ( ! current_user_can( AC_CAP ) ) {
			wp_die( 'Accès réservé aux administrateurs.', 403 );
		}
		self::page();
	}

	/** La page complète, chiffres de l'accueil compris : un seul aller et retour avec le site pour ouvrir l'application. */
	public static function page(): void {
		nocache_headers();
		header( 'X-Frame-Options: SAMEORIGIN' );
		$config = array(
			'root'  => esc_url_raw( rest_url( AC_Api::NS . '/' ) ),
			'nonce' => wp_create_nonce( 'wp_rest' ),
			'admin' => admin_url(),
			'logout' => wp_logout_url( home_url( '/compta' ) ),
			'user'  => wp_get_current_user()->display_name,
			'version' => AC_VERSION,
			'socle' => AC_Socle::config(),
		);
		$u = function ( $f ) { return esc_url( AC_Socle::asset( $f ) ); };
		?><!doctype html>
<html lang="fr" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>Aurea Compta</title>
<link rel="icon" href="<?php echo $u( 'icon-192.png' ); ?>">
<link rel="manifest" href="<?php echo esc_url( AC_Socle::url( '/manifest.webmanifest' ) ); ?>">
<link rel="apple-touch-icon" href="<?php echo $u( 'icon-180.png' ); ?>">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Compta">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="theme-color" content="#0b0b0e">
<script src="<?php echo $u( 'theme.js' ); ?>"></script>
<link rel="preload" href="<?php echo esc_url( AC_URL . 'assets/fonts/geist.woff2' ); ?>" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?php echo $u( 'app.css' ); ?>">
<link rel="stylesheet" href="<?php echo $u( 'demarches.css' ); ?>">
</head>
<body>
<a class="sr-only" href="#view">Aller au contenu</a>
<div class="layout">
  <aside class="sidebar" id="sidebar" aria-label="Navigation principale">
    <div class="brand brand-logo"><img class="logo-img logo-for-light" src="<?php echo esc_url( AC_URL . 'assets/logo-light.png' ); ?>" alt="Aurea Media" width="430" height="142"><img class="logo-img logo-for-dark" src="<?php echo esc_url( AC_URL . 'assets/logo-dark.png' ); ?>" alt="" aria-hidden="true" width="430" height="142"><small>Comptabilité SASU</small></div>
    <?php $apps = array_filter( array( 'AC_Admin' => array( '/compta', 'Compta' ), 'RV_Admin' => array( '/revenus', 'Revenus' ), 'IV_Admin' => array( '/investissements', 'Investir' ), 'AV_App' => array( '/stats/', 'Vidéos' ), 'PX_Admin' => array( '/prospection', 'Prospection' ) ), 'class_exists', ARRAY_FILTER_USE_KEY ); if ( count( $apps ) > 1 ) { ?><div class="apps" role="navigation" aria-label="Mes applications"><?php foreach ( $apps as $c => $l ) { ?><a href="<?php echo esc_url( home_url( $l[0] ) ); ?>" <?php echo __CLASS__ === $c ? 'aria-current="true"' : ''; ?>><?php echo esc_html( $l[1] ); ?></a><?php } ?></div><?php } ?>
    <button class="accent" onclick="quickAdd()"><svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg>Ajouter</button>
    <button class="search-btn" onclick="openSearch()" aria-label="Rechercher (raccourci /)"><svg class="icon" aria-hidden="true"><use href="#i-search"/></svg><span>Rechercher</span><kbd aria-hidden="true">/</kbd></button>
    <nav id="nav">
      <a href="#/" data-route=""><svg class="icon" aria-hidden="true"><use href="#i-home"/></svg><span class="label">Vue d'ensemble</span></a>
      <a href="#/operations" data-route="operations"><svg class="icon" aria-hidden="true"><use href="#i-bank"/></svg><span class="label">Opérations</span><span class="count" id="c-operations"></span></a>
      <a href="#/recettes" data-route="recettes"><svg class="icon" aria-hidden="true"><use href="#i-invoice"/></svg><span class="label">Recettes et factures</span></a>
      <a href="#/couts" data-route="couts"><svg class="icon" aria-hidden="true"><use href="#i-sync"/></svg><span class="label">Coûts récurrents</span></a>
      <a href="#/associe" data-route="associe"><svg class="icon" aria-hidden="true"><use href="#i-user"/></svg><span class="label">Apports personnels</span></a>
      <a href="#/tva" data-route="tva"><svg class="icon" aria-hidden="true"><use href="#i-percent"/></svg><span class="label">TVA</span></a>
      <a href="#/demarches" data-route="demarches"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg><span class="label">Démarches</span><span class="count" id="c-demarches"></span></a>
      <a href="#/echeances" data-route="echeances"><svg class="icon" aria-hidden="true"><use href="#i-calendar"/></svg><span class="label">Échéances</span><span class="count" id="c-echeances"></span></a>
      <a href="#/comptabilite" data-route="comptabilite"><svg class="icon" aria-hidden="true"><use href="#i-book"/></svg><span class="label">Comptabilité</span></a>
      <a href="#/cloture" data-route="cloture"><svg class="icon" aria-hidden="true"><use href="#i-archive"/></svg><span class="label">Clôture et exports</span></a>
      <a href="#/parametres" data-route="parametres"><svg class="icon" aria-hidden="true"><use href="#i-sliders"/></svg><span class="label">Paramètres</span></a>
    </nav>
    <div class="side-foot">
      <button class="ghost grow" onclick="openAssistant()"><svg class="icon" aria-hidden="true"><use href="#i-sparkles"/></svg>Assistant</button>
      <button class="ghost icon" aria-label="Masquer ou afficher les montants" title="Masquer ou afficher les montants" onclick="UI.discret()"><svg class="icon" aria-hidden="true"><use href="#i-eye"/></svg></button>
      <button class="ghost icon" id="theme-btn" aria-label="Basculer le thème clair ou sombre" title="Thème clair ou sombre" onclick="UI.theme();themeIcon()"><svg class="icon" aria-hidden="true"><use href="#i-moon"/></svg></button>
      <a class="btn ghost icon" aria-label="Retour à l'administration WordPress" title="Retour à WordPress" href="<?php echo esc_url( admin_url() ); ?>"><svg class="icon" aria-hidden="true"><use href="#i-external"/></svg></a>
    </div>
  </aside>
  <main>
    <header class="topbar" id="topbar">
      <button class="ghost icon menu" aria-label="Ouvrir le menu" aria-controls="sidebar" aria-expanded="false" onclick="toggleSidebar()"><svg class="icon" aria-hidden="true"><use href="#i-menu"/></svg></button>
      <h1 id="page-title">Vue d'ensemble</h1>
      <div class="top-actions" id="top-actions"></div>
    </header>
    <div id="banner"></div>
    <section id="view" class="view" tabindex="-1" aria-live="polite"></section>
  </main>
</div>
<nav class="bottom-nav" aria-label="Navigation rapide">
  <a href="#/" data-route=""><svg class="icon" aria-hidden="true"><use href="#i-home"/></svg>Accueil</a>
  <a href="#/operations" data-route="operations"><svg class="icon" aria-hidden="true"><use href="#i-bank"/></svg>Opérations<span class="dot" id="b-operations"></span></a>
  <button type="button" class="add" onclick="quickAdd()"><svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg><span class="sr-only">Ajouter</span></button>
  <a href="#/recettes" data-route="recettes"><svg class="icon" aria-hidden="true"><use href="#i-invoice"/></svg>Recettes</a>
  <button type="button" onclick="toggleSidebar()" aria-label="Plus de rubriques"><svg class="icon" aria-hidden="true"><use href="#i-more"/></svg>Plus</button>
</nav>
<div id="drawer" class="drawer" aria-hidden="true"><div class="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title"><button class="ghost icon close" aria-label="Fermer" onclick="closeDrawer()"><svg class="icon" aria-hidden="true"><use href="#i-x"/></svg></button><div id="drawer-body"></div></div></div>
<div id="modal" class="modal" aria-hidden="true"><div class="modal-panel" id="modal-body" role="dialog" aria-modal="true"></div></div>
<div id="tip" class="tip" hidden></div>
<div id="toasts" role="status" aria-live="polite"></div>
<script>window.AC = <?php echo wp_json_encode( $config, JSON_HEX_TAG ); ?>; window.AC.first = <?php echo wp_json_encode( (object) AC_Api::first(), JSON_HEX_TAG | JSON_UNESCAPED_UNICODE ) ?: '{}'; ?>;</script>
<script src="<?php echo $u( 'ui.js' ); ?>"></script>
<script src="<?php echo $u( 'marques.js' ); ?>"></script>
<script src="<?php echo $u( 'logos.js' ); ?>"></script>
<script src="<?php echo $u( 'socle.js' ); ?>"></script>
<script src="<?php echo $u( 'tri.js' ); ?>"></script>
<script src="<?php echo $u( 'couts.js' ); ?>"></script>
<script src="<?php echo $u( 'demarches.js' ); ?>"></script>
<script src="<?php echo $u( 'app.js' ); ?>"></script>
</body>
</html>
		<?php
		exit;
	}
}
