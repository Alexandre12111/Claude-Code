<?php
/**
 * Plugin Name:       Aurea Compta
 * Description:       Comptabilité de la SASU Aurea Media : banque Qonto, recettes, dépenses, apports en compte courant, TVA (CA3 / CA12), impôt sur les sociétés, clôture annuelle, FEC et exports. Accès réservé aux administrateurs, sur ordinateur et téléphone (adresse /compta).
 * Version:           1.11.0
 * Requires at least: 6.0
 * Requires PHP:      8.1
 * Author:            Aurea Media
 * Author URI:        https://aurea-media.fr/
 * License:           Propriétaire
 * Text Domain:       aurea-compta
 */

defined( 'ABSPATH' ) || exit;

define( 'AC_VERSION', '1.11.0' );
define( 'AC_DIR', __DIR__ );
define( 'AC_URL', plugin_dir_url( __FILE__ ) );
define( 'AC_CAP', 'manage_options' );

foreach ( array( 'socle', 'money', 'db', 'rules', 'ledger', 'posting', 'services', 'checks', 'reports', 'vat', 'tax', 'closing',
	'pdf', 'xlsx', 'exports', 'qonto', 'ai', 'backup', 'mileage', 'reprise', 'calendar', 'subscriptions', 'alerts', 'liasse', 'parcours', 'demarches', 'api', 'admin' ) as $ac_file ) {
	if ( file_exists( AC_DIR . "/includes/class-$ac_file.php" ) ) {
		require_once AC_DIR . "/includes/class-$ac_file.php";
	}
}

register_activation_hook( __FILE__, array( 'AC_DB', 'install' ) );
register_deactivation_hook( __FILE__, function () {
	wp_clear_scheduled_hook( 'aurea_compta_hourly' );
	AC_Socle::stop();
} );
// Désinstallation : les tables et les pièces sont volontairement conservées
// (obligation de conservation de 10 ans). Exporter les données avant toute suppression manuelle.

add_action( 'plugins_loaded', function () {
	$v = (int) get_option( AC_DB::opt( 'schema' ) );
	if ( $v >= AC_DB::SCHEMA_VERSION || get_transient( 'aurea_compta_maj_pause' ) ) {
		return;
	}
	// Un échec ici ne doit jamais empêcher le site public de s'afficher.
	try {
		if ( $v ) {
			AC_Backup::backup( 'avant-mise-a-jour' );
		}
		AC_DB::install();
		delete_option( AC_DB::opt( 'maj_erreur' ) );
	} catch ( Throwable $e ) {
		update_option( AC_DB::opt( 'maj_erreur' ), $e->getMessage(), false );
		set_transient( 'aurea_compta_maj_pause', 1, 5 * MINUTE_IN_SECONDS );
		error_log( 'Aurea Compta, mise à jour : ' . $e->getMessage() );
	}
} );
add_action( 'admin_notices', function () {
	$e = current_user_can( 'manage_options' ) ? get_option( AC_DB::opt( 'maj_erreur' ) ) : '';
	if ( $e ) {
		echo '<div class="notice notice-error"><p><b>Aurea Compta :</b> la mise à jour des données a échoué, vos données sont intactes. ' . esc_html( $e ) . '</p></div>';
	}
} );

AC_Socle::init( array( 'slug' => 'compta', 'name' => 'Aurea Compta', 'short' => 'Compta', 'url' => AC_URL, 'dir' => AC_DIR, 'version' => AC_VERSION, 'cap' => AC_CAP, 'page' => array( 'AC_Admin', 'page' ),
	'types' => AC_Alerts::TYPES, 'alerts' => array( 'AC_Alerts', 'all' ), 'count' => array( 'AC_Alerts', 'count' ), 'undone' => array( 'AC_Api', 'undone' ) ) );
if ( class_exists( 'AC_Api' ) ) {
	AC_Api::init();
}
if ( class_exists( 'AC_Admin' ) ) {
	AC_Admin::init();
}
