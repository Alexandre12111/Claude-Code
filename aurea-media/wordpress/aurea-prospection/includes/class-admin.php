<?php
/** Page plein écran de l'application (adresse courte et installation : voir class-socle.php). */
defined( 'ABSPATH' ) || exit;

class PX_Admin {

	const SLUG = 'aurea-prospection';

	public static function init(): void {
		add_action( 'admin_menu', function () {
			add_menu_page( 'Ma prospection', 'Ma prospection', PX_CAP, self::SLUG, '__return_null', 'dashicons-email-alt', 5 );
		} );
		add_action( 'admin_init', array( __CLASS__, 'render' ), 1 );
		add_filter( 'plugin_action_links_aurea-prospection/aurea-prospection.php', function ( $l ) {
			array_unshift( $l, '<a href="' . esc_url( self::url() ) . '">Ouvrir</a>' );
			return $l;
		} );
	}

	public static function url(): string {
		return PX_Socle::url();
	}

	public static function render(): void {
		if ( wp_doing_ajax() || ( $_GET['page'] ?? '' ) !== self::SLUG ) {
			return;
		}
		if ( ! current_user_can( PX_CAP ) ) {
			wp_die( 'Accès réservé.', 403 );
		}
		self::page();
	}

	/** La page complète, données comprises : un seul aller et retour avec le site pour ouvrir l'application. */
	public static function page(): void {
		nocache_headers();
		header( 'X-Frame-Options: SAMEORIGIN' );
		$u   = function ( $f ) { return esc_url( PX_Socle::asset( $f ) ); };
		$cfg = array( 'root' => esc_url_raw( rest_url( PX_Api::NS ) ), 'nonce' => wp_create_nonce( 'wp_rest' ), 'version' => PX_VERSION, 'socle' => PX_Socle::config() );
		$nav = array( 'accueil' => array( '#/', 'home', "Vue d'ensemble" ), 'jour' => array( '#/jour', 'play', 'Ma journée' ), 'mails' => array( '#/mails', 'mail', 'Mails' ), 'reponses' => array( '#/reponses', 'reply', 'Réponses' ), 'suivi' => array( '#/suivi', 'target', 'Suivi commercial' ),
			'delivrabilite' => array( '#/delivrabilite', 'shield', 'Délivrabilité' ), 'analyse' => array( '#/analyse', 'trend', 'Analyse' ), 'agenda' => array( '#/agenda', 'calendar', 'Agenda' ), 'reglages' => array( '#/reglages', 'sliders', 'Réglages et boîtes' ) );
		?><!doctype html>
<html lang="fr" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>Prospection</title>
<link rel="icon" href="<?php echo $u( 'icon-192.png' ); ?>">
<link rel="manifest" href="<?php echo esc_url( PX_Socle::url( '/manifest.webmanifest' ) ); ?>">
<link rel="apple-touch-icon" href="<?php echo $u( 'icon-180.png' ); ?>">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Prospection">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="theme-color" content="#0b0b0e">
<script src="<?php echo $u( 'theme.js' ); ?>"></script>
<link rel="preload" href="<?php echo esc_url( PX_URL . 'assets/fonts/geist.woff2' ); ?>" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?php echo $u( 'app.css' ); ?>">
<link rel="stylesheet" href="<?php echo $u( 'prospection.css' ); ?>">
</head>
<body>
<div class="layout">
  <aside class="sidebar" id="sidebar" aria-label="Navigation principale">
    <div class="brand brand-logo"><img class="logo-img logo-for-light" src="<?php echo $u( 'logo-light.png' ); ?>" alt="Aurea Media" width="430" height="142"><img class="logo-img logo-for-dark" src="<?php echo $u( 'logo-dark.png' ); ?>" alt="" width="430" height="142"><small>Ma prospection par mail</small></div>
    <?php $apps = array_filter( array( 'AC_Admin' => array( '/compta', 'Compta' ), 'RV_Admin' => array( '/revenus', 'Revenus' ), 'IV_Admin' => array( '/investissements', 'Investir' ), 'AV_App' => array( '/stats/', 'Vidéos' ), 'PX_Admin' => array( '/prospection', 'Prospection' ) ), 'class_exists', ARRAY_FILTER_USE_KEY ); if ( count( $apps ) > 1 ) { ?><div class="apps" role="navigation" aria-label="Mes applications"><?php foreach ( $apps as $c => $l ) { ?><a href="<?php echo esc_url( home_url( $l[0] ) ); ?>" <?php echo __CLASS__ === $c ? 'aria-current="true"' : ''; ?>><?php echo esc_html( $l[1] ); ?></a><?php } ?></div><?php } ?>
    <button class="accent" data-act="nouveau"><i data-i="plus"></i><span>Ajouter une entreprise</span></button>
    <nav id="nav">
      <?php foreach ( $nav as $k => $n ) { ?>
      <a href="<?php echo esc_attr( $n[0] ); ?>" data-route="<?php echo esc_attr( $k ); ?>"><i data-i="<?php echo esc_attr( $n[1] ); ?>"></i><span class="label"><?php echo esc_html( $n[2] ); ?></span><?php echo 'reponses' === $k ? '<span class="count" data-todo hidden></span>' : ( 'jour' === $k ? '<span class="count" data-jour hidden></span>' : '' ); ?></a>
      <?php } ?>
    </nav>
    <div class="side-foot">
      <button class="ghost sm grow lire" data-act="lire" title="Lire mes boîtes"><i data-i="refresh"></i><span id="fresh"></span></button>
      <button class="ghost icon" aria-label="Masquer ou afficher les montants" title="Masquer ou afficher les montants" data-act="hide"><i data-i="eye"></i></button>
      <button class="ghost icon" aria-label="Thème clair ou sombre" title="Thème clair ou sombre" data-act="theme"><span class="only-dark"><i data-i="sun"></i></span><span class="only-light"><i data-i="moon"></i></span></button>
      <a class="btn ghost icon" aria-label="Retour à WordPress" title="Retour à WordPress" href="<?php echo esc_url( admin_url() ); ?>"><i data-i="external"></i></a>
    </div>
  </aside>
  <main>
    <header class="topbar">
      <button class="ghost icon menu" aria-label="Ouvrir le menu" data-act="menu"><i data-i="menu"></i></button>
      <h1 id="title">Prospection</h1>
      <div class="top-actions" id="actions"></div>
    </header>
    <section id="view" class="view" tabindex="-1"><div class="skeleton"><div></div><div></div><div></div></div></section>
  </main>
</div>
<nav class="bottom-nav" aria-label="Navigation rapide">
  <a href="#/" data-route="accueil"><i data-i="home"></i>Accueil</a>
  <a href="#/mails" data-route="mails"><i data-i="mail"></i>Mails</a>
  <a href="#/jour" data-route="jour" class="add"><i data-i="play"></i><span class="sr-only">Ma journée</span><span class="count" data-jour hidden></span></a>
  <a href="#/reponses" data-route="reponses"><i data-i="reply"></i>Réponses</a>
  <a href="#/agenda" data-route="agenda"><i data-i="calendar"></i>Agenda</a>
</nav>
<div id="modal" class="modal"><div class="modal-panel" id="modal-body" role="dialog" aria-modal="true"></div></div>
<div id="tip" class="tip" hidden></div>
<div id="toasts" role="status" aria-live="polite"></div>
<script>window.PX = <?php echo wp_json_encode( $cfg, JSON_HEX_TAG ); ?>; window.PX.data = <?php echo wp_json_encode( PX_Api::first(), JSON_HEX_TAG | JSON_UNESCAPED_UNICODE ) ?: 'null'; ?>;</script>
<script src="<?php echo $u( 'ui.js' ); ?>"></script>
<script src="<?php echo $u( 'socle.js' ); ?>"></script>
<script src="<?php echo $u( 'calc.js' ); ?>"></script>
<script src="<?php echo $u( 'textes.js' ); ?>"></script>
<script src="<?php echo $u( 'journee.js' ); ?>"></script>
<script src="<?php echo $u( 'app.js' ); ?>"></script>
</body>
</html>
		<?php
		exit;
	}
}
