<?php
/**
 * Plugin Name: Aurea Vidéos
 * Description: Statistiques, commentaires et vidéos à venir sur Instagram, Facebook, TikTok, YouTube et la fiche Google. Adresse : /stats
 * Version: 1.5.0
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * Author: Aurea Media
 * License: GPL-2.0-or-later
 */
defined( 'ABSPATH' ) || exit;

define( 'AV_VERSION', '1.5.0' );
define( 'AV_DIR', __DIR__ );
define( 'AV_URL', plugin_dir_url( __FILE__ ) );
// « videos » est déjà redirigé vers la page Motion Design pour les visiteurs du site.
define( 'AV_SLUG', 'stats' );
define( 'AV_CAP', 'manage_options' );

foreach ( array( 'store', 'groupe', 'auth', 'push', 'sync', 'inspire', 'lien', 'youtube', 'api', 'app' ) as $av_file ) {
	require_once AV_DIR . "/includes/class-$av_file.php";
}
// Désinstallation : les données sont volontairement conservées dans la base.
register_activation_hook( __FILE__, array( 'AV_Store', 'install' ) );
register_deactivation_hook( __FILE__, function () { wp_clear_scheduled_hook( 'aurea_videos_sync' ); } );
add_action( 'plugins_loaded', array( 'AV_Store', 'maybe_install' ) );
AV_Sync::init();
AV_App::init();
AV_Lien::init();
AV_Youtube::init();
