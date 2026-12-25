<?php
/** Données : comptes, supports, opérations, emprunts, remboursements, cours. Montants en centimes d'euro, quantités et cours en décimales exactes. */
defined( 'ABSPATH' ) || exit;

class IV_Error extends Exception {}

class IV_Store {

	const SCHEMA   = 2;
	const TABLES   = array( 'accounts', 'assets', 'ops', 'loans', 'repays', 'plans', 'prices', 'fx' );
	/** Rythmes d'un investissement programmé, en mois (0 : une seule fois). */
	const EVERY    = array( 0 => 'Une seule fois', 1 => 'Chaque mois', 2 => 'Tous les deux mois', 3 => 'Chaque trimestre', 6 => 'Chaque semestre', 12 => 'Chaque année' );
	const CLASSES  = array( 'action' => 'Actions', 'etf' => 'ETF', 'fonds' => 'Fonds et obligations', 'crypto' => 'Cryptos', 'epargne' => 'Épargne', 'immobilier' => 'Immobilier', 'autre' => 'Autre' );
	const ACCOUNTS = array( 'pea' => 'PEA', 'cto' => 'Compte titres', 'av' => 'Assurance vie', 'per' => 'PER', 'crypto' => 'Portefeuille crypto', 'livret' => 'Livret', 'immobilier' => 'Immobilier', 'autre' => 'Autre' );
	const LENDERS  = array( 'banque' => 'Banque', 'famille' => 'Famille ou proche', 'autre' => 'Autre' );
	/** Types d'opération : ordre de prise en compte le même jour. */
	const TYPES    = array( 'initial' => 0, 'achat' => 1, 'versement' => 1, 'split' => 2, 'vente' => 3, 'retrait' => 3, 'dividende' => 4, 'frais' => 4, 'valeur' => 5 );
	const QUOTED   = array( 'initial', 'achat', 'vente', 'split', 'dividende', 'frais' );
	const VALUED   = array( 'initial', 'versement', 'retrait', 'valeur', 'dividende', 'frais' );
	/** Repères de comparaison : fonds cotés aux États Unis, dividendes réinvestis, convertis en euros. */
	const INDEXES  = array(
		'URTH'    => array( 'Actions monde (MSCI World)', 'alphavantage', 'USD' ),
		'SPY'     => array( 'Grandes entreprises américaines (S&P 500)', 'alphavantage', 'USD' ),
		'QQQ'     => array( 'Technologie américaine (Nasdaq 100)', 'alphavantage', 'USD' ),
		'EWQ'     => array( 'Actions françaises (MSCI France)', 'alphavantage', 'USD' ),
		'VGK'     => array( 'Actions Europe', 'alphavantage', 'USD' ),
		'EEM'     => array( 'Pays émergents', 'alphavantage', 'USD' ),
		'GLD'     => array( 'Or', 'alphavantage', 'USD' ),
		'bitcoin' => array( 'Bitcoin', 'coingecko', 'EUR' ),
	);
	const DEFAULTS = array(
		'loan_count'  => 'total', // total : toute la mensualité compte comme argent mis de côté ; capital : seulement la part qui réduit la dette
		'goal_cents'  => 0,
		'sheet_url'   => '',
		'indexes'     => array( 'URTH', 'SPY', 'bitcoin' ),
		'livret_rate' => 2.0,
		'rates'       => array( 'bourse' => 6.0, 'crypto' => 6.0, 'immobilier' => 2.0, 'epargne' => 2.0 ),
		'monthly'     => array(), // versement mensuel par groupe, vide : moyenne constatée
		'spread'      => 2.0,
		'growth'      => 0.0,
		'inflation'   => 2.0,
		'withdraw'    => 4.0,
		'years'       => 30,
		'reinvest'    => 1,
		'refs'        => array(), // corrections des frais, pays, secteur et dividendes : support => champs
		'account_fees' => array(), // frais de gestion annuels d'un compte, en %
		'target'      => array(), // répartition visée : by (famille ou ligne), goals (clé => %)
		'alert_pct'   => 5.0, // variation d'une séance à signaler, en %
		'tax'         => array( 'pfu' => 31.4, 'pea' => 18.6, 'av' => 30.0, 'av8' => 24.7 ),
	);

	public static function t( string $name ): string {
		global $wpdb;
		return $wpdb->prefix . self::opt( $name );
	}

	public static function opt( string $name ): string {
		return ( defined( 'IV_TEST_PREFIX' ) ? IV_TEST_PREFIX : 'iv_' ) . $name;
	}

	/** Un échec d'installation ne doit jamais empêcher le site public de s'afficher. */
	public static function maybe_install(): void {
		if ( (int) get_option( self::opt( 'schema' ) ) >= self::SCHEMA ) {
			return;
		}
		try {
			self::install();
		} catch ( Throwable $e ) {
			error_log( 'Aurea Investissements, installation : ' . $e->getMessage() );
		}
	}

	public static function install(): void {
		global $wpdb;
		$c = 'ENGINE=InnoDB ' . $wpdb->get_charset_collate();
		foreach ( array(
			'accounts' => "id BIGINT AUTO_INCREMENT PRIMARY KEY, type VARCHAR(20) NOT NULL, name VARCHAR(100) NOT NULL, opened DATE NULL",
			'assets'   => "id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(190) NOT NULL, class VARCHAR(20) NOT NULL, mode VARCHAR(10) NOT NULL DEFAULT 'cote', provider VARCHAR(20) NOT NULL DEFAULT 'manuel',
				symbol VARCHAR(120) NOT NULL DEFAULT '', ticker VARCHAR(40) NOT NULL DEFAULT '', currency CHAR(3) NOT NULL DEFAULT 'EUR', watch TINYINT NOT NULL DEFAULT 0, rate DECIMAL(7,3) NULL,
				price DECIMAL(30,12) NULL, prev_price DECIMAL(30,12) NULL, price_date DATE NULL, checked_at DATETIME NULL, hist_at DATETIME NULL, error VARCHAR(200) NOT NULL DEFAULT '',
				plan_cents BIGINT NOT NULL DEFAULT 0, plan_since CHAR(7) NULL, plan_skips VARCHAR(250) NOT NULL DEFAULT ''",
			'ops'      => "id BIGINT AUTO_INCREMENT PRIMARY KEY, asset_id BIGINT NOT NULL, account_id BIGINT NOT NULL, date DATE NOT NULL, type VARCHAR(12) NOT NULL, qty DECIMAL(30,12) NOT NULL DEFAULT 0,
				price DECIMAL(30,12) NULL, currency CHAR(3) NOT NULL DEFAULT 'EUR', fx DECIMAL(18,8) NOT NULL DEFAULT 1, amount_cents BIGINT NOT NULL DEFAULT 0, fees_cents BIGINT NOT NULL DEFAULT 0,
				date_unknown TINYINT NOT NULL DEFAULT 0, note VARCHAR(250) NOT NULL DEFAULT '', plan_ref VARCHAR(40) NOT NULL DEFAULT '', KEY asset_id (asset_id), KEY date (date)",
			'loans'    => "id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150) NOT NULL, lender VARCHAR(20) NOT NULL DEFAULT 'banque', principal_cents BIGINT NOT NULL DEFAULT 0, balance_cents BIGINT NOT NULL,
				balance_date DATE NOT NULL, rate DECIMAL(7,3) NOT NULL DEFAULT 0, payment_cents BIGINT NOT NULL DEFAULT 0, insurance_cents BIGINT NOT NULL DEFAULT 0, day TINYINT NOT NULL DEFAULT 5,
				propose TINYINT NOT NULL DEFAULT 1, skips VARCHAR(250) NOT NULL DEFAULT '', first_date DATE NULL, grace SMALLINT NOT NULL DEFAULT 0",
			'repays'   => "id BIGINT AUTO_INCREMENT PRIMARY KEY, loan_id BIGINT NOT NULL, date DATE NOT NULL, amount_cents BIGINT NOT NULL, interest_cents BIGINT NOT NULL DEFAULT 0, insurance_cents BIGINT NOT NULL DEFAULT 0,
				extra TINYINT NOT NULL DEFAULT 0, note VARCHAR(250) NOT NULL DEFAULT '', plan_ref VARCHAR(40) NOT NULL DEFAULT '', KEY loan_id (loan_id), KEY date (date)",
			'plans'    => "id BIGINT AUTO_INCREMENT PRIMARY KEY, asset_id BIGINT NOT NULL DEFAULT 0, loan_id BIGINT NOT NULL DEFAULT 0, account_id BIGINT NOT NULL DEFAULT 0, amount_cents BIGINT NOT NULL,
				every TINYINT NOT NULL DEFAULT 0, start DATE NOT NULL, until DATE NULL, skips TEXT NOT NULL, note VARCHAR(250) NOT NULL DEFAULT '', KEY asset_id (asset_id), KEY loan_id (loan_id)",
			'prices'   => 'asset_id BIGINT NOT NULL, date DATE NOT NULL, close DECIMAL(30,12) NOT NULL, PRIMARY KEY (asset_id, date)',
			'fx'       => 'currency CHAR(3) NOT NULL, date DATE NOT NULL, rate DECIMAL(18,8) NOT NULL, PRIMARY KEY (currency, date)',
		) as $name => $cols ) {
			self::run( 'CREATE TABLE IF NOT EXISTS ' . self::t( $name ) . " ($cols) $c" );
		}
		// tables créées par une version antérieure
		foreach ( array( 'ops' => array( 'plan_ref' => "VARCHAR(40) NOT NULL DEFAULT ''" ), 'repays' => array( 'plan_ref' => "VARCHAR(40) NOT NULL DEFAULT ''" ), 'loans' => array( 'first_date' => 'DATE NULL', 'grace' => 'SMALLINT NOT NULL DEFAULT 0' ) ) as $name => $cols ) {
			$have = array_column( self::rows( 'SHOW COLUMNS FROM ' . self::t( $name ) ), 'Field' );
			foreach ( $cols as $col => $def ) {
				if ( ! in_array( $col, $have, true ) ) {
					self::run( 'ALTER TABLE ' . self::t( $name ) . " ADD COLUMN $col $def" );
				}
			}
		}
		self::tx( array( __CLASS__, 'move_plans' ) );
		self::sync_indexes();
		update_option( self::opt( 'schema' ), self::SCHEMA, false );
	}

	/** Version 1.0 : un montant mensuel était rangé dans le support. Il devient un investissement programmé, à partir du premier mois pas encore traité. */
	public static function move_plans(): void {
		foreach ( self::rows( 'SELECT * FROM ' . self::t( 'assets' ) . ' WHERE plan_cents>0' ) as $a ) {
			$ops  = self::rows( 'SELECT account_id, date, type FROM ' . self::t( 'ops' ) . ' WHERE asset_id=%d ORDER BY date, id', array( $a['id'] ) );
			$done = explode( ',', $a['plan_skips'] );
			foreach ( $ops as $o ) {
				if ( in_array( $o['type'], array( 'achat', 'versement' ), true ) ) {
					$done[] = substr( $o['date'], 0, 7 );
				}
			}
			$d = ( $a['plan_since'] ?: current_time( 'Y-m' ) ) . '-01';
			while ( in_array( substr( $d, 0, 7 ), $done, true ) ) {
				$d = gmdate( 'Y-m-d', strtotime( "$d +1 month" ) );
			}
			self::save( 'plans', array( 'asset_id' => $a['id'], 'account_id' => $ops ? end( $ops )['account_id'] : 0, 'amount_cents' => $a['plan_cents'], 'every' => 1, 'start' => $d, 'skips' => '' ) );
			self::save( 'assets', array( 'plan_cents' => 0, 'plan_since' => null, 'plan_skips' => '' ), (int) $a['id'] );
		}
	}

	public static function run( string $sql, array $p = array() ): int {
		global $wpdb;
		$r = $wpdb->query( $p ? $wpdb->prepare( $sql, $p ) : $sql ); // phpcs:ignore
		if ( false === $r ) {
			throw new IV_Error( 'Erreur de base de données : ' . $wpdb->last_error );
		}
		return (int) $r;
	}

	public static function rows( string $sql, array $p = array() ): array {
		global $wpdb;
		$r = $wpdb->get_results( $p ? $wpdb->prepare( $sql, $p ) : $sql, ARRAY_A ); // phpcs:ignore
		if ( $wpdb->last_error ) {
			throw new IV_Error( 'Erreur de base de données : ' . $wpdb->last_error );
		}
		return $r ?: array();
	}

	public static function row( string $table, int $id, string $what ): array {
		$r = self::rows( 'SELECT * FROM ' . self::t( $table ) . ' WHERE id=%d', array( $id ) );
		if ( ! $r ) {
			throw new IV_Error( "$what introuvable." );
		}
		return $r[0];
	}

	/** Enregistre une ligne (création sans identifiant). Les valeurs nulles sont conservées. */
	public static function save( string $table, array $v, int $id = 0 ): int {
		global $wpdb;
		$r = $id ? $wpdb->update( self::t( $table ), $v, array( 'id' => $id ) ) : $wpdb->insert( self::t( $table ), $v );
		if ( false === $r ) {
			throw new IV_Error( 'Erreur de base de données : ' . $wpdb->last_error );
		}
		return $id ?: (int) $wpdb->insert_id;
	}

	private static $in_tx = false;

	/** Écrit tout ou rien. Un appel imbriqué rejoint la transaction en cours. */
	public static function tx( callable $fn ) {
		if ( self::$in_tx ) {
			return $fn();
		}
		self::run( 'START TRANSACTION' );
		self::$in_tx = true;
		try {
			$r = $fn();
			self::run( 'COMMIT' );
			return $r;
		} catch ( Throwable $e ) {
			self::run( 'ROLLBACK' );
			throw $e;
		} finally {
			self::$in_tx = false;
		}
	}

	// ------------------------------------------------------------ lecture
	private static function typed( array $rows, array $int, array $num = array() ): array {
		foreach ( $rows as &$r ) {
			foreach ( $int as $k ) {
				$r[ $k ] = null === $r[ $k ] ? null : (int) $r[ $k ];
			}
			foreach ( $num as $k ) {
				$r[ $k ] = null === $r[ $k ] ? null : (float) $r[ $k ];
			}
		}
		return $rows;
	}

	public static function all(): array {
		$out = array(
			'accounts' => self::typed( self::rows( 'SELECT * FROM ' . self::t( 'accounts' ) . ' ORDER BY name' ), array( 'id' ) ),
			'assets'   => self::typed( self::rows( 'SELECT * FROM ' . self::t( 'assets' ) . ' ORDER BY name' ), array( 'id', 'watch', 'plan_cents' ), array( 'rate', 'price', 'prev_price' ) ),
			'ops'      => self::typed( self::rows( 'SELECT * FROM ' . self::t( 'ops' ) . ' ORDER BY date, id' ), array( 'id', 'asset_id', 'account_id', 'amount_cents', 'fees_cents', 'date_unknown' ), array( 'qty', 'price', 'fx' ) ),
			'loans'    => self::typed( self::rows( 'SELECT * FROM ' . self::t( 'loans' ) . ' ORDER BY id' ), array( 'id', 'principal_cents', 'balance_cents', 'payment_cents', 'insurance_cents', 'day', 'propose', 'grace' ), array( 'rate' ) ),
			'repays'   => self::typed( self::rows( 'SELECT * FROM ' . self::t( 'repays' ) . ' ORDER BY date, id' ), array( 'id', 'loan_id', 'amount_cents', 'interest_cents', 'insurance_cents', 'extra' ) ),
			'plans'    => self::typed( self::rows( 'SELECT * FROM ' . self::t( 'plans' ) . ' ORDER BY start, id' ), array( 'id', 'asset_id', 'loan_id', 'account_id', 'amount_cents', 'every' ) ),
			'prices'   => (object) self::thin( self::rows( 'SELECT asset_id k, date, close v FROM ' . self::t( 'prices' ) . ' ORDER BY asset_id, date' ) ),
			'fx'       => (object) self::thin( self::rows( 'SELECT currency k, date, rate v FROM ' . self::t( 'fx' ) . ' ORDER BY currency, date' ) ),
			'settings' => self::settings(),
		);
		return $out;
	}

	/** Au delà de 400 jours, un point par mois suffit aux graphiques (le dernier du mois). */
	private static function thin( array $rows ): array {
		$limit = gmdate( 'Y-m-d', time() - 400 * DAY_IN_SECONDS );
		$out   = array();
		foreach ( $rows as $r ) {
			$k = $r['k'];
			$n = isset( $out[ $k ] ) ? count( $out[ $k ] ) - 1 : -1;
			if ( $n >= 0 && $r['date'] < $limit && substr( $out[ $k ][ $n ][0], 0, 7 ) === substr( $r['date'], 0, 7 ) ) {
				$out[ $k ][ $n ] = array( $r['date'], (float) $r['v'] );
			} else {
				$out[ $k ][] = array( $r['date'], (float) $r['v'] );
			}
		}
		return $out;
	}

	public static function settings(): array {
		$s = (array) get_option( self::opt( 'settings' ), array() );
		foreach ( array( 'rates', 'tax' ) as $k ) {
			$s[ $k ] = array_merge( self::DEFAULTS[ $k ], (array) ( $s[ $k ] ?? array() ) );
		}
		$s            = array_merge( self::DEFAULTS, $s );
		foreach ( array( 'monthly', 'refs', 'account_fees', 'target' ) as $k ) {
			$s[ $k ] = (object) $s[ $k ];
		}
		return $s;
	}

	// ------------------------------------------------------------ contrôle des saisies
	public static function text( $v, string $label, int $max, bool $required = true ): string {
		$v = trim( preg_replace( '/\s+/u', ' ', wp_strip_all_tags( is_scalar( $v ) ? (string) $v : '' ) ) );
		if ( $required && '' === $v ) {
			throw new IV_Error( "$label : à renseigner." );
		}
		return mb_substr( $v, 0, $max );
	}

	public static function cents( $v, string $label, bool $positive = false ): int {
		if ( null === $v || '' === $v ) {
			$v = 0;
		}
		if ( ! is_numeric( $v ) || $v < 0 || $v > 1e13 || ( $positive && $v < 1 ) ) {
			throw new IV_Error( "$label : montant incorrect." );
		}
		return (int) round( (float) $v );
	}

	/** Nombre décimal positif, rendu en texte pour ne perdre aucune décimale (cryptos). */
	public static function decimal( $v, string $label ): string {
		$s = is_int( $v ) || is_float( $v ) ? rtrim( rtrim( sprintf( '%.12F', $v ), '0' ), '.' ) : trim( (string) $v );
		if ( ! preg_match( '/^\d{1,16}(\.\d{1,18})?$/', $s ) || (float) $s <= 0 ) {
			throw new IV_Error( "$label : nombre incorrect." );
		}
		return $s;
	}

	public static function pct( $v, string $label, float $min = 0, float $max = 100 ): float {
		if ( ! is_numeric( $v ) || $v < $min || $v > $max ) {
			throw new IV_Error( "$label : pourcentage incorrect." );
		}
		return round( (float) $v, 3 );
	}

	public static function date( $v, bool $future = false ): string {
		if ( ! is_string( $v ) || ! preg_match( '/^(19[789]\d|20\d\d)-(\d\d)-(\d\d)$/', $v, $m ) || ! checkdate( (int) $m[2], (int) $m[3], (int) $m[1] ) ) {
			throw new IV_Error( 'Date incorrecte.' );
		}
		if ( ! $future && $v > current_time( 'Y-m-d' ) ) {
			throw new IV_Error( 'La date est dans le futur.' );
		}
		return $v;
	}

	public static function month( $v ): string {
		if ( ! is_string( $v ) || ! preg_match( '/^20\d\d-(0[1-9]|1[0-2])$/', $v ) ) {
			throw new IV_Error( 'Mois incorrect.' );
		}
		return $v;
	}

	private static function currency( $v ): string {
		$v = strtoupper( (string) ( $v ?: 'EUR' ) );
		if ( ! preg_match( '/^[A-Z]{3}$/', $v ) ) {
			throw new IV_Error( 'Devise incorrecte.' );
		}
		return $v;
	}

	// ------------------------------------------------------------ comptes
	/** Identifiant d'un compte existant, ou « new:pea » pour créer le compte par défaut de ce type (réutilisé s'il existe). */
	private static function account_id( $v ): int {
		if ( is_string( $v ) && 0 === strpos( $v, 'new:' ) ) {
			$type = substr( $v, 4 );
			if ( ! isset( self::ACCOUNTS[ $type ] ) ) {
				throw new IV_Error( 'Type de compte inconnu.' );
			}
			$r = self::rows( 'SELECT id FROM ' . self::t( 'accounts' ) . ' WHERE type=%s AND name=%s', array( $type, self::ACCOUNTS[ $type ] ) );
			return $r ? (int) $r[0]['id'] : self::save( 'accounts', array( 'type' => $type, 'name' => self::ACCOUNTS[ $type ] ) );
		}
		return (int) self::row( 'accounts', (int) $v, 'Compte' )['id'];
	}

	public static function save_account( array $d, int $id = 0 ): int {
		if ( $id ) {
			self::row( 'accounts', $id, 'Compte' );
		}
		if ( ! isset( self::ACCOUNTS[ $d['type'] ?? '' ] ) ) {
			throw new IV_Error( 'Type de compte inconnu.' );
		}
		return self::save( 'accounts', array( 'type' => $d['type'], 'name' => self::text( $d['name'] ?? '', 'Nom', 100 ), 'opened' => empty( $d['opened'] ) ? null : self::date( $d['opened'] ) ), $id );
	}

	public static function delete_account( int $id ): void {
		if ( self::rows( 'SELECT id FROM ' . self::t( 'ops' ) . ' WHERE account_id=%d LIMIT 1', array( $id ) ) ) {
			throw new IV_Error( 'Ce compte contient des opérations : déplacez les ou supprimez les avant.' );
		}
		if ( self::rows( 'SELECT id FROM ' . self::t( 'plans' ) . ' WHERE account_id=%d LIMIT 1', array( $id ) ) ) {
			throw new IV_Error( 'Un investissement programmé utilise ce compte : modifiez le ou supprimez le avant.' );
		}
		self::run( 'DELETE FROM ' . self::t( 'accounts' ) . ' WHERE id=%d', array( $id ) );
	}

	// ------------------------------------------------------------ supports
	public static function save_asset( array $d, int $id = 0 ): int {
		$cur = $id ? self::row( 'assets', $id, 'Support' ) : null;
		$g   = function ( $k, $def = '' ) use ( $d, $cur ) { return $d[ $k ] ?? ( $cur[ $k ] ?? $def ); };
		$v   = array( 'name' => self::text( $g( 'name' ), 'Nom', 190 ), 'class' => $g( 'class' ), 'provider' => $g( 'provider', 'manuel' ), 'symbol' => self::text( $g( 'symbol' ), 'Symbole', 120, false ),
			'ticker' => self::text( $g( 'ticker' ), 'Code', 40, false ), 'currency' => self::currency( $g( 'currency', 'EUR' ) ) );
		if ( ! isset( self::CLASSES[ $v['class'] ] ) ) {
			throw new IV_Error( 'Catégorie inconnue.' );
		}
		$v['mode'] = $cur ? $cur['mode'] : ( in_array( $v['class'], array( 'epargne', 'immobilier' ), true ) || 'valeur' === ( $d['mode'] ?? '' ) ? 'valeur' : 'cote' );
		if ( 'valeur' === $v['mode'] ) {
			$v['provider'] = 'manuel';
			$v['currency'] = 'EUR';
		}
		if ( ! in_array( $v['provider'], array( 'manuel', 'alphavantage', 'gsheet', 'coingecko' ), true ) ) {
			throw new IV_Error( 'Source de cours inconnue.' );
		}
		if ( 'manuel' === $v['provider'] ) {
			$v['symbol'] = '';
		} elseif ( ! preg_match( '/^[A-Za-z0-9 .:_^-]{1,120}$/', $v['symbol'] ) ) {
			throw new IV_Error( 'Symbole incorrect.' );
		}
		if ( ! $id && 'manuel' !== $v['provider'] ) { // même support déjà suivi : on le réutilise
			$r = self::rows( 'SELECT id FROM ' . self::t( 'assets' ) . ' WHERE provider=%s AND symbol=%s AND watch=0', array( $v['provider'], $v['symbol'] ) );
			if ( $r ) {
				return (int) $r[0]['id'];
			}
		}
		if ( array_key_exists( 'rate', $d ) ) {
			$v['rate'] = null === $d['rate'] || '' === $d['rate'] ? null : self::pct( $d['rate'], 'Rendement attendu', -50, 100 );
		}
		$moved = $cur && ( $cur['provider'] !== $v['provider'] || $cur['symbol'] !== $v['symbol'] || $cur['currency'] !== $v['currency'] );
		if ( $moved ) { // autre source : les anciens cours ne sont plus comparables
			$v += array( 'price' => null, 'prev_price' => null, 'price_date' => null, 'checked_at' => null, 'hist_at' => null, 'error' => '' );
			self::run( 'DELETE FROM ' . self::t( 'prices' ) . ' WHERE asset_id=%d', array( $id ) );
		}
		$id = self::save( 'assets', $v, $id );
		if ( isset( $d['manual_price'] ) && '' !== $d['manual_price'] ) {
			if ( 'manuel' !== $v['provider'] || 'cote' !== $v['mode'] ) {
				throw new IV_Error( 'Le cours de ce support est automatique.' );
			}
			self::set_price( $id, self::decimal( $d['manual_price'], 'Cours' ), current_time( 'Y-m-d' ), null );
		}
		return $id;
	}

	public static function delete_asset( int $id ): void {
		self::row( 'assets', $id, 'Support' );
		self::tx( function () use ( $id ) {
			foreach ( array( 'ops', 'prices', 'plans' ) as $t ) {
				self::run( 'DELETE FROM ' . self::t( $t ) . ' WHERE asset_id=%d', array( $id ) );
			}
			self::run( 'DELETE FROM ' . self::t( 'assets' ) . ' WHERE id=%d', array( $id ) );
		} );
	}

	/** Dernier cours connu, dans la devise du support. Le cours du jour précédent sert à la variation. */
	public static function set_price( int $id, string $price, string $date, ?string $prev ): void {
		if ( null === $prev ) {
			$r    = self::rows( 'SELECT close FROM ' . self::t( 'prices' ) . ' WHERE asset_id=%d AND date<%s ORDER BY date DESC LIMIT 1', array( $id, $date ) );
			$prev = $r ? $r[0]['close'] : null;
		}
		self::save( 'assets', array( 'price' => $price, 'prev_price' => $prev, 'price_date' => $date, 'checked_at' => current_time( 'mysql', true ), 'error' => '' ), $id );
		self::add_prices( $id, array( $date => $price ) );
	}

	/** @param array $points date => cours */
	/** Cours restés d'un support qui n'existe plus (ajout annulé). */
	public static function clean_prices(): void {
		self::run( 'DELETE FROM ' . self::t( 'prices' ) . ' WHERE asset_id NOT IN (SELECT id FROM ' . self::t( 'assets' ) . ')' );
	}

	public static function add_prices( int $id, array $points ): void {
		foreach ( array_chunk( $points, 400, true ) as $part ) {
			$v = array();
			foreach ( $part as $d => $p ) {
				array_push( $v, $id, $d, $p );
			}
			if ( $v ) {
				self::run( 'INSERT INTO ' . self::t( 'prices' ) . ' (asset_id,date,close) VALUES ' . implode( ',', array_fill( 0, count( $part ), '(%d,%s,%s)' ) ) . ' ON DUPLICATE KEY UPDATE close=VALUES(close)', $v );
			}
		}
	}

	public static function add_fx( string $cur, array $points ): void {
		foreach ( array_chunk( $points, 400, true ) as $part ) {
			$v = array();
			foreach ( $part as $d => $p ) {
				array_push( $v, $cur, $d, $p );
			}
			if ( $v ) {
				self::run( 'INSERT INTO ' . self::t( 'fx' ) . ' (currency,date,rate) VALUES ' . implode( ',', array_fill( 0, count( $part ), '(%s,%s,%s)' ) ) . ' ON DUPLICATE KEY UPDATE rate=VALUES(rate)', $v );
			}
		}
	}

	/** « Pas cette fois » : la proposition n'est plus affichée. Un emprunt se repère par mois, un investissement programmé par date. */
	public static function skip( string $table, int $id, string $when ): void {
		$cur = self::row( $table, $id, 'Élément' );
		$l   = array_unique( array_merge( array_filter( explode( ',', $cur['skips'] ) ), array( 'plans' === $table ? self::date( $when, true ) : self::month( $when ) ) ) );
		sort( $l );
		self::save( $table, array( 'skips' => implode( ',', array_slice( $l, 'plans' === $table ? -500 : -24 ) ) ), $id );
	}

	// ------------------------------------------------------------ investissements programmés
	/** Un achat, un versement ou un remboursement prévu. Rien n'est enregistré à l'avance : il est proposé à sa date, à confirmer. */
	public static function save_plan( array $d, int $id = 0 ): int {
		$cur = $id ? self::row( 'plans', $id, 'Investissement programmé' ) : null;
		$v   = array( 'asset_id' => 0, 'loan_id' => 0, 'account_id' => 0, 'amount_cents' => self::cents( $d['amount_cents'] ?? '', 'Montant', true ), 'every' => (int) ( $d['every'] ?? 0 ), 'start' => self::date( $d['start'] ?? '', true ),
			'until' => empty( $d['until'] ) ? null : self::date( $d['until'], true ), 'skips' => $cur['skips'] ?? '', 'note' => self::text( $d['note'] ?? '', 'Note', 250, false ) );
		if ( ! isset( self::EVERY[ $v['every'] ] ) ) {
			throw new IV_Error( 'Rythme inconnu.' );
		}
		if ( ! $v['every'] ) {
			$v['until'] = null;
		}
		if ( $v['until'] && $v['until'] < $v['start'] ) {
			throw new IV_Error( 'La date de fin est avant la première date.' );
		}
		$loan = (int) ( $cur['loan_id'] ?? $d['loan_id'] ?? 0 );
		return self::tx( function () use ( $v, $d, $id, $cur, $loan ) {
			if ( $loan ) {
				$v['loan_id'] = (int) self::row( 'loans', $loan, 'Emprunt' )['id'];
			} else {
				$v['asset_id']   = $cur ? (int) $cur['asset_id'] : ( (int) ( $d['asset_id'] ?? 0 ) ?: self::save_asset( (array) ( $d['asset'] ?? array() ) ) );
				$a               = self::row( 'assets', $v['asset_id'], 'Support' );
				if ( $a['watch'] ) {
					throw new IV_Error( 'Support introuvable.' );
				}
				$v['account_id'] = self::account_id( $d['account'] ?? '' );
			}
			return self::save( 'plans', $v, $id );
		} );
	}

	public static function delete_plan( int $id ): void {
		self::run( 'DELETE FROM ' . self::t( 'plans' ) . ' WHERE id=%d', array( $id ) );
	}

	/** Lien entre une opération confirmée et la date programmée qu'elle réalise. */
	private static function plan_ref( array $d ): array {
		$r = (string) ( $d['plan_ref'] ?? '' );
		return preg_match( '/^\d{1,15}:20\d\d-\d\d-\d\d$/', $r ) ? array( 'plan_ref' => $r ) : array();
	}

	// ------------------------------------------------------------ opérations
	public static function save_op( array $d, int $id = 0 ): int {
		if ( $id ) {
			$cur = self::row( 'ops', $id, 'Opération' );
			$d  += array( 'account' => (int) $cur['account_id'] );
			$d['asset_id'] = (int) $cur['asset_id'];
		}
		$a    = self::row( 'assets', (int) ( $d['asset_id'] ?? 0 ), 'Support' );
		$type = (string) ( $d['type'] ?? '' );
		if ( ! in_array( $type, 'cote' === $a['mode'] ? self::QUOTED : self::VALUED, true ) ) {
			throw new IV_Error( "Type d'opération incorrect pour ce support." );
		}
		$unknown = 'initial' === $type && ! empty( $d['date_unknown'] );
		$v       = array( 'asset_id' => (int) $a['id'], 'date' => $unknown ? ( $id ? $cur['date'] : current_time( 'Y-m-d' ) ) : self::date( $d['date'] ?? '' ), 'type' => $type, 'qty' => '0', 'price' => null, 'currency' => 'EUR', 'fx' => '1',
			'amount_cents' => 0, 'fees_cents' => self::cents( $d['fees_cents'] ?? 0, 'Frais' ), 'date_unknown' => (int) $unknown, 'note' => self::text( $d['note'] ?? '', 'Note', 250, false ) );
		if ( 'split' === $type ) {
			$v['qty'] = self::decimal( $d['qty'] ?? '', 'Nombre de nouvelles actions pour une ancienne' );
		} elseif ( 'cote' === $a['mode'] && in_array( $type, array( 'initial', 'achat', 'vente' ), true ) ) {
			$v['qty']      = self::decimal( $d['qty'] ?? '', 'Quantité' );
			$v['price']    = self::decimal( $d['price'] ?? '', 'Prix unitaire' );
			$v['currency'] = self::currency( $d['currency'] ?? 'EUR' );
			if ( 'EUR' !== $v['currency'] ) { // taux officiel de la BCE à cette date
				$v['fx'] = (string) IV_Quotes::fx_on( $v['currency'], $v['date'] );
			}
			$v['amount_cents'] = self::cents( round( (float) $v['qty'] * (float) $v['price'] / (float) $v['fx'] * 100 ), 'Montant' );
			if ( ! empty( $d['total_cents'] ) && 'EUR' === $v['currency'] ) { // montant réellement payé : prioritaire sur quantité x prix arrondi
				$v['amount_cents'] = self::cents( $d['total_cents'], 'Montant total' );
			}
		} else {
			$v['amount_cents'] = self::cents( $d['amount_cents'] ?? '', 'Montant', 'valeur' !== $type );
		}
		$v += self::plan_ref( $d );
		return self::tx( function () use ( $v, $d, $id, $a ) {
			$v['account_id'] = self::account_id( $d['account'] ?? '' );
			$id              = self::save( 'ops', $v, $id );
			self::check( (int) $a['id'] );
			return $id;
		} );
	}

	public static function delete_op( int $id ): void {
		$o = self::row( 'ops', $id, 'Opération' );
		self::tx( function () use ( $id, $o ) {
			self::run( 'DELETE FROM ' . self::t( 'ops' ) . ' WHERE id=%d', array( $id ) );
			self::check( (int) $o['asset_id'] );
		} );
	}

	/** À aucun moment on ne peut avoir vendu plus que ce que l'on détient, compte par compte. */
	private static function check( int $asset ): void {
		$q = array();
		$v = array();
		$l = self::rows( 'SELECT * FROM ' . self::t( 'ops' ) . ' WHERE asset_id=%d', array( $asset ) );
		usort( $l, function ( $a, $b ) { return array( $a['date'], self::TYPES[ $a['type'] ], (int) $a['id'] ) <=> array( $b['date'], self::TYPES[ $b['type'] ], (int) $b['id'] ); } );
		foreach ( $l as $o ) {
			$k        = $o['account_id'];
			$q[ $k ]  = $q[ $k ] ?? 0.0;
			$v[ $k ]  = $v[ $k ] ?? 0;
			$valued   = 0.0 === (float) $o['qty'];
			switch ( $o['type'] ) {
				case 'initial':
				case 'achat':
				case 'versement':
					$q[ $k ] += (float) $o['qty'];
					$v[ $k ] += (int) $o['amount_cents'];
					break;
				case 'split':
					$q[ $k ] *= (float) $o['qty'];
					break;
				case 'vente':
					$q[ $k ] -= (float) $o['qty'];
					break;
				case 'retrait':
					$v[ $k ] -= (int) $o['amount_cents'];
					break;
				case 'valeur':
					$v[ $k ] = (int) $o['amount_cents'];
					break;
			}
			if ( $q[ $k ] < -1e-9 * max( 1, (float) $o['qty'] ) || ( $valued && $v[ $k ] < 0 ) ) {
				throw new IV_Error( 'Au ' . implode( '/', array_reverse( explode( '-', $o['date'] ) ) ) . ', vous vendez ou retirez plus que ce que vous détenez sur ce compte.' );
			}
		}
	}

	// ------------------------------------------------------------ emprunts
	public static function save_loan( array $d, int $id = 0 ): int {
		if ( $id ) {
			self::row( 'loans', $id, 'Emprunt' );
		}
		if ( ! empty( $d['first_date'] ) ) { // échéancier de la banque : tout part du montant emprunté, la veille de la première échéance
			$f = self::date( $d['first_date'], true );
			self::cents( $d['principal_cents'] ?? 0, 'Montant emprunté', true );
			self::cents( $d['payment_cents'] ?? 0, 'Mensualité', true );
			$d = array( 'balance_cents' => $d['principal_cents'], 'balance_date' => gmdate( 'Y-m-d', strtotime( "$f -1 day" ) ), 'day' => (int) substr( $f, 8 ) ) + $d;
			if ( $d['day'] > 28 ) { // un jour qui existe tous les mois
				$d['balance_date'] = substr( $f, 0, 8 ) . '27';
			}
		}
		$v = array( 'name' => self::text( $d['name'] ?? '', 'Nom', 150 ), 'lender' => isset( self::LENDERS[ $d['lender'] ?? '' ] ) ? $d['lender'] : 'autre', 'principal_cents' => self::cents( $d['principal_cents'] ?? 0, 'Montant emprunté' ),
			'balance_cents' => self::cents( $d['balance_cents'] ?? '', 'Reste à rembourser', true ), 'balance_date' => self::date( $d['balance_date'] ?? '', true ), 'rate' => self::pct( $d['rate'] ?? 0, 'Taux', 0, 30 ),
			'payment_cents' => self::cents( $d['payment_cents'] ?? 0, 'Mensualité' ), 'insurance_cents' => self::cents( $d['insurance_cents'] ?? 0, 'Assurance' ), 'day' => max( 1, min( 28, (int) ( $d['day'] ?? 5 ) ) ), 'propose' => empty( $d['propose'] ) ? 0 : 1,
			'first_date' => empty( $d['first_date'] ) ? null : $d['first_date'], 'grace' => empty( $d['first_date'] ) ? 0 : max( 0, min( 120, (int) ( $d['grace'] ?? 0 ) ) ) );
		if ( $v['principal_cents'] && $v['principal_cents'] < $v['balance_cents'] ) {
			throw new IV_Error( 'Le reste à rembourser dépasse le montant emprunté.' );
		}
		if ( $v['payment_cents'] && $v['payment_cents'] <= $v['balance_cents'] * $v['rate'] / 1200 ) {
			throw new IV_Error( "Cette mensualité ne couvre pas les intérêts : l'emprunt ne serait jamais remboursé. Vérifiez le taux et la mensualité hors assurance." );
		}
		return self::save( 'loans', $v, $id );
	}

	public static function delete_loan( int $id ): void {
		self::tx( function () use ( $id ) {
			self::run( 'DELETE FROM ' . self::t( 'repays' ) . ' WHERE loan_id=%d', array( $id ) );
			self::run( 'DELETE FROM ' . self::t( 'plans' ) . ' WHERE loan_id=%d', array( $id ) );
			self::run( 'DELETE FROM ' . self::t( 'loans' ) . ' WHERE id=%d', array( $id ) );
		} );
	}

	/** Capital restant dû juste avant une date, d'après le solde saisi et les remboursements enregistrés depuis. */
	private static function remaining( array $loan, string $date, int $except = 0 ): int {
		$r = self::rows( 'SELECT COALESCE(SUM(amount_cents-interest_cents-insurance_cents),0) c FROM ' . self::t( 'repays' ) . ' WHERE loan_id=%d AND date>%s AND date<=%s AND id<>%d', array( $loan['id'], $loan['balance_date'], $date, $except ) );
		return max( 0, (int) $loan['balance_cents'] - (int) $r[0]['c'] );
	}

	public static function save_repay( array $d, int $id = 0 ): int {
		$cur  = $id ? self::row( 'repays', $id, 'Remboursement' ) : null;
		$loan = self::row( 'loans', (int) ( $cur['loan_id'] ?? $d['loan_id'] ?? 0 ), 'Emprunt' );
		$v    = array( 'loan_id' => (int) $loan['id'], 'date' => self::date( $d['date'] ?? '' ), 'amount_cents' => self::cents( $d['amount_cents'] ?? '', 'Montant', true ), 'extra' => empty( $d['extra'] ) ? 0 : 1, 'note' => self::text( $d['note'] ?? '', 'Note', 250, false ) );
		$left = self::remaining( $loan, $v['date'], $id );
		$set  = function ( $k ) use ( $d ) { return isset( $d[ $k ] ) && '' !== $d[ $k ]; };
		$v['insurance_cents'] = $set( 'insurance_cents' ) ? self::cents( $d['insurance_cents'], 'Assurance' ) : ( $v['extra'] ? 0 : min( $v['amount_cents'], (int) $loan['insurance_cents'] ) );
		$v['interest_cents']  = $set( 'interest_cents' ) ? self::cents( $d['interest_cents'], 'Intérêts' ) : ( $v['extra'] ? 0 : min( $v['amount_cents'] - $v['insurance_cents'], (int) round( $left * (float) $loan['rate'] / 1200 ) ) );
		if ( $v['interest_cents'] + $v['insurance_cents'] > $v['amount_cents'] ) {
			throw new IV_Error( 'Les intérêts et l\'assurance dépassent le montant remboursé.' );
		}
		if ( $v['date'] > $loan['balance_date'] && $v['amount_cents'] - $v['interest_cents'] - $v['insurance_cents'] > $left ) {
			throw new IV_Error( 'Ce remboursement dépasse le capital restant dû (' . number_format( $left / 100, 2, ',', ' ' ) . ' €).' );
		}
		return self::save( 'repays', $v + self::plan_ref( $d ), $id );
	}

	/** Total investi par mois (même règle que Calc.monthly) : lu par Aurea Revenus pour la part des revenus investie. */
	public static function invested(): array {
		$i   = 'capital' === self::settings()['loan_count'] ? '-interest_cents-insurance_cents' : '';
		$out = array();
		foreach ( self::rows( "SELECT LEFT(date,7) m, SUM(n) n FROM (SELECT date, CASE WHEN type IN ('achat','versement') THEN amount_cents+fees_cents WHEN type IN ('vente','retrait') THEN fees_cents-amount_cents ELSE 0 END n FROM " . self::t( 'ops' )
			. " UNION ALL SELECT date, amount_cents$i FROM " . self::t( 'repays' ) . ') x GROUP BY m HAVING SUM(n)<>0 ORDER BY m' ) as $r ) {
			$out[ $r['m'] ] = (int) $r['n'];
		}
		return $out;
	}

	// ------------------------------------------------------------ réglages
	public static function save_settings( array $d ): void {
		$s   = self::settings();
		$num = array( 'livret_rate' => array( 'Rendement du livret', 0, 20 ), 'spread' => array( 'Écart entre scénarios', 0, 20 ), 'growth' => array( 'Hausse des versements', -20, 50 ), 'inflation' => array( 'Inflation', 0, 30 ), 'withdraw' => array( 'Taux de retrait', 0.1, 20 ) );
		foreach ( $num as $k => $r ) {
			if ( isset( $d[ $k ] ) ) {
				$s[ $k ] = self::pct( $d[ $k ], $r[0], $r[1], $r[2] );
			}
		}
		if ( isset( $d['goal_cents'] ) ) {
			$s['goal_cents'] = self::cents( $d['goal_cents'], 'Objectif' );
		}
		if ( isset( $d['years'] ) ) {
			$s['years'] = max( 5, min( 50, (int) $d['years'] ) );
		}
		if ( isset( $d['reinvest'] ) ) {
			$s['reinvest'] = empty( $d['reinvest'] ) ? 0 : 1;
		}
		if ( isset( $d['loan_count'] ) ) {
			$s['loan_count'] = 'capital' === $d['loan_count'] ? 'capital' : 'total';
		}
		foreach ( array( 'rates' => array( 'Rendement', -50, 100 ), 'tax' => array( 'Impôt', 0, 80 ) ) as $k => $r ) {
			foreach ( (array) ( $d[ $k ] ?? array() ) as $g => $v ) {
				if ( isset( self::DEFAULTS[ $k ][ $g ] ) ) {
					$s[ $k ][ $g ] = self::pct( $v, $r[0], $r[1], $r[2] );
				}
			}
		}
		if ( isset( $d['monthly'] ) ) {
			$s['monthly'] = array();
			foreach ( (array) $d['monthly'] as $g => $v ) {
				if ( isset( self::DEFAULTS['rates'][ $g ] ) && null !== $v && '' !== $v ) {
					$s['monthly'][ $g ] = self::cents( $v, 'Versement mensuel' );
				}
			}
		}
		if ( isset( $d['indexes'] ) ) {
			$s['indexes'] = array_values( array_intersect( array_keys( self::INDEXES ), (array) $d['indexes'] ) );
		}
		if ( isset( $d['sheet_url'] ) ) {
			$s['sheet_url'] = IV_Quotes::sheet_url( (string) $d['sheet_url'] );
		}
		foreach ( array( 'monthly', 'refs', 'account_fees', 'target' ) as $k ) {
			$s[ $k ] = (array) $s[ $k ];
		}
		if ( isset( $d['alert_pct'] ) ) {
			$s['alert_pct'] = self::pct( $d['alert_pct'], 'Variation à signaler', 1, 50 );
		}
		if ( isset( $d['ref']['id'] ) ) {
			$id = (int) self::row( 'assets', (int) $d['ref']['id'], 'Support' )['id'];
			unset( $s['refs'][ $id ] );
			if ( $f = IV_Reference::clean( (array) $d['ref'] ) ) {
				$s['refs'][ $id ] = $f;
			}
		}
		foreach ( (array) ( $d['account_fees'] ?? array() ) as $id => $v ) {
			unset( $s['account_fees'][ (int) $id ] );
			if ( null !== $v && '' !== $v ) {
				$s['account_fees'][ (int) $id ] = self::pct( $v, 'Frais du compte', 0, 10 );
			}
		}
		if ( isset( $d['target'] ) ) {
			$t = (array) $d['target'];
			$g = array();
			foreach ( (array) ( $t['goals'] ?? array() ) as $k => $v ) {
				if ( preg_match( '/^(bourse|crypto|immobilier|epargne|\d{1,12})$/', (string) $k ) && is_numeric( $v ) && $v > 0 ) {
					$g[ $k ] = self::pct( $v, 'Répartition cible' );
				}
			}
			if ( $g && abs( array_sum( $g ) - 100 ) > 0.05 ) {
				throw new IV_Error( 'La répartition cible doit faire 100 % au total.' );
			}
			$s['target'] = $g ? array( 'by' => 'asset' === ( $t['by'] ?? '' ) ? 'asset' : 'group', 'goals' => $g ) : array();
		}
		update_option( self::opt( 'settings' ), $s, false );
		if ( isset( $d['indexes'] ) ) {
			self::sync_indexes();
		}
	}

	/** Les repères choisis sont suivis comme des supports, sans opération. */
	public static function sync_indexes(): void {
		$want = self::settings()['indexes'];
		$have = array_column( self::rows( 'SELECT id, symbol FROM ' . self::t( 'assets' ) . ' WHERE watch=1' ), 'id', 'symbol' );
		foreach ( $have as $sym => $id ) {
			if ( ! in_array( (string) $sym, $want, true ) ) {
				self::delete_asset( (int) $id );
			}
		}
		foreach ( $want as $sym ) {
			if ( ! isset( $have[ $sym ] ) ) {
				list( $name, $provider, $cur ) = self::INDEXES[ $sym ];
				self::save( 'assets', array( 'name' => $name, 'class' => 'bitcoin' === $sym ? 'crypto' : 'etf', 'provider' => $provider, 'symbol' => $sym, 'ticker' => 'bitcoin' === $sym ? 'BTC' : $sym, 'currency' => $cur, 'watch' => 1 ) );
			}
		}
	}

	// ------------------------------------------------------------ sauvegarde
	public static function dump(): array {
		$out = array( 'app' => 'aurea-investissements', 'schema' => self::SCHEMA, 'date' => current_time( 'c' ), 'settings' => self::settings() );
		foreach ( self::TABLES as $t ) {
			$out[ $t ] = self::rows( 'SELECT * FROM ' . self::t( $t ) );
		}
		return $out;
	}

	public static function restore( $d ): void {
		if ( ! is_array( $d ) || 'aurea-investissements' !== ( $d['app'] ?? '' ) || (int) ( $d['schema'] ?? 0 ) > self::SCHEMA ) {
			throw new IV_Error( "Ce fichier n'est pas une sauvegarde d'Aurea Investissements." );
		}
		self::tx( function () use ( $d ) {
			global $wpdb;
			foreach ( self::TABLES as $t ) {
				$cols = array_flip( array_column( self::rows( 'SHOW COLUMNS FROM ' . self::t( $t ) ), 'Field' ) );
				self::run( 'DELETE FROM ' . self::t( $t ) );
				foreach ( (array) ( $d[ $t ] ?? array() ) as $r ) {
					$r = array_intersect_key( (array) $r, $cols );
					foreach ( $r as $k => $v ) {
						$r[ $k ] = null === $v ? null : wp_strip_all_tags( is_scalar( $v ) ? (string) $v : '' );
					}
					if ( false === $wpdb->insert( self::t( $t ), $r ) ) {
						throw new IV_Error( 'Sauvegarde illisible : ' . $wpdb->last_error );
					}
				}
			}
			foreach ( self::rows( 'SELECT DISTINCT asset_id FROM ' . self::t( 'ops' ) ) as $r ) {
				self::row( 'assets', (int) $r['asset_id'], 'Support' );
				self::check( (int) $r['asset_id'] );
			}
			foreach ( self::rows( 'SELECT * FROM ' . self::t( 'plans' ) ) as $r ) { // un programme sans support ni emprunt serait inutilisable
				$r['loan_id'] ? self::row( 'loans', (int) $r['loan_id'], 'Emprunt' ) : self::row( 'assets', (int) $r['asset_id'], 'Support' );
				self::date( $r['start'], true );
			}
			self::move_plans(); // sauvegarde faite avec la version 1.0
		} );
		$s = (array) ( $d['settings'] ?? array() );
		unset( $s['indexes'] ); // les repères restaurés sont déjà dans les supports
		$ix = array_map( 'strval', array_column( self::rows( 'SELECT symbol FROM ' . self::t( 'assets' ) . ' WHERE watch=1' ), 'symbol' ) );
		$refs = array();
		foreach ( (array) ( $s['refs'] ?? array() ) as $id => $f ) {
			$refs[ (int) $id ] = IV_Reference::checked( (array) $f );
		}
		unset( $s['ref'] );
		update_option( self::opt( 'settings' ), array_merge( (array) get_option( self::opt( 'settings' ), array() ), array( 'account_fees' => array(), 'target' => array() ) ), false ); // les numéros de comptes et de supports ont changé
		self::save_settings( $s );
		update_option( self::opt( 'settings' ), array_merge( (array) get_option( self::opt( 'settings' ) ), array( 'indexes' => $ix, 'refs' => array_filter( $refs ) ) ), false );
	}

	// ------------------------------------------------------------ clés des fournisseurs de cours (chiffrées, jamais renvoyées au navigateur)
	private static function secret_key(): string {
		return hash( 'sha256', wp_salt( 'auth' ) . '|aurea-investissements', true );
	}

	public static function keys(): array {
		$raw = base64_decode( (string) get_option( self::opt( 'keys' ), '' ), true );
		if ( ! $raw || strlen( $raw ) < 25 || ! function_exists( 'sodium_crypto_secretbox_open' ) ) {
			return array();
		}
		$dec = sodium_crypto_secretbox_open( substr( $raw, 24 ), substr( $raw, 0, 24 ), self::secret_key() );
		return false === $dec ? array() : (array) json_decode( $dec, true );
	}

	public static function save_key( string $name, string $value ): void {
		if ( ! function_exists( 'sodium_crypto_secretbox' ) ) {
			throw new IV_Error( "Le chiffrement n'est pas disponible sur cet hébergement : la clé n'est pas enregistrée." );
		}
		$value = trim( $value );
		if ( '' !== $value && ! preg_match( '/^[A-Za-z0-9_-]{8,80}$/', $value ) ) {
			throw new IV_Error( 'Cette clé ne semble pas correcte.' );
		}
		$k = self::keys();
		if ( '' === $value ) {
			unset( $k[ $name ] );
		} else {
			$k[ $name ] = $value;
		}
		$nonce = random_bytes( 24 );
		update_option( self::opt( 'keys' ), base64_encode( $nonce . sodium_crypto_secretbox( wp_json_encode( $k ), $nonce, self::secret_key() ) ), false );
	}
}
