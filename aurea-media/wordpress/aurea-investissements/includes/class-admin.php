<?php
/** Page plein écran, adresse courte /investissements, installation sur l'écran d'accueil du téléphone. */
defined( 'ABSPATH' ) || exit;

class IV_Admin {

	const SLUG = 'aurea-investissements';

	public static function init(): void {
		add_action( 'admin_menu', function () {
			add_menu_page( 'Mes investissements', 'Mes investissements', IV_CAP, self::SLUG, '__return_null', 'dashicons-chart-line', 5 );
		} );
		add_action( 'admin_init', array( __CLASS__, 'render' ), 1 );
		add_action( 'init', array( __CLASS__, 'short_url' ), 1 );
		add_filter( 'plugin_action_links_aurea-investissements/aurea-investissements.php', function ( $l ) {
			array_unshift( $l, '<a href="' . esc_url( self::url() ) . '">Ouvrir</a>' );
			return $l;
		} );
	}

	public static function url(): string {
		return admin_url( 'admin.php?page=' . self::SLUG );
	}

	public static function short_url(): void {
		$path = trim( (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ), '/' );
		$home = trim( (string) wp_parse_url( home_url(), PHP_URL_PATH ), '/' );
		if ( trim( "$home/investissements", '/' ) === $path ) {
			nocache_headers();
			wp_safe_redirect( is_user_logged_in() ? self::url() : wp_login_url( self::url() ) );
			exit;
		}
		if ( trim( "$home/investissements/manifest.webmanifest", '/' ) === $path ) {
			$icon = function ( $s ) { return array( 'src' => IV_URL . "assets/icon-$s.png", 'sizes' => "{$s}x$s", 'type' => 'image/png' ); };
			header( 'Content-Type: application/manifest+json' );
			echo wp_json_encode( array( 'id' => home_url( '/investissements' ), 'name' => 'Aurea Investissements', 'short_name' => 'Investir', 'start_url' => home_url( '/investissements' ), 'scope' => home_url( '/' ), 'display' => 'standalone',
				'background_color' => '#0b0b0e', 'theme_color' => '#0b0b0e', 'lang' => 'fr', 'icons' => array( $icon( 192 ), $icon( 512 ) ) ), JSON_UNESCAPED_SLASHES );
			exit;
		}
	}

	public static function render(): void {
		if ( wp_doing_ajax() || ( $_GET['page'] ?? '' ) !== self::SLUG ) {
			return;
		}
		if ( ! current_user_can( IV_CAP ) ) {
			wp_die( 'Accès réservé.', 403 );
		}
		nocache_headers();
		header( 'X-Frame-Options: SAMEORIGIN' );
		$u   = function ( $f ) { return esc_url( IV_URL . "assets/$f?v=" . IV_VERSION . '-' . filemtime( IV_DIR . "/assets/$f" ) ); };
		$cfg = array( 'root' => esc_url_raw( rest_url( IV_Api::NS ) ), 'nonce' => wp_create_nonce( 'wp_rest' ), 'version' => IV_VERSION );
		$nav = array( 'accueil' => array( '#/', 'home', "Vue d'ensemble" ), 'positions' => array( '#/positions', 'layers', 'Mes positions' ), 'versements' => array( '#/versements', 'calendar', "Ce que j'investis" ),
			'performance' => array( '#/performance', 'trend', 'Performance' ), 'projection' => array( '#/projection', 'compass', 'Projection' ), 'emprunts' => array( '#/emprunts', 'bank', 'Emprunts' ),
			'journal' => array( '#/journal', 'list', 'Journal' ), 'reglages' => array( '#/reglages', 'sliders', 'Réglages et cours' ) );
		?><!doctype html>
<html lang="fr" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>Mes investissements</title>
<link rel="icon" href="<?php echo $u( 'icon-192.png' ); ?>">
<link rel="manifest" href="<?php echo esc_url( home_url( '/investissements/manifest.webmanifest' ) ); ?>">
<link rel="apple-touch-icon" href="<?php echo $u( 'icon-180.png' ); ?>">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Investir">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="theme-color" content="#0b0b0e">
<script src="<?php echo $u( 'theme.js' ); ?>"></script>
<link rel="preload" href="<?php echo esc_url( IV_URL . 'assets/fonts/geist.woff2' ); ?>" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?php echo $u( 'app.css' ); ?>">
</head>
<body>
<div class="layout">
  <aside class="sidebar" id="sidebar" aria-label="Navigation principale">
    <div class="brand brand-logo"><img class="logo-img logo-for-light" src="<?php echo $u( 'logo-light.png' ); ?>" alt="Aurea Media" width="430" height="142"><img class="logo-img logo-for-dark" src="<?php echo $u( 'logo-dark.png' ); ?>" alt="" width="430" height="142"><small>Mes investissements</small></div>
    <?php $apps = array_filter( array( 'AC_Admin' => array( '/compta', 'Compta' ), 'RV_Admin' => array( '/revenus', 'Revenus' ), 'IV_Admin' => array( '/investissements', 'Investir' ) ), 'class_exists', ARRAY_FILTER_USE_KEY ); if ( count( $apps ) > 1 ) { ?><div class="apps" role="navigation" aria-label="Mes applications"><?php foreach ( $apps as $c => $l ) { ?><a href="<?php echo esc_url( home_url( $l[0] ) ); ?>" <?php echo __CLASS__ === $c ? 'aria-current="true"' : ''; ?>><?php echo esc_html( $l[1] ); ?></a><?php } ?></div><?php } ?>
    <button class="accent" data-act="add"><i data-i="plus"></i>Ajouter une opération</button>
    <nav id="nav">
      <?php foreach ( $nav as $k => $n ) { ?>
      <a href="<?php echo esc_attr( $n[0] ); ?>" data-route="<?php echo esc_attr( $k ); ?>"><i data-i="<?php echo esc_attr( $n[1] ); ?>"></i><span class="label"><?php echo esc_html( $n[2] ); ?></span></a>
      <?php } ?>
    </nav>
    <div class="side-foot">
      <span class="grow"></span>
      <button class="ghost icon" aria-label="Masquer ou afficher les montants" title="Masquer ou afficher les montants" data-act="hide"><i data-i="eye"></i></button>
      <button class="ghost icon" aria-label="Thème clair ou sombre" title="Thème clair ou sombre" data-act="theme"><span class="only-dark"><i data-i="sun"></i></span><span class="only-light"><i data-i="moon"></i></span></button>
      <a class="btn ghost icon" aria-label="Retour à WordPress" title="Retour à WordPress" href="<?php echo esc_url( admin_url() ); ?>"><i data-i="external"></i></a>
    </div>
  </aside>
  <main>
    <header class="topbar">
      <button class="ghost icon menu" aria-label="Ouvrir le menu" data-act="menu"><i data-i="menu"></i></button>
      <h1 id="title">Mes investissements</h1>
      <div class="top-actions" id="actions"></div>
    </header>
    <section id="view" class="view" tabindex="-1"><div class="skeleton"><div></div><div></div><div></div></div></section>
  </main>
</div>
<nav class="bottom-nav" aria-label="Navigation rapide">
  <a href="#/" data-route="accueil"><i data-i="home"></i>Accueil</a>
  <a href="#/positions" data-route="positions"><i data-i="layers"></i>Positions</a>
  <button type="button" data-act="add" class="add"><i data-i="plus"></i><span class="sr-only">Ajouter</span></button>
  <a href="#/versements" data-route="versements"><i data-i="calendar"></i>Investi</a>
  <a href="#/projection" data-route="projection"><i data-i="compass"></i>Projection</a>
</nav>
<div id="modal" class="modal"><div class="modal-panel" id="modal-body" role="dialog" aria-modal="true"></div></div>
<div id="tip" class="tip" hidden></div>
<div id="toasts" role="status" aria-live="polite"></div>
<script>window.IV = <?php echo wp_json_encode( $cfg ); ?>;</script>
<script src="<?php echo $u( 'ui.js' ); ?>"></script>
<script src="<?php echo $u( 'calc.js' ); ?>"></script>
<script src="<?php echo $u( 'app.js' ); ?>"></script>
</body>
</html>
		<?php
		exit;
	}
}
