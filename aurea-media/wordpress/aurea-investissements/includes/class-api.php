<?php
/** API privée : réservée à l'administrateur connecté (nonce WordPress vérifié par l'API REST). */
defined( 'ABSPATH' ) || exit;

class IV_Api {

	const NS = 'aurea-investissements/v1';
	/** Actions que le bouton « Annuler » sait défaire. */
	const UNDO = array( 'add', 'skip', 'repays_bulk', 'save', 'delete' );

	public static function init(): void {
		add_action( 'rest_api_init', function () {
			foreach ( array(
				array( 'GET', '/all', 'all' ),
				array( 'POST', '/refresh', 'refresh' ),
				array( 'GET', '/search', 'search' ),
				array( 'POST', '/add', 'add' ),
				array( 'POST', '/skip', 'skip' ),
				array( 'POST', '/repays/bulk', 'repays_bulk' ),
				array( 'POST', '/(?P<what>accounts|assets|ops|loans|repays|plans)', 'save' ),
				array( 'PUT', '/(?P<what>accounts|assets|ops|loans|repays|plans)/(?P<id>\d+)', 'save' ),
				array( 'DELETE', '/(?P<what>accounts|assets|ops|loans|repays|plans)/(?P<id>\d+)', 'delete' ),
				array( 'PUT', '/settings', 'save_settings' ),
				array( 'PUT', '/key', 'save_key' ),
				array( 'POST', '/sheet-script', 'sheet_script' ),
				array( 'POST', '/import', 'import' ),
				array( 'POST', '/restore', 'restore' ),
				array( 'GET', '/export/(?P<type>csv|json)', 'export' ),
			) as $r ) {
				register_rest_route( self::NS, $r[1], array( 'methods' => $r[0], 'permission_callback' => function () { return current_user_can( IV_CAP ); },
					'callback' => function ( WP_REST_Request $q ) use ( $r ) {
						nocache_headers();
						try {
							$do = function () use ( $r, $q ) { return self::{ $r[2] }( $q ); };
							return in_array( $r[2], self::UNDO, true ) ? IV_Undo::around( self::undo_tables( $q ), $do ) : rest_ensure_response( $do() );
						} catch ( IV_Error $e ) {
							return new WP_Error( 'iv', $e->getMessage(), array( 'status' => 400 ) );
						}
					} ) );
			}
		} );
	}

	private static function body( $q ): array {
		return (array) $q->get_json_params();
	}

	private static function undo_tables( $q ): array {
		$u = $q->get_url_params();
		$l = array_fill_keys( array_map( array( 'IV_Store', 't' ), array( 'accounts', 'assets', 'ops', 'loans', 'repays', 'plans' ) ), array() );
		if ( 'assets' === ( $u['what'] ?? '' ) && ! empty( $u['id'] ) ) { // supprimer un support ou corriger son cours touche aussi son historique
			$l[ IV_Store::t( 'prices' ) ] = array( 'key' => array( 'asset_id', 'date' ), 'where' => 'asset_id=' . (int) $u['id'] );
		}
		return $l;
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
		$d = IV_Store::all();
		return $d + array(
			'refs' => (object) IV_Reference::all( $d['assets'], (array) $d['settings']['refs'] ), 'countries' => IV_Reference::COUNTRIES, 'sectors' => IV_Reference::SECTORS, 'refs_date' => IV_Reference::DATE,
			'classes' => IV_Store::CLASSES, 'account_types' => IV_Store::ACCOUNTS, 'lenders' => IV_Store::LENDERS, 'every' => (object) IV_Store::EVERY, 'index_list' => array_map( function ( $i ) { return $i[0]; }, IV_Store::INDEXES ),
			'quotes' => IV_Quotes::status(), 'revenus' => (object) self::revenus(), 'can_undo' => (bool) get_option( IV_Store::opt( 'avant_import' ) ), 'today' => current_time( 'Y-m-d' ),
		);
	}

	/** Revenu net par mois, si Aurea Revenus est installé (lecture seule) : sert au taux d'épargne. */
	private static function revenus(): array {
		if ( ! class_exists( 'RV_Store' ) || defined( 'IV_TEST_PREFIX' ) ) {
			return array();
		}
		try {
			return array_map( 'intval', array_column( RV_Store::rows( 'SELECT month, SUM(net_cents) n FROM ' . RV_Store::t( 'entries' ) . ' GROUP BY month ORDER BY month' ), 'n', 'month' ) );
		} catch ( Throwable $e ) {
			return array();
		}
	}

	private static function refresh( $q ): array {
		$b = self::body( $q );
		IV_Quotes::refresh( ! empty( $b['force'] ), array_map( 'intval', (array) ( $b['only'] ?? array() ) ) );
		return array( 'ok' => true );
	}

	private static function search( $q ): array {
		$s = (string) $q->get_param( 'q' );
		return array( 'results' => 'av' === $q->get_param( 'kind' ) ? IV_Quotes::search_av( $s ) : IV_Quotes::search( $s, (string) $q->get_param( 'kind' ) ) );
	}

	/** Opération, avec création du support au besoin. */
	private static function add( $q ): array {
		$b = self::body( $q );
		return IV_Store::tx( function () use ( $b ) {
			$op             = (array) ( $b['op'] ?? array() );
			$op['asset_id'] = (int) ( $b['asset_id'] ?? 0 ) ?: IV_Store::save_asset( (array) ( $b['asset'] ?? array() ) );
			$id             = IV_Store::save_op( $op );
			if ( isset( $b['value_cents'] ) && '' !== $b['value_cents'] ) { // placement existant : versé au total, puis valeur actuelle
				$o = IV_Store::row( 'ops', $id, 'Opération' );
				IV_Store::save_op( array( 'asset_id' => $op['asset_id'], 'account' => (int) $o['account_id'], 'type' => 'valeur', 'date' => current_time( 'Y-m-d' ), 'amount_cents' => $b['value_cents'] ) );
			}
			if ( ! empty( $b['plan'] ) ) { // versement programmé dans la foulée, sur le même compte
				IV_Store::save_plan( array( 'asset_id' => $op['asset_id'], 'account' => (int) IV_Store::row( 'ops', $id, 'Opération' )['account_id'] ) + (array) $b['plan'] );
			}
			return array( 'id' => $id, 'asset_id' => $op['asset_id'] );
		} );
	}

	private static function save( $q ): array {
		$u  = $q->get_url_params();
		$fn = 'save_' . rtrim( $u['what'], 's' );
		return array( 'id' => IV_Store::$fn( self::body( $q ), (int) ( $u['id'] ?? 0 ) ) );
	}

	private static function delete( $q ): array {
		$u = $q->get_url_params();
		if ( 'repays' === $u['what'] ) {
			IV_Store::run( 'DELETE FROM ' . IV_Store::t( 'repays' ) . ' WHERE id=%d', array( (int) $u['id'] ) );
		} else {
			$fn = 'delete_' . rtrim( $u['what'], 's' );
			IV_Store::$fn( (int) $u['id'] );
		}
		return array( 'ok' => true );
	}

	private static function skip( $q ): array {
		$b = self::body( $q );
		IV_Store::skip( 'loans' === ( $b['table'] ?? '' ) ? 'loans' : 'plans', (int) ( $b['id'] ?? 0 ), (string) ( $b['when'] ?? '' ) );
		return array( 'ok' => true );
	}

	private static function repays_bulk( $q ): array {
		$l = array_slice( (array) ( self::body( $q )['repays'] ?? array() ), 0, 480 );
		IV_Store::tx( function () use ( $l ) {
			foreach ( $l as $r ) {
				IV_Store::save_repay( (array) $r );
			}
		} );
		return array( 'count' => count( $l ) );
	}

	private static function save_settings( $q ): array {
		$b = self::body( $q );
		IV_Store::save_settings( $b );
		if ( empty( $b['sheet_url'] ) ) {
			return array( 'ok' => true );
		}
		try { // essai immédiat : l'utilisateur sait tout de suite si le lien fonctionne
			$rows = IV_Quotes::sheet_rows();
			IV_Store::run( 'UPDATE ' . IV_Store::t( 'assets' ) . " SET checked_at=NULL WHERE provider='gsheet'" );
			return array( 'ok' => true, 'sheet' => count( array_filter( $rows, function ( $r ) { return null !== $r[0]; } ) ) );
		} catch ( IV_Error $e ) {
			return array( 'ok' => true, 'sheet_error' => $e->getMessage() );
		}
	}

	private static function sheet_script( $q ): array {
		return array( 'script' => IV_Sheet::script( ! empty( self::body( $q )['renew'] ) ) );
	}

	private static function save_key( $q ): array {
		$b = self::body( $q );
		if ( ! in_array( $b['name'] ?? '', array( 'alphavantage', 'coingecko' ), true ) ) {
			throw new IV_Error( 'Source inconnue.' );
		}
		IV_Store::save_key( $b['name'], (string) ( $b['value'] ?? '' ) );
		return array( 'ok' => true );
	}

	private static function upload( $q ): string {
		$f = $q->get_file_params()['file'] ?? null;
		if ( ! $f || $f['error'] || ! is_uploaded_file( $f['tmp_name'] ) ) {
			throw new IV_Error( 'Aucun fichier reçu.' );
		}
		if ( $f['size'] > 20 * 1024 * 1024 ) {
			throw new IV_Error( 'Fichier trop volumineux (20 Mo maximum).' );
		}
		return (string) file_get_contents( $f['tmp_name'] ); // lu puis supprimé par PHP : le fichier n'est jamais enregistré sur le site
	}

	private static function restore( $q ): array {
		if ( '1' === $q->get_param( 'undo' ) ) {
			$d = get_option( IV_Store::opt( 'avant_import' ) );
			if ( ! $d ) {
				throw new IV_Error( 'Rien à annuler.' );
			}
			IV_Store::restore( $d );
			delete_option( IV_Store::opt( 'avant_import' ) );
			return array( 'ok' => true );
		}
		$d = json_decode( self::upload( $q ), true );
		$b = IV_Store::dump();
		IV_Store::restore( $d );
		update_option( IV_Store::opt( 'avant_import' ), $b, false );
		return array( 'ok' => true );
	}

	// ------------------------------------------------------------ CSV
	const TYPES = array( 'initial' => 'Position existante', 'achat' => 'Achat', 'vente' => 'Vente', 'split' => "Division d'actions", 'versement' => 'Versement', 'retrait' => 'Retrait', 'dividende' => 'Dividende ou intérêt', 'frais' => 'Frais', 'valeur' => 'Valeur constatée' );
	const COLS  = array( 'date' => 'Date', 'type' => 'Type', 'account' => 'Compte', 'account_type' => 'Type de compte', 'name' => 'Support', 'class' => 'Catégorie', 'provider' => 'Source du cours', 'symbol' => 'Code', 'asset_currency' => 'Devise du cours', 'qty' => 'Quantité', 'price' => 'Prix unitaire', 'currency' => 'Devise du prix', 'amount' => 'Montant en euros', 'fees' => 'Frais', 'note' => 'Note' );

	public static function csv(): string {
		$a   = IV_Store::all();
		$as  = array_column( $a['assets'], null, 'id' );
		$ac  = array_column( $a['accounts'], null, 'id' );
		$ln  = array_column( $a['loans'], 'name', 'id' );
		$n   = function ( $v, $dec = 2 ) { $s = number_format( (float) $v, $dec, ',', '' ); return $dec > 2 ? rtrim( rtrim( $s, '0' ), ',' ) : $s; };
		$t   = function ( $v ) { // un texte commençant par = + - @ serait exécuté comme une formule par le tableur
			return '"' . str_replace( '"', '""', preg_match( '/^[=+\-@\t]/', (string) $v ) ? "'$v" : (string) $v ) . '"';
		};
		$out = "\xEF\xBB\xBF" . implode( ';', self::COLS ) . "\r\n";
		foreach ( $a['ops'] as $o ) {
			$s    = $as[ $o['asset_id'] ];
			$c    = $ac[ $o['account_id'] ];
			$out .= implode( ';', array( $o['date'], $t( self::TYPES[ $o['type'] ] ), $t( $c['name'] ), $t( IV_Store::ACCOUNTS[ $c['type'] ] ), $t( $s['name'] ), $t( IV_Store::CLASSES[ $s['class'] ] ), $s['provider'], $t( $s['symbol'] ), $s['currency'],
				$o['qty'] ? $n( $o['qty'], 12 ) : '', $o['price'] ? $n( $o['price'], 12 ) : '', $o['price'] ? $o['currency'] : '', $n( $o['amount_cents'] / 100 ), $n( $o['fees_cents'] / 100 ), $t( $o['note'] ) ) ) . "\r\n";
		}
		foreach ( $a['repays'] as $r ) {
			$out .= implode( ';', array( $r['date'], 'Remboursement', $t( $ln[ $r['loan_id'] ] ?? '' ), 'Emprunt', '', '', '', '', '', '', '', '', $n( $r['amount_cents'] / 100 ), $n( ( $r['interest_cents'] + $r['insurance_cents'] ) / 100 ), $t( $r['note'] ) ) ) . "\r\n";
		}
		return $out;
	}

	private static function key( string $s ): string {
		return trim( preg_replace( '/[^a-z0-9]+/', ' ', strtolower( remove_accents( $s ) ) ) );
	}

	/** Lecture d'un tableau d'opérations. Rien n'est écrit : les lignes sont rendues avec leurs erreurs éventuelles. */
	public static function parse_csv( string $raw ): array {
		$raw = preg_replace( '/^\xEF\xBB\xBF/', '', $raw );
		if ( ! mb_check_encoding( $raw, 'UTF-8' ) ) {
			$raw = mb_convert_encoding( $raw, 'UTF-8', 'Windows-1252' );
		}
		$f = fopen( 'php://temp', 'r+' );
		fwrite( $f, $raw );
		rewind( $f );
		$line = (string) strtok( $raw, "\n" );
		$n    = array( ';' => substr_count( $line, ';' ), ',' => substr_count( $line, ',' ), "\t" => substr_count( $line, "\t" ) );
		arsort( $n );
		$sep  = key( $n );
		$head = array_map( array( __CLASS__, 'key' ), array_map( 'strval', (array) fgetcsv( $f, 0, $sep, '"', '\\' ) ) );
		$pos  = array();
		foreach ( self::COLS as $k => $label ) {
			$i = array_search( self::key( $label ), $head, true );
			if ( false !== $i ) {
				$pos[ $k ] = $i;
			}
		}
		foreach ( array( 'date', 'type', 'name' ) as $k ) {
			if ( ! isset( $pos[ $k ] ) ) {
				throw new IV_Error( 'La colonne « ' . self::COLS[ $k ] . ' » manque. Partez du modèle proposé.' );
			}
		}
		$types   = array_flip( array_map( array( __CLASS__, 'key' ), self::TYPES ) ) + array( 'dividende' => 'dividende', 'interet' => 'dividende', 'position initiale' => 'initial', 'split' => 'split', 'valeur' => 'valeur' );
		$classes = array_flip( array_map( array( __CLASS__, 'key' ), IV_Store::CLASSES ) ) + array( 'action' => 'action', 'fonds' => 'fonds', 'crypto' => 'crypto' );
		$accs    = array_flip( array_map( array( __CLASS__, 'key' ), IV_Store::ACCOUNTS ) ) + array( 'cto' => 'cto', 'av' => 'av', 'crypto' => 'crypto', 'wallet' => 'crypto' );
		$out     = array();
		$i       = 1;
		while ( false !== ( $r = fgetcsv( $f, 0, $sep, '"', '\\' ) ) ) {
			$i++;
			if ( count( $out ) >= 5000 ) {
				throw new IV_Error( 'Trop de lignes : 5 000 au maximum par fichier.' );
			}
			$v = function ( $k ) use ( $r, $pos ) { return trim( preg_replace( "/^'(?=[=+\-@])/", '', (string) ( $r[ $pos[ $k ] ?? -1 ] ?? '' ) ) ); };
			if ( '' === $v( 'date' ) && '' === $v( 'name' ) || 'remboursement' === self::key( $v( 'type' ) ) ) {
				continue;
			}
			$x = array( 'line' => $i, 'type' => $types[ self::key( $v( 'type' ) ) ] ?? '', 'date' => preg_match( '#^(\d\d?)/(\d\d?)/(\d{4})$#', $v( 'date' ), $m ) ? sprintf( '%04d-%02d-%02d', $m[3], $m[2], $m[1] ) : $v( 'date' ), 'account' => $v( 'account' ),
				'account_type' => $accs[ self::key( $v( 'account_type' ) ?: $v( 'account' ) ) ] ?? 'autre', 'name' => $v( 'name' ), 'class' => $classes[ self::key( $v( 'class' ) ) ] ?? '', 'provider' => $v( 'provider' ) ?: 'manuel', 'symbol' => $v( 'symbol' ),
				'asset_currency' => $v( 'asset_currency' ) ?: ( $v( 'currency' ) ?: 'EUR' ), 'currency' => $v( 'currency' ) ?: 'EUR', 'qty' => IV_Quotes::number( $v( 'qty' ) ), 'price' => IV_Quotes::number( $v( 'price' ) ), 'amount' => IV_Quotes::number( $v( 'amount' ) ), 'fees' => IV_Quotes::number( $v( 'fees' ) ), 'note' => $v( 'note' ) );
			if ( ! $x['price'] && $x['qty'] && $x['amount'] ) {
				$x['price']    = IV_Quotes::number( (float) $x['amount'] / (float) $x['qty'] );
				$x['currency'] = 'EUR';
			}
			$out[] = $x;
		}
		return $out;
	}

	/** Tout ou rien : une ligne refusée annule l'ensemble. Les lignes déjà présentes sont ignorées. */
	public static function import_rows( array $rows, bool $apply ): array {
		$done = 0;
		$dup  = 0;
		$err  = array();
		try {
			IV_Store::tx( function () use ( $rows, $apply, &$done, &$dup, &$err ) {
				usort( $rows, function ( $a, $b ) { return array( $a['date'], IV_Store::TYPES[ $a['type'] ] ?? 9, $a['line'] ) <=> array( $b['date'], IV_Store::TYPES[ $b['type'] ] ?? 9, $b['line'] ); } );
				$assets = array();
				$accs   = array();
				foreach ( IV_Store::rows( 'SELECT id, name FROM ' . IV_Store::t( 'assets' ) . ' WHERE watch=0' ) as $a ) {
					$assets[ self::key( $a['name'] ) ] = (int) $a['id'];
				}
				foreach ( IV_Store::rows( 'SELECT id, name FROM ' . IV_Store::t( 'accounts' ) ) as $a ) {
					$accs[ self::key( $a['name'] ) ] = (int) $a['id'];
				}
				$sig  = function ( $o ) { return implode( '|', array( $o['asset_id'], $o['account_id'], $o['date'], $o['type'], round( (float) $o['qty'], 8 ), 0.0 === (float) $o['qty'] || 'split' === $o['type'] ? (int) $o['amount_cents'] : round( (float) $o['price'], 6 ) ) ); };
				$have = array_count_values( array_map( $sig, IV_Store::rows( 'SELECT * FROM ' . IV_Store::t( 'ops' ) ) ) );
				foreach ( $rows as $x ) {
					try {
						if ( ! $x['type'] ) {
							throw new IV_Error( "Type d'opération non reconnu." );
						}
						$k = self::key( $x['name'] );
						if ( ! isset( $assets[ $k ] ) ) {
							$valued       = in_array( $x['type'], array( 'versement', 'retrait', 'valeur' ), true ) || ( 'initial' === $x['type'] && ! $x['qty'] );
							$assets[ $k ] = IV_Store::save_asset( array( 'name' => $x['name'], 'class' => $x['class'] ?: ( $valued ? 'epargne' : 'action' ), 'mode' => $valued ? 'valeur' : 'cote', 'provider' => $x['provider'], 'symbol' => $x['symbol'], 'currency' => $x['asset_currency'] ) );
						}
						$ak = self::key( $x['account'] ?: IV_Store::ACCOUNTS[ $x['account_type'] ] );
						if ( ! isset( $accs[ $ak ] ) ) {
							$accs[ $ak ] = IV_Store::save_account( array( 'type' => $x['account_type'], 'name' => $x['account'] ?: IV_Store::ACCOUNTS[ $x['account_type'] ] ) );
						}
						$amount = (int) round( 100 * (float) $x['amount'] );
						$s      = $sig( array( 'asset_id' => $assets[ $k ], 'account_id' => $accs[ $ak ], 'date' => $x['date'], 'type' => $x['type'], 'qty' => $x['qty'], 'price' => $x['price'], 'amount_cents' => $amount ) );
						if ( ! empty( $have[ $s ] ) ) {
							$have[ $s ]--;
							$dup++;
							continue;
						}
						IV_Store::save_op( array( 'asset_id' => $assets[ $k ], 'account' => $accs[ $ak ], 'type' => $x['type'], 'date' => $x['date'], 'qty' => (string) $x['qty'], 'price' => (string) $x['price'], 'currency' => $x['currency'], 'amount_cents' => $amount, 'total_cents' => $amount, 'fees_cents' => (int) round( 100 * (float) $x['fees'] ), 'note' => $x['note'] ) );
						$done++;
					} catch ( IV_Error $e ) {
						$err[] = array( 'line' => $x['line'], 'error' => $e->getMessage() );
						if ( count( $err ) >= 20 ) {
							break;
						}
					}
				}
				if ( $err || ! $apply ) {
					throw new IV_Error( 'essai' ); // aperçu : tout est annulé
				}
			} );
		} catch ( IV_Error $e ) {
			if ( 'essai' !== $e->getMessage() ) {
				throw $e;
			}
		}
		return array( 'count' => $done, 'duplicates' => $dup, 'errors' => $err, 'applied' => $apply && ! $err );
	}

	private static function import( $q ): array {
		$rows  = self::parse_csv( self::upload( $q ) );
		$apply = '1' === $q->get_param( 'apply' );
		$b     = $apply ? IV_Store::dump() : null;
		$r     = self::import_rows( $rows, $apply );
		if ( $r['applied'] ) {
			update_option( IV_Store::opt( 'avant_import' ), $b, false );
		}
		return $r;
	}

	private static function export( $q ) {
		$csv = 'csv' === $q->get_url_params()['type'];
		$out = $csv ? self::csv() : wp_json_encode( IV_Store::dump(), JSON_UNESCAPED_UNICODE );
		header( 'Content-Type: ' . ( $csv ? 'text/csv' : 'application/json' ) . '; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="aurea-investissements-' . current_time( 'Y-m-d' ) . ( $csv ? '.csv' : '.json' ) . '"' );
		header( 'X-Content-Type-Options: nosniff' );
		echo $out; // phpcs:ignore
		exit;
	}
}
