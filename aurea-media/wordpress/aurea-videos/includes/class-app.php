<?php
/** Adresse /stats : la page de l'application, son fichier d'installation et son mode hors ligne. */
defined( 'ABSPATH' ) || exit;

class AV_App {

	const FILES = array( 'theme.js', 'app.css', 'videos.css', 'ui.js', 'marche.js', 'analyse.js', 'inspire.js', 'comptes.js', 'app.js', 'logo-light.png', 'logo-dark.png', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'badge-96.png' );
	const FONTS = array( 'geist.woff2', 'geist-mono-400.woff2', 'bricolage-grotesque.woff2' );

	public static function init(): void {
		add_action( 'init', array( __CLASS__, 'route' ), 1 );
		add_action( 'admin_menu', function () {
			add_menu_page( 'Mes vidéos', 'Mes vidéos', AV_CAP, 'aurea-videos', '__return_null', 'dashicons-video-alt3', 4 );
		} );
		add_action( 'admin_init', function () {
			if ( ! wp_doing_ajax() && 'aurea-videos' === ( $_GET['page'] ?? '' ) && current_user_can( AV_CAP ) ) {
				wp_safe_redirect( home_url( '/' . AV_SLUG . '/' ) );
				exit;
			}
		}, 1 );
		add_filter( 'plugin_action_links_aurea-videos/aurea-videos.php', function ( $l ) {
			array_unshift( $l, '<a href="' . esc_url( home_url( '/' . AV_SLUG . '/' ) ) . '">Ouvrir</a>' );
			return $l;
		} );
	}

	private static function u( string $f ): string {
		return AV_URL . "assets/$f?v=" . AV_VERSION . '-' . filemtime( AV_DIR . "/assets/$f" );
	}

	/**
	 * Retire tout ce qui attend d'être envoyé : une extension de cache (WP Optimize par exemple) ajoute sinon une ligne
	 * « <!-- page NOT cached --> » après nos données, qui deviennent illisibles pour l'application malgré un code 200.
	 */
	public static function raw(): void {
		while ( ob_get_level() && @ob_end_clean() ); // phpcs:ignore
	}

	public static function route(): void {
		$path = trim( (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ), '/' );
		$home = trim( (string) wp_parse_url( home_url(), PHP_URL_PATH ), '/' );
		$path = '' === $home ? $path : ( 0 === strpos( "$path/", "$home/" ) ? ltrim( substr( $path, strlen( $home ) ), '/' ) : '' );
		if ( AV_SLUG !== $path && 0 !== strpos( $path, AV_SLUG . '/' ) ) {
			return;
		}
		if ( ! defined( 'DONOTCACHEPAGE' ) ) {
			define( 'DONOTCACHEPAGE', true );
		}
		header( 'X-Robots-Tag: noindex, nofollow' );
		header( 'Referrer-Policy: same-origin' );
		$p = (string) substr( $path, strlen( AV_SLUG ) + 1 );
		if ( 0 === strpos( $p, 'api/' ) ) {
			AV_Api::serve( substr( $p, 4 ) );
		}
		if ( 0 === strpos( $p, 'cron/' ) ) {
			self::raw();
			nocache_headers();
			if ( ! hash_equals( AV_Api::cron_key(), substr( $p, 5 ) ) ) {
				status_header( 404 );
				exit;
			}
			if ( ! get_transient( 'av_cron' ) ) {
				set_transient( 'av_cron', 1, 240 );
				AV_Sync::run( 45 );
			}
			exit( 'ok' );
		}
		if ( 'youtube/retour' === $p ) {
			AV_Youtube::revenir();
		}
		if ( 'manifest.webmanifest' === $p ) {
			self::raw();
			$icon = function ( $s, $u = 'any' ) { return array( 'src' => self::u( "icon-$s.png" ), 'sizes' => "{$s}x$s", 'type' => 'image/png', 'purpose' => $u ); };
			header( 'Content-Type: application/manifest+json' );
			echo wp_json_encode( array( 'id' => home_url( '/' . AV_SLUG ), 'name' => 'Aurea Vidéos', 'short_name' => 'Vidéos', 'start_url' => home_url( '/' . AV_SLUG . '/' ), 'scope' => home_url( '/' ), 'display' => 'standalone',
				'background_color' => '#0b0b0e', 'theme_color' => '#0b0b0e', 'lang' => 'fr', 'icons' => array( $icon( 192 ), $icon( 512 ), $icon( 512, 'maskable' ) ) ), JSON_UNESCAPED_SLASHES );
			exit;
		}
		if ( 'sw.js' === $p ) {
			self::raw();
			nocache_headers();
			header( 'Content-Type: text/javascript; charset=utf-8' );
			$files = array_merge( array_map( array( __CLASS__, 'u' ), self::FILES ), array_map( function ( $f ) { return AV_URL . "assets/fonts/$f"; }, self::FONTS ), array( home_url( '/' . AV_SLUG . '/' ) ) );
			$v     = substr( md5( implode( '|', $files ) . filemtime( __FILE__ ) . filemtime( AV_DIR . '/assets/sw.js' ) ), 0, 12 );
			echo 'const V = ' . wp_json_encode( "aurea-videos-$v" ) . ', HOME = ' . wp_json_encode( home_url( '/' . AV_SLUG . '/' ), JSON_UNESCAPED_SLASHES ) . ', ICON = ' . wp_json_encode( array( self::u( 'icon-192.png' ), self::u( 'badge-96.png' ) ), JSON_UNESCAPED_SLASHES ) . ', FILES = ' . wp_json_encode( $files, JSON_UNESCAPED_SLASHES ) . ";\n";
			readfile( AV_DIR . '/assets/sw.js' ); // phpcs:ignore
			exit;
		}
		if ( '' !== $p && false !== $p ) {
			status_header( 404 );
			exit;
		}
		if ( '/' !== substr( (string) wp_parse_url( $_SERVER['REQUEST_URI'], PHP_URL_PATH ), -1 ) ) {
			wp_safe_redirect( home_url( '/' . AV_SLUG . '/' ), 301 );
			exit;
		}
		self::page();
	}

	/** Page fixe, sans aucune donnée : elle peut être gardée dans le téléphone et s'ouvrir sans attendre le site. */
	private static function page(): void {
		$u    = function ( $f ) { return esc_url( self::u( $f ) ); };
		$nav  = array( 'accueil' => array( '#/', 'home', "Vue d'ensemble" ), 'videos' => array( '#/videos', 'film', 'Mes vidéos' ), 'avenir' => array( '#/avenir', 'calendar', 'À venir' ), 'commentaires' => array( '#/commentaires', 'chat', 'Commentaires' ), 'evolution' => array( '#/evolution', 'trend', 'Évolution' ), 'marche' => array( '#/marche', 'spark', 'Analyse' ), 'inspiration' => array( '#/inspiration', 'eye', 'Inspiration' ), 'reglages' => array( '#/reglages', 'sliders', 'Réglages' ) );
		$base = rtrim( home_url( '/' . AV_SLUG . '/' ), '/' );
		nocache_headers();
		header( 'X-Frame-Options: DENY' );
		header( 'Content-Type: text/html; charset=utf-8' );
		?><!doctype html>
<html lang="fr" data-theme="dark" data-base="<?php echo esc_attr( $base ); ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>Mes vidéos</title>
<link rel="icon" href="<?php echo $u( 'icon-192.png' ); ?>">
<link rel="manifest" href="<?php echo esc_url( "$base/manifest.webmanifest" ); ?>">
<link rel="apple-touch-icon" href="<?php echo $u( 'icon-180.png' ); ?>">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Vidéos">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="theme-color" content="#0b0b0e">
<script src="<?php echo $u( 'theme.js' ); ?>"></script>
<link rel="preload" href="<?php echo esc_url( AV_URL . 'assets/fonts/geist.woff2' ); ?>" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?php echo $u( 'app.css' ); ?>">
<link rel="stylesheet" href="<?php echo $u( 'videos.css' ); ?>">
</head>
<body>
<div class="layout" id="layout" hidden>
  <aside class="sidebar" id="sidebar" aria-label="Navigation principale">
    <div class="brand brand-logo"><img class="logo-img logo-for-light" src="<?php echo $u( 'logo-light.png' ); ?>" alt="Aurea Media" width="430" height="142"><img class="logo-img logo-for-dark" src="<?php echo $u( 'logo-dark.png' ); ?>" alt="" width="430" height="142"><small>Mes vidéos</small></div>
    <div id="apps"></div>
    <button class="accent" data-act="sync"><i data-i="refresh"></i>Actualiser les chiffres</button>
    <nav id="nav">
      <?php foreach ( $nav as $k => $n ) { ?>
      <a href="<?php echo esc_attr( $n[0] ); ?>" data-route="<?php echo esc_attr( $k ); ?>"><i data-i="<?php echo esc_attr( $n[1] ); ?>"></i><span class="label"><?php echo esc_html( $n[2] ); ?></span><?php echo 'commentaires' === $k ? '<span class="count" data-todo></span>' : ''; ?></a>
      <?php } ?>
    </nav>
    <div class="side-foot">
      <span class="grow small muted" id="fresh"></span>
      <button class="ghost icon" aria-label="Thème clair ou sombre" title="Thème clair ou sombre" data-act="theme"><span class="only-dark"><i data-i="sun"></i></span><span class="only-light"><i data-i="moon"></i></span></button>
    </div>
  </aside>
  <main>
    <header class="topbar">
      <button class="ghost icon menu" aria-label="Ouvrir le menu" data-act="menu"><i data-i="menu"></i></button>
      <h1 id="title">Mes vidéos</h1>
      <button class="ghost icon rf show-only-sm" aria-label="Actualiser les chiffres" data-act="sync"><i data-i="refresh"></i></button>
      <div class="top-actions" id="actions"></div>
    </header>
    <section id="view" class="view" tabindex="-1"></section>
  </main>
</div>
<nav class="bottom-nav" id="bottom" aria-label="Navigation rapide" hidden>
  <a href="#/" data-route="accueil"><i data-i="home"></i>Accueil</a>
  <a href="#/videos" data-route="videos"><i data-i="film"></i>Vidéos</a>
  <a href="#/avenir" data-route="avenir"><i data-i="calendar"></i>À venir</a>
  <a href="#/commentaires" data-route="commentaires"><i data-i="chat"></i>Messages<span class="dot" data-todo></span></a>
  <a href="#/reglages" data-route="reglages"><i data-i="sliders"></i>Réglages</a>
</nav>
<div id="lock" class="lock" hidden></div>
<div id="modal" class="modal"><div class="modal-panel" id="modal-body" role="dialog" aria-modal="true"></div></div>
<div id="tip" class="tip" hidden></div>
<div id="toasts" role="status" aria-live="polite"></div>
<script src="<?php echo $u( 'ui.js' ); ?>"></script>
<script src="<?php echo $u( 'marche.js' ); ?>"></script>
<script src="<?php echo $u( 'analyse.js' ); ?>"></script>
<script src="<?php echo $u( 'inspire.js' ); ?>"></script>
<script src="<?php echo $u( 'comptes.js' ); ?>"></script>
<script src="<?php echo $u( 'app.js' ); ?>"></script>
</body>
</html>
		<?php
		exit;
	}
}
