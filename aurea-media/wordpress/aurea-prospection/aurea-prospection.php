<?php
/**
 * Plugin Name: Aurea Prospection
 * Description: Pilotage privé de vos mails de prospection : envois, réponses, rebonds, délivrabilité, relances et rendez-vous. Adresse : /prospection
 * Version: 2.0.0
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * Author: Aurea Media
 * License: GPL-2.0-or-later
 */
defined( 'ABSPATH' ) || exit;

define( 'PX_VERSION', '2.0.0' );
define( 'PX_DIR', __DIR__ );
define( 'PX_URL', plugin_dir_url( __FILE__ ) );
define( 'PX_CAP', 'manage_options' );

foreach ( array( 'socle', 'store', 'imap', 'mime', 'sync', 'dns', 'tests', 'alerts', 'api', 'admin' ) as $px_file ) {
	require_once PX_DIR . "/includes/class-$px_file.php";
}
// Désinstallation : les données sont volontairement conservées dans la base.
register_activation_hook( __FILE__, array( 'PX_Store', 'install' ) );
register_deactivation_hook( __FILE__, function () {
	PX_Socle::stop();
	PX_Sync::stop();
} );
add_action( 'plugins_loaded', array( 'PX_Store', 'maybe_install' ) );
PX_Socle::init( array( 'slug' => 'prospection', 'name' => 'Aurea Prospection', 'short' => 'Prospection', 'url' => PX_URL, 'dir' => PX_DIR, 'version' => PX_VERSION, 'cap' => PX_CAP, 'page' => array( 'PX_Admin', 'page' ),
	'types' => PX_Alerts::TYPES, 'alerts' => array( 'PX_Alerts', 'all' ), 'count' => array( 'PX_Alerts', 'count' ) ) );
PX_Sync::init();
PX_Api::init();
PX_Admin::init();
