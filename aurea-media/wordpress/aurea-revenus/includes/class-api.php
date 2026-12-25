<?php
/** API privée : réservée à l'administrateur connecté (nonce WordPress vérifié par l'API REST). */
defined( 'ABSPATH' ) || exit;

class RV_Api {

	const NS = 'aurea-revenus/v1';
	/** Actions que le bouton « Annuler » sait défaire (l'import et la restauration ont leur propre retour en arrière). */
	const UNDO = array( 'save_entry', 'bulk', 'confirm_hours', 'delete_entry', 'save_source', 'skip', 'kinds' );

	public static function init(): void {
		add_action( 'rest_api_init', function () {
			foreach ( array(
				array( 'GET', '/all', 'all' ),
				array( 'POST', '/entries', 'save_entry' ),
				array( 'POST', '/entries/bulk', 'bulk' ),
				array( 'PUT', '/entries/(?P<id>\d+)', 'save_entry' ),
				array( 'POST', '/entries/(?P<id>\d+)/ok', 'confirm_hours' ),
				array( 'DELETE', '/entries/(?P<id>\d+)', 'delete_entry' ),
				array( 'PUT', '/sources/(?P<id>\d+)', 'save_source' ),
				array( 'POST', '/sources/(?P<id>\d+)/skip', 'skip' ),
				array( 'POST', '/kinds', 'kinds' ),
				array( 'PUT', '/settings', 'save_settings' ),
				array( 'POST', '/import', 'import' ),
				array( 'POST', '/import/undo', 'undo' ),
				array( 'POST', '/restore', 'restore' ),
				array( 'GET', '/export/(?P<type>csv|json)', 'export' ),
			) as $r ) {
				register_rest_route( self::NS, $r[1], array( 'methods' => $r[0], 'permission_callback' => function () { return current_user_can( RV_CAP ); },
					'callback' => function ( WP_REST_Request $q ) use ( $r ) {
						nocache_headers();
						try {
							$do = function () use ( $r, $q ) { return self::{ $r[2] }( $q ); };
							return in_array( $r[2], self::UNDO, true ) ? RV_Undo::around( array( RV_Store::t( 'sources' ) => array(), RV_Store::t( 'entries' ) => array(), RV_Store::t( 'months' ) => array( 'key' => array( 'month' ) ) ), $do ) : rest_ensure_response( $do() );
						} catch ( RV_Error $e ) {
							return new WP_Error( 'rv', $e->getMessage(), array( 'status' => 400 ) );
						}
					} ) );
			}
		} );
	}

	private static function body( $q ): array {
		return (array) $q->get_json_params();
	}

	/** Données jointes à la page : l'application s'affiche sans attendre un second appel. */
	public static function first(): ?array {
		try {
			return self::all( null );
		} catch ( Throwable $e ) {
			return null; // l'application les demandera elle même et affichera l'erreur
		}
	}

	private static function all( $q ): array {
		return RV_Store::all() + array( 'categories' => RV_Store::CATEGORIES, 'can_undo' => (bool) get_option( RV_Store::opt( 'avant_import' ) ), 'today' => current_time( 'Y-m-d' ), 'investi' => (object) self::invested() );
	}

	/** Montant investi par mois, si Aurea Investissements est installé (lecture seule). */
	private static function invested(): array {
		try {
			return method_exists( 'IV_Store', 'invested' ) && ! defined( 'RV_TEST_PREFIX' ) ? IV_Store::invested() : array();
		} catch ( Throwable $e ) {
			return array();
		}
	}

	private static function save_entry( $q ): array {
		return array( 'id' => RV_Store::save_entry( self::body( $q ), (int) ( $q->get_url_params()['id'] ?? 0 ) ) );
	}

	private static function bulk( $q ): array {
		$list = array_slice( (array) ( self::body( $q )['entries'] ?? array() ), 0, 100 );
		RV_Store::tx( function () use ( $list ) {
			foreach ( $list as $e ) {
				RV_Store::save_entry( (array) $e );
			}
		} );
		return array( 'count' => count( $list ) );
	}

	private static function confirm_hours( $q ): array {
		RV_Store::confirm_hours( (int) $q->get_url_params()['id'] );
		return array( 'ok' => true );
	}

	private static function delete_entry( $q ): array {
		RV_Store::delete_entry( (int) $q['id'] );
		return array( 'ok' => true );
	}

	private static function save_source( $q ): array {
		return RV_Store::save_source( (int) $q->get_url_params()['id'], self::body( $q ) );
	}

	private static function skip( $q ): array {
		RV_Store::skip( (int) $q->get_url_params()['id'], (string) ( self::body( $q )['month'] ?? '' ) );
		return array( 'ok' => true );
	}

	private static function kinds( $q ): array {
		$b = self::body( $q );
		return array( 'count' => RV_Store::set_kinds( (array) ( $b['sources'] ?? array() ), (array) ( $b['entries'] ?? array() ), (string) ( $b['year'] ?? '' ) ) );
	}

	private static function save_settings( $q ): array {
		RV_Store::save_settings( self::body( $q ) );
		return array( 'ok' => true );
	}

	private static function upload( $q ): string {
		$f = $q->get_file_params()['file'] ?? null;
		if ( ! $f || $f['error'] || ! is_uploaded_file( $f['tmp_name'] ) ) {
			throw new RV_Error( 'Aucun fichier reçu.' );
		}
		if ( $f['size'] > 10 * 1024 * 1024 ) {
			throw new RV_Error( 'Fichier trop volumineux (10 Mo maximum).' );
		}
		return $f['tmp_name']; // lu puis supprimé par PHP : le fichier n'est jamais enregistré sur le site
	}

	private static function import( $q ): array {
		$months = RV_Import::read( self::upload( $q ) );
		if ( '1' === $q->get_param( 'apply' ) ) {
			return RV_Import::apply( $months );
		}
		$exist = array_column( RV_Store::rows( 'SELECT DISTINCT month FROM ' . RV_Store::t( 'entries' ) ), 'month' );
		$out   = array();
		foreach ( $months as $m => $d ) {
			$out[] = array( 'month' => $m, 'lines' => count( $d['lines'] ), 'net_cents' => array_sum( array_column( $d['lines'], 'net_cents' ) ), 'hours_c' => array_sum( array_column( $d['lines'], 'hours_c' ) ), 'replace' => in_array( $m, $exist, true ) );
		}
		return array( 'preview' => $out );
	}

	private static function undo( $q ): array {
		RV_Import::undo();
		return array( 'ok' => true );
	}

	private static function restore( $q ): array {
		$d = json_decode( (string) file_get_contents( self::upload( $q ) ), true );
		$b = RV_Store::dump();
		RV_Store::restore( $d );
		update_option( RV_Store::opt( 'avant_import' ), $b, false );
		return array( 'ok' => true );
	}

	public static function csv(): string {
		$a   = RV_Store::all();
		$src = array_column( $a['sources'], null, 'id' );
		$n   = function ( $c ) { return str_replace( '.', ',', (string) ( $c / 100 ) ); };
		$t   = function ( $v ) { // un texte commençant par = + - @ serait exécuté comme une formule par le tableur
			return '"' . str_replace( '"', '""', preg_match( '/^[=+\-@\t]/', $v ) ? "'$v" : $v ) . '"';
		};
		$out = "\xEF\xBB\xBFMois;Date;Source;Catégorie;Net;Heures;Prestations;Net par heure;Note;Encaissement\r\n";
		foreach ( $a['entries'] as $e ) {
			$s    = $src[ $e['source_id'] ];
			$out .= implode( ';', array( $e['month'], $e['day'] ?: '', $t( $s['name'] ), $t( RV_Store::CATEGORIES[ $s['category'] ] ?? '' ), $n( $e['net_cents'] ), $n( $e['hours_c'] ), $e['sessions'],
				$e['hours_c'] ? $n( round( $e['net_cents'] / $e['hours_c'] * 100 ) ) : '', $t( $e['note'] ), $t( RV_Store::KINDS[ RV_Store::kind_of( $e, $s, $a['settings']['tax'] ) ] ) ) ) . "\r\n";
		}
		return $out;
	}

	private static function export( $q ) {
		$csv = 'csv' === $q->get_url_params()['type'];
		$out = $csv ? self::csv() : wp_json_encode( RV_Store::dump(), JSON_UNESCAPED_UNICODE );
		header( 'Content-Type: ' . ( $csv ? 'text/csv' : 'application/json' ) . '; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="aurea-revenus-' . current_time( 'Y-m-d' ) . ( $csv ? '.csv' : '.json' ) . '"' );
		header( 'X-Content-Type-Options: nosniff' );
		echo $out; // phpcs:ignore
		exit;
	}
}
