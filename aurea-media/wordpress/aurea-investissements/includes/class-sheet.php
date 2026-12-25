<?php
/**
 * Liaison automatique avec la feuille Google de l'utilisateur.
 * Un script collé dans la feuille demande la liste des codes, puis envoie les cours. Il ne voit ni quantités, ni montants, ni noms de comptes.
 */
defined( 'ABSPATH' ) || exit;

class IV_Sheet {

	const FRESH = 3 * HOUR_IN_SECONDS;

	public static function init(): void {
		add_action( 'rest_api_init', function () {
			// ouverte à Google : protégée par la clé secrète du script, pas par la connexion WordPress
			register_rest_route( IV_Api::NS, '/feuille', array( 'methods' => 'POST', 'permission_callback' => array( __CLASS__, 'allowed' ),
				'callback' => function ( WP_REST_Request $q ) {
					nocache_headers();
					return rest_ensure_response( self::receive( (array) ( $q->get_json_params()['cours'] ?? array() ) ) );
				} ) );
		} );
	}

	public static function allowed( WP_REST_Request $q ): bool {
		$k = (string) get_option( IV_Store::opt( 'sheet_key' ) );
		$v = ( (array) $q->get_json_params() )['cle'] ?? '';
		return '' !== $k && is_string( $v ) && hash_equals( $k, $v );
	}

	/** Script prêt à coller. $renew coupe l'accès de l'ancien. */
	public static function script( bool $renew = false ): string {
		$k = (string) get_option( IV_Store::opt( 'sheet_key' ) );
		if ( $renew || '' === $k ) {
			$k = bin2hex( random_bytes( 24 ) );
			update_option( IV_Store::opt( 'sheet_key' ), $k, false );
			delete_option( IV_Store::opt( 'sheet_push' ) );
		}
		return strtr( (string) file_get_contents( __DIR__ . '/feuille-google.js' ), array( '__ADRESSE__' => esc_url_raw( rest_url( IV_Api::NS . '/feuille' ) ), '__CLE__' => $k ) );
	}

	/** Dernier envoi : at (0 : jamais), n cours reçus. */
	public static function last(): array {
		$p = (array) get_option( IV_Store::opt( 'sheet_push' ), array() );
		return array( 'at' => (int) ( $p['at'] ?? 0 ), 'n' => (int) ( $p['n'] ?? 0 ) );
	}

	public static function alive(): bool {
		return self::last()['at'] > time() - self::FRESH;
	}

	/** @return array{codes:string[],recus:int} Codes à suivre, et nombre de cours enregistrés. */
	public static function receive( array $list ): array {
		$assets = IV_Store::rows( 'SELECT * FROM ' . IV_Store::t( 'assets' ) . " WHERE provider='gsheet' AND watch=0 ORDER BY id" );
		$codes  = array();
		foreach ( $assets as $a ) {
			$c = strtoupper( $a['symbol'] );
			if ( preg_match( '/^[A-Z0-9][A-Z0-9:._-]{0,39}$/', $c ) ) { // jamais une formule
				$codes[ $c ] = true;
			}
		}
		$rows = array();
		foreach ( array_slice( $list, 0, 500 ) as $r ) {
			if ( is_array( $r ) && is_string( $r[0] ?? null ) && isset( $codes[ strtoupper( $r[0] ) ] ) ) {
				$num = function ( $v ) { return is_int( $v ) || is_float( $v ) ? IV_Quotes::number( sprintf( '%.8F', $v ) ) : null; };
				$cur = is_string( $r[3] ?? null ) && preg_match( '/^[A-Za-z]{3}$/', $r[3] ) ? strtoupper( 'GBp' === $r[3] ? 'GBX' : $r[3] ) : '';
				$rows[ strtoupper( $r[0] ) ] = array( $num( $r[1] ?? null ), $num( $r[2] ?? null ), $cur, is_string( $r[4] ?? null ) ? $r[4] : '' );
			}
		}
		$n = $rows ? IV_Quotes::apply_sheet( $assets, $rows, true ) : 0;
		if ( $list ) {
			update_option( IV_Store::opt( 'sheet_push' ), array( 'at' => time(), 'n' => $n ), false );
		}
		return array( 'codes' => array_keys( $codes ), 'recus' => $n );
	}
}
