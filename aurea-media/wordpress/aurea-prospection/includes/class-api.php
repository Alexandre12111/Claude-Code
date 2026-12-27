<?php
/** API privée : réservée à l'administrateur connecté (nonce WordPress vérifié par l'API REST). Seule exception : /vue, le compteur facultatif des maquettes. */
defined( 'ABSPATH' ) || exit;

class PX_Api {

	const NS = 'aurea-prospection/v1';
	/** Actions que le bouton « Annuler » sait défaire. */
	const UNDO = array( 'save_prospect', 'act', 'bulk', 'classify', 'add_reply', 'move' );

	public static function init(): void {
		add_action( 'rest_api_init', function () {
			foreach ( array(
				array( 'GET', '/all', 'all' ),
				array( 'GET', '/textes', 'texts' ),
				array( 'GET', '/prospects/(?P<id>\d+)', 'sheet' ),
				array( 'PUT', '/prospects/(?P<id>\d+)', 'save_prospect' ),
				array( 'POST', '/prospects', 'create' ),
				array( 'DELETE', '/prospects/(?P<id>\d+)', 'forget' ),
				array( 'POST', '/dates', 'move' ),
				array( 'POST', '/prospects/(?P<id>\d+)/faire', 'act' ),
				array( 'POST', '/prospects/faire', 'bulk' ),
				array( 'POST', '/prospects/(?P<id>\d+)/reponses', 'add_reply' ),
				array( 'PUT', '/messages/(?P<id>\d+)', 'classify' ),
				array( 'POST', '/lire', 'read' ),
				array( 'POST', '/dns', 'dns' ),
				array( 'POST', '/essais', 'add_test' ),
				array( 'DELETE', '/essais/(?P<id>\d+)', 'delete_test' ),
				array( 'PUT', '/constats/(?P<id>\d+)', 'place' ),
				array( 'POST', '/boites', 'save_box' ),
				array( 'PUT', '/boites/(?P<box>b[0-9a-f]{8})', 'save_box' ),
				array( 'POST', '/boites/(?P<box>b[0-9a-f]{8})/essayer', 'try_box' ),
				array( 'DELETE', '/boites/(?P<box>b[0-9a-f]{8})', 'delete_box' ),
				array( 'PUT', '/reglages', 'save_settings' ),
				array( 'POST', '/cle', 'new_key' ),
				array( 'POST', '/import', 'import' ),
				array( 'POST', '/restaurer', 'restore' ),
				array( 'GET', '/export/(?P<type>csv|json)', 'export' ),
			) as $r ) {
				register_rest_route( self::NS, $r[1], array( 'methods' => $r[0], 'permission_callback' => function () { return current_user_can( PX_CAP ); },
					'callback' => function ( WP_REST_Request $q ) use ( $r ) {
						nocache_headers();
						try {
							$do = function () use ( $r, $q ) { return self::{ $r[2] }( $q ); };
							return in_array( $r[2], self::UNDO, true ) ? PX_Undo::around( self::tables( $r[2], $q ), $do ) : rest_ensure_response( $do() );
						} catch ( PX_Error $e ) {
							return new WP_Error( 'px', $e->getMessage(), array( 'status' => 400 ) );
						}
					} ) );
			}
			register_rest_route( self::NS, '/vue', array( 'methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => array( __CLASS__, 'seen' ) ) );
		} );
	}

	/** Lignes que l'action peut toucher, pour pouvoir revenir en arrière. */
	private static function tables( string $fn, $q ): array {
		$ids = array( (int) ( $q->get_url_params()['id'] ?? 0 ) );
		if ( 'bulk' === $fn ) {
			$ids = array_merge( array( 0 ), array_map( 'intval', array_slice( (array) ( self::body( $q )['ids'] ?? array() ), 0, 500 ) ) );
		} elseif ( 'move' === $fn ) {
			$ids = array_merge( array( 0 ), array_map( 'intval', array_slice( array_keys( (array) ( self::body( $q )['dates'] ?? array() ) ), 0, 1000 ) ) );
		} elseif ( 'classify' === $fn ) {
			$ids = array( (int) ( PX_Store::rows( 'SELECT prospect_id FROM ' . PX_Store::t( 'messages' ) . ' WHERE id=%d', $ids )[0]['prospect_id'] ?? 0 ) );
		}
		$in = implode( ',', $ids );
		return array( PX_Store::t( 'prospects' ) => array( 'where' => "id IN ($in)" ), PX_Store::t( 'messages' ) => array( 'where' => "prospect_id IN ($in)" ), PX_Store::t( 'log' ) => array( 'where' => "prospect_id IN ($in)" ) );
	}

	private static function id( $q ): int {
		return (int) $q->get_url_params()['id'];
	}

	private static function body( $q ): array {
		return (array) $q->get_json_params();
	}

	/** Données jointes à la page : l'application s'affiche sans attendre un second appel. */
	public static function first(): ?array {
		try {
			return self::all( null );
		} catch ( Throwable $e ) {
			return null; // l'application les demandera elle-même et affichera l'erreur
		}
	}

	private static function all( $q ): array {
		return PX_Store::all() + array( 'now' => PX_Store::now(), 'read_at' => get_option( PX_Store::opt( 'read_at' ) ) ?: null, 'dns' => PX_Dns::last(), 'sante' => PX_Tests::health(), 'late' => array_column( PX_Alerts::late(), 'id' ), 'follow' => array_column( PX_Alerts::follow(), 'id' ),
			'read_url' => add_query_arg( 'aurea_prospection_lire', PX_Store::read_key(), home_url( '/' ) ), 'hit_url' => rest_url( self::NS . '/vue' ), 'revenus' => class_exists( 'RV_Admin' ) ? home_url( '/revenus' ) : '', 'stages' => PX_Store::STAGES, 'classes' => PX_Store::CLASSES, 'reasons' => PX_Store::REASONS, 'places_l' => PX_Tests::PLACES,
			'mxs' => array_map( function ( $x ) { return $x[0]; }, PX_Dns::PROVIDERS ) + array( 'autre' => 'Autre hébergeur', 'aucune' => 'Aucune réception' ) );
	}

	private static function texts( $q ): array {
		return PX_Store::ints( PX_Store::rows( 'SELECT id,code,name,subject,body,mockup,online,follow_text,to_check FROM ' . PX_Store::t( 'prospects' ) . " WHERE body<>''" ) );
	}

	private static function sheet( $q ): array {
		return PX_Store::sheet( self::id( $q ) );
	}

	private static function save_prospect( $q ): array {
		PX_Store::save_prospect( self::id( $q ), self::body( $q ) );
		return array( 'ok' => true );
	}

	private static function act( $q ): array {
		$b = self::body( $q );
		PX_Store::act( self::id( $q ), (string) ( $b['quoi'] ?? '' ), $b );
		return array( 'ok' => true );
	}

	private static function bulk( $q ): array {
		$b   = self::body( $q );
		$ids = array_slice( array_map( 'intval', (array) ( $b['ids'] ?? array() ) ), 0, 500 );
		PX_Store::tx( function () use ( $ids, $b ) {
			foreach ( $ids as $id ) {
				PX_Store::act( $id, (string) ( $b['quoi'] ?? '' ), $b );
			}
		} );
		return array( 'count' => count( $ids ) );
	}

	private static function create( $q ): array {
		return array( 'id' => PX_Store::create( self::body( $q ) ) );
	}

	private static function forget( $q ): array {
		PX_Store::forget( self::id( $q ) );
		return array( 'ok' => true );
	}

	private static function move( $q ): array {
		return array( 'count' => PX_Store::move( (array) ( self::body( $q )['dates'] ?? array() ) ) );
	}

	private static function add_reply( $q ): array {
		return array( 'id' => PX_Store::add_reply( self::id( $q ), self::body( $q ) ) );
	}

	private static function classify( $q ): array {
		PX_Store::classify( self::id( $q ), (string) ( self::body( $q )['class'] ?? '' ) );
		return array( 'ok' => true );
	}

	private static function read( $q ): array {
		return PX_Sync::run( 25 );
	}

	private static function dns( $q ): array {
		$r = array( 'items' => PX_Dns::check(), 'providers' => PX_Dns::providers( 40 ) );
		PX_Tests::snapshot();
		return $r;
	}

	private static function add_test( $q ): array {
		$b = self::body( $q );
		return array( 'id' => PX_Tests::create( (string) ( $b['subject'] ?? '' ), (int) ( $b['prospect_id'] ?? 0 ) ) );
	}

	private static function delete_test( $q ): array {
		PX_Tests::delete( self::id( $q ) );
		return array( 'ok' => true );
	}

	private static function place( $q ): array {
		PX_Tests::place( self::id( $q ), (string) ( self::body( $q )['place'] ?? '' ) );
		return array( 'ok' => true );
	}

	private static function save_box( $q ): array {
		$b = PX_Store::save_box( self::body( $q ), (string) ( $q->get_url_params()['box'] ?? '' ) );
		return '' === $b['host'] ? array( 'ok' => true, 'said' => 'Boîte témoin ajoutée' ) : self::test_box( $b );
	}

	private static function try_box( $q ): array {
		return self::test_box( PX_Store::box( (string) $q->get_url_params()['box'] ) );
	}

	/** Essai de connexion : dit exactement ce qui bloque. */
	private static function test_box( array $b ): array {
		if ( '' === $b['host'] ) {
			throw new PX_Error( 'Cette boîte se lit à la main.' );
		}
		try {
			$im         = new PX_Imap( $b );
			$f          = $im->folders();
			$b['error'] = '';
			$b['ok_at'] = PX_Store::now();
			$miss       = array_diff( 'travail' === $b['kind'] ? array( 'sent', 'spam' ) : array( 'spam' ), array_keys( $f ) );
			$said       = 'Connexion réussie' . ( $miss ? ', dossier introuvable : ' . implode( ', ', array_map( function ( $k ) { return 'sent' === $k ? 'envoyés' : 'indésirables'; }, $miss ) ) : '' );
		} catch ( PX_Error $e ) {
			$b['error'] = $e->getMessage();
			$said       = $b['error'];
		}
		PX_Store::put_box( $b );
		return array( 'ok' => '' === $b['error'], 'said' => $said );
	}

	private static function delete_box( $q ): array {
		PX_Store::delete_box( (string) $q->get_url_params()['box'] );
		return array( 'ok' => true );
	}

	private static function save_settings( $q ): array {
		PX_Store::save_settings( self::body( $q ) );
		return array( 'ok' => true );
	}

	private static function new_key( $q ): array {
		delete_option( PX_Store::opt( 'read_key' ) );
		return array( 'key' => PX_Store::read_key() );
	}

	private static function upload( $q ): array {
		$f = $q->get_file_params()['file'] ?? null;
		if ( ! $f || $f['error'] || ! is_uploaded_file( $f['tmp_name'] ) ) {
			throw new PX_Error( 'Aucun fichier reçu.' );
		}
		if ( $f['size'] > 20 * 1024 * 1024 ) {
			throw new PX_Error( 'Fichier trop volumineux (20 Mo maximum).' );
		}
		$d = json_decode( (string) file_get_contents( $f['tmp_name'] ), true ); // lu puis supprimé par PHP : le fichier n'est jamais enregistré sur le site
		if ( ! is_array( $d ) ) {
			throw new PX_Error( 'Ce fichier est illisible.' );
		}
		return $d;
	}

	private static function import( $q ): array {
		return PX_Store::import( self::upload( $q ), '1' === $q->get_param( 'apply' ) );
	}

	private static function restore( $q ): array {
		PX_Store::restore( self::upload( $q ) );
		return array( 'ok' => true );
	}

	/**
	 * Visite d'une maquette, envoyée par la maquette elle-même après cinq secondes et un geste.
	 * Ni cookie, ni adresse IP, ni identifiant : seulement la maquette, l'heure, la durée, la part lue et le type d'écran.
	 */
	public static function seen( $q ) {
		nocache_headers();
		$none = new WP_REST_Response( null, 204 );
		$d    = json_decode( substr( (string) $q->get_body(), 0, 400 ), true );
		$slug = is_array( $d ) ? (string) ( $d['m'] ?? '' ) : '';
		if ( ! preg_match( '/^[a-z0-9-]{3,120}$/', $slug ) || preg_match( '/bot|crawl|spider|preview|headless|scan|curl|python|monitor/i', (string) $q->get_header( 'user_agent' ) ) ) {
			return $none;
		}
		try {
			$p = PX_Store::rows( 'SELECT id FROM ' . PX_Store::t( 'prospects' ) . ' WHERE slug=%s AND sent_at IS NOT NULL', array( $slug ) );
			if ( ! $p ) {
				return $none;
			}
			$day = substr( PX_Store::now(), 0, 10 );
			$n   = PX_Store::rows( 'SELECT COUNT(*) n FROM ' . PX_Store::t( 'visits' ) . ' WHERE prospect_id=%d AND at >= %s', array( (int) $p[0]['id'], $day ) )[0]['n'];
			if ( $n < 40 ) {
				PX_Store::insert( 'visits', array( 'prospect_id' => (int) $p[0]['id'], 'at' => PX_Store::now(), 'device' => 'm' === ( $d['e'] ?? '' ) ? 'm' : 'o', 'secs' => max( 0, min( 3600, (int) ( $d['s'] ?? 0 ) ) ), 'depth' => max( 0, min( 100, (int) ( $d['p'] ?? 0 ) ) ) ) );
			}
		} catch ( Throwable $e ) {
			return $none;
		}
		return $none;
	}

	public static function csv(): string {
		$a = PX_Store::all();
		$v = array_count_values( array_column( $a['visits'], 'prospect_id' ) );
		$m = array();
		foreach ( array_reverse( $a['messages'] ) as $x ) {
			if ( 'reponse' === $x['kind'] ) {
				$m[ $x['prospect_id'] ] = $x;
			}
		}
		$t = function ( $s ) { // un texte commençant par = + - @ serait exécuté comme une formule par le tableur
			$s = (string) $s;
			return '"' . str_replace( '"', '""', preg_match( '/^[=+\-@\t]/', $s ) ? "'$s" : $s ) . '"';
		};
		$out = "\xEF\xBB\xBFN°;Entreprise;Contact;Téléphone;Secteur;Lot;Ville;Mail;Objet;Envoi prévu;Envoyé le;Non délivré;Raison;Réponse le;Sens;Étape;Montant;Rendez-vous;Relance;Refus;Visites;Maquette\r\n";
		foreach ( $a['prospects'] as $p ) {
			$r    = $m[ $p['id'] ] ?? null;
			$out .= implode( ';', array_map( $t, array( $p['code'], $p['name'], $p['contact'], $p['phone'], $p['sector'], $p['lot'], $p['city'], $p['email'], $p['subject'], $p['planned_at'], $p['sent_at'], 'hard' === $p['bounce'] ? 'oui' : '', PX_Store::REASONS[ $p['bounce_why'] ] ?? '', $r['at'] ?? '', PX_Store::CLASSES[ $r['class'] ?? '' ] ?? '',
				PX_Store::STAGES[ $p['stage'] ] ?? '', $p['amount_cents'] ? str_replace( '.', ',', (string) ( $p['amount_cents'] / 100 ) ) : '', $p['rdv_at'], $p['follow_at'], $p['refused_at'], $v[ $p['id'] ] ?? 0, $p['mockup'] ) ) ) . "\r\n";
		}
		return $out;
	}

	private static function export( $q ) {
		$csv = 'csv' === $q->get_url_params()['type'];
		$out = $csv ? self::csv() : wp_json_encode( PX_Store::dump(), JSON_UNESCAPED_UNICODE );
		while ( ob_get_level() && @ob_end_clean() ); // phpcs:ignore
		header( 'Content-Type: ' . ( $csv ? 'text/csv' : 'application/json' ) . '; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="aurea-prospection-' . current_time( 'Y-m-d' ) . ( $csv ? '.csv' : '.json' ) . '"' );
		header( 'X-Content-Type-Options: nosniff' );
		echo $out; // phpcs:ignore
		exit;
	}
}
