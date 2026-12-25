<?php
/**
 * Plugin Name: Aurea Revenus
 * Description: Suivi privé de vos revenus personnels : par mois, par source et par heure travaillée. Adresse : /revenus
 * Version: 1.5.1
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * Author: Aurea Media
 * License: GPL-2.0-or-later
 */
defined( 'ABSPATH' ) || exit;

define( 'RV_VERSION', '1.5.1' );
define( 'RV_DIR', __DIR__ );
define( 'RV_URL', plugin_dir_url( __FILE__ ) );
define( 'RV_CAP', 'manage_options' );

foreach ( array( 'socle', 'store', 'import', 'alerts', 'api', 'admin' ) as $rv_file ) {
	require_once RV_DIR . "/includes/class-$rv_file.php";
}
// Désinstallation : les données sont volontairement conservées dans la base.
register_activation_hook( __FILE__, array( 'RV_Store', 'install' ) );
register_deactivation_hook( __FILE__, array( 'RV_Socle', 'stop' ) );
add_action( 'plugins_loaded', array( 'RV_Store', 'maybe_install' ) );
RV_Socle::init( array( 'slug' => 'revenus', 'name' => 'Aurea Revenus', 'short' => 'Revenus', 'url' => RV_URL, 'dir' => RV_DIR, 'version' => RV_VERSION, 'cap' => RV_CAP, 'page' => array( 'RV_Admin', 'page' ),
	'types' => RV_Alerts::TYPES, 'alerts' => array( 'RV_Alerts', 'all' ), 'count' => array( 'RV_Alerts', 'count' ) ) );
RV_Api::init();
RV_Admin::init();
