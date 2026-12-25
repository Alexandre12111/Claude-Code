<?php
/**
 * Plugin Name: Aurea Investissements
 * Description: Suivi privé de votre patrimoine : actions, ETF, cryptos, épargne, immobilier, emprunts, performance et projection. Adresse : /investissements
 * Version: 1.4.1
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * Author: Aurea Media
 * License: GPL-2.0-or-later
 */
defined( 'ABSPATH' ) || exit;

define( 'IV_VERSION', '1.4.1' );
define( 'IV_DIR', __DIR__ );
define( 'IV_URL', plugin_dir_url( __FILE__ ) );
define( 'IV_CAP', 'manage_options' );

foreach ( array( 'socle', 'store', 'quotes', 'sheet', 'reference', 'alerts', 'api', 'admin' ) as $iv_file ) {
	require_once IV_DIR . "/includes/class-$iv_file.php";
}
// Désinstallation : les données sont volontairement conservées dans la base.
register_activation_hook( __FILE__, array( 'IV_Store', 'install' ) );
register_deactivation_hook( __FILE__, function () { wp_clear_scheduled_hook( 'iv_refresh_quotes' ); IV_Socle::stop(); } );
add_action( 'plugins_loaded', array( 'IV_Store', 'maybe_install' ) );
IV_Socle::init( array( 'slug' => 'investissements', 'name' => 'Aurea Investissements', 'short' => 'Investir', 'url' => IV_URL, 'dir' => IV_DIR, 'version' => IV_VERSION, 'cap' => IV_CAP, 'page' => array( 'IV_Admin', 'page' ),
	'types' => IV_Alerts::TYPES, 'alerts' => array( 'IV_Alerts', 'all' ), 'count' => array( 'IV_Alerts', 'count' ), 'undone' => array( 'IV_Store', 'clean_prices' ) ) );
IV_Quotes::init();
IV_Sheet::init();
IV_Api::init();
IV_Admin::init();
