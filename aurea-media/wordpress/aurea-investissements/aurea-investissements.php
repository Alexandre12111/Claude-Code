<?php
/**
 * Plugin Name: Aurea Investissements
 * Description: Suivi privé de votre patrimoine : actions, ETF, cryptos, épargne, immobilier, emprunts, performance et projection. Adresse : /investissements
 * Version: 1.3.0
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * Author: Aurea Media
 * License: GPL-2.0-or-later
 */
defined( 'ABSPATH' ) || exit;

define( 'IV_VERSION', '1.3.0' );
define( 'IV_DIR', __DIR__ );
define( 'IV_URL', plugin_dir_url( __FILE__ ) );
define( 'IV_CAP', 'manage_options' );

foreach ( array( 'store', 'quotes', 'sheet', 'api', 'admin' ) as $iv_file ) {
	require_once IV_DIR . "/includes/class-$iv_file.php";
}
// Désinstallation : les données sont volontairement conservées dans la base.
register_activation_hook( __FILE__, array( 'IV_Store', 'install' ) );
register_deactivation_hook( __FILE__, function () { wp_clear_scheduled_hook( 'iv_refresh_quotes' ); } );
add_action( 'plugins_loaded', array( 'IV_Store', 'maybe_install' ) );
IV_Quotes::init();
IV_Sheet::init();
IV_Api::init();
IV_Admin::init();
