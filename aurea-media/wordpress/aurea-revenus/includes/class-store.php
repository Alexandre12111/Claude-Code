<?php
/** Données : sources, lignes de revenu, réglages d'investissement par mois. Montants en centimes, heures en centièmes. */
defined( 'ABSPATH' ) || exit;

class RV_Error extends Exception {}

class RV_Store {

	const SCHEMA     = 3;
	const CATEGORIES = array( 'salaire' => 'Salaire', 'prime' => 'Primes et avantages', 'freelance' => 'Sites et freelance', 'job' => 'Petits boulots', 'vente' => 'Ventes', 'autre' => 'Autre' );
	/** Impôt : ce qui dépend du foyer. kinds : comment chaque catégorie est imposée, rate : taux de prélèvement à la source en % (null : inconnu), ok : vérifié par vous. */
	const TAX        = array( 'kinds' => array( 'salaire' => 'salaire', 'prime' => 'salaire', 'freelance' => 'societe', 'job' => 'salaire', 'vente' => 'non', 'autre' => 'non' ), 'parts' => 1.0, 'couple' => false, 'rate' => null, 'after' => true, 'extra_cents' => 0, 'ok' => false );
	const KINDS      = array( 'salaire', 'bnc', 'bic', 'vente', 'societe', 'non' );
	const DEFAULTS   = array( 'brut_pct' => 125, 'objectif_cents' => 0, 'tax' => self::TAX );

	public static function t( string $name ): string {
		global $wpdb;
		return $wpdb->prefix . ( defined( 'RV_TEST_PREFIX' ) ? RV_TEST_PREFIX : 'rv_' ) . $name;
	}

	public static function opt( string $name ): string {
		return ( defined( 'RV_TEST_PREFIX' ) ? RV_TEST_PREFIX : 'rv_' ) . $name;
	}

	/** Un échec d'installation ne doit jamais empêcher le site public de s'afficher. */
	public static function maybe_install(): void {
		if ( (int) get_option( self::opt( 'schema' ) ) >= self::SCHEMA ) {
			return;
		}
		try {
			self::install();
		} catch ( Throwable $e ) {
			error_log( 'Aurea Revenus, installation : ' . $e->getMessage() );
		}
	}

	public static function install(): void {
		global $wpdb;
		$c = $wpdb->get_charset_collate();
		self::run( 'CREATE TABLE IF NOT EXISTS ' . self::t( 'sources' ) . " (id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150) NOT NULL, name_key VARCHAR(150) NOT NULL, category VARCHAR(20) NOT NULL DEFAULT 'autre',
			UNIQUE KEY name_key (name_key)) ENGINE=InnoDB $c" );
		self::run( 'CREATE TABLE IF NOT EXISTS ' . self::t( 'entries' ) . " (id BIGINT AUTO_INCREMENT PRIMARY KEY, month CHAR(7) NOT NULL, day DATE NULL, source_id BIGINT NOT NULL, net_cents BIGINT NOT NULL DEFAULT 0,
			hours_c INT NOT NULL DEFAULT 0, sessions INT NOT NULL DEFAULT 0, note VARCHAR(250) NOT NULL DEFAULT '', KEY month (month), KEY source_id (source_id)) ENGINE=InnoDB $c" );
		self::run( 'CREATE TABLE IF NOT EXISTS ' . self::t( 'months' ) . " (month CHAR(7) PRIMARY KEY, invest_pct INT NOT NULL DEFAULT 0, threshold_cents BIGINT NOT NULL DEFAULT 0, invested_cents BIGINT NULL) ENGINE=InnoDB $c" );
		if ( ! self::rows( 'SHOW COLUMNS FROM ' . self::t( 'sources' ) . " LIKE 'recurring_since'" ) ) {
			self::run( 'ALTER TABLE ' . self::t( 'sources' ) . " ADD COLUMN recurring_since CHAR(7) NULL, ADD COLUMN skips VARCHAR(250) NOT NULL DEFAULT ''" );
			self::detect_salary();
		}
		if ( ! self::rows( 'SHOW COLUMNS FROM ' . self::t( 'entries' ) . " LIKE 'hours_ok'" ) ) {
			self::run( 'ALTER TABLE ' . self::t( 'entries' ) . ' ADD COLUMN hours_ok INT NULL' ); // heures vérifiées par l'utilisateur (0 : aucune heure, c'est normal)
		}
		update_option( self::opt( 'schema' ), self::SCHEMA, false );
	}

	/** « C'est correct » : ces heures ne sont plus signalées, sauf si elles changent. */
	public static function confirm_hours( int $id ): void {
		self::run( 'UPDATE ' . self::t( 'entries' ) . ' SET hours_ok=hours_c WHERE id=%d', array( $id ) );
	}

	/** Mise à jour vers la 1.1 : le salaire présent sur chacun des 3 derniers mois devient récurrent. Rien d'autre. */
	public static function detect_salary(): void {
		$e = self::t( 'entries' );
		$m = array_column( self::rows( "SELECT DISTINCT month FROM $e ORDER BY month DESC LIMIT 3" ), 'month' );
		if ( 3 === count( $m ) ) {
			self::run( 'UPDATE ' . self::t( 'sources' ) . " s SET recurring_since=%s WHERE category='salaire' AND 3=(SELECT COUNT(DISTINCT month) FROM $e e WHERE e.source_id=s.id AND e.month IN (%s,%s,%s))", array_merge( array( $m[0] ), $m ) );
		}
	}

	public static function run( string $sql, array $p = array() ): int {
		global $wpdb;
		$r = $wpdb->query( $p ? $wpdb->prepare( $sql, $p ) : $sql ); // phpcs:ignore
		if ( false === $r ) {
			throw new RV_Error( 'Erreur de base de données : ' . $wpdb->last_error );
		}
		return (int) $r;
	}

	public static function rows( string $sql, array $p = array() ): array {
		global $wpdb;
		$r = $wpdb->get_results( $p ? $wpdb->prepare( $sql, $p ) : $sql, ARRAY_A ); // phpcs:ignore
		if ( $wpdb->last_error ) {
			throw new RV_Error( 'Erreur de base de données : ' . $wpdb->last_error );
		}
		return $r ?: array();
	}

	/** Écrit tout ou rien. */
	public static function tx( callable $fn ) {
		self::run( 'START TRANSACTION' );
		try {
			$r = $fn();
			self::run( 'COMMIT' );
			return $r;
		} catch ( Throwable $e ) {
			self::run( 'ROLLBACK' );
			throw $e;
		}
	}

	// ------------------------------------------------------------ lecture
	public static function all(): array {
		$int = function ( array $rows, array $keys ) {
			foreach ( $rows as &$r ) {
				foreach ( $keys as $k ) {
					$r[ $k ] = null === $r[ $k ] ? null : (int) $r[ $k ];
				}
			}
			return $rows;
		};
		return array(
			'sources'  => $int( self::rows( 'SELECT id, name, category, recurring_since, skips FROM ' . self::t( 'sources' ) . ' ORDER BY name' ), array( 'id' ) ),
			'entries'  => $int( self::rows( 'SELECT * FROM ' . self::t( 'entries' ) . ' ORDER BY month, id' ), array( 'id', 'source_id', 'net_cents', 'hours_c', 'sessions', 'hours_ok' ) ),
			'months'   => $int( self::rows( 'SELECT * FROM ' . self::t( 'months' ) . ' ORDER BY month' ), array( 'invest_pct', 'threshold_cents', 'invested_cents' ) ),
			'settings' => self::settings(),
		);
	}

	public static function settings(): array {
		$s        = array_merge( self::DEFAULTS, (array) get_option( self::opt( 'settings' ), array() ) );
		$s['tax'] = array_merge( self::TAX, (array) $s['tax'] );
		return $s;
	}

	// ------------------------------------------------------------ contrôle des saisies
	public static function month( $v ): string {
		if ( ! is_string( $v ) || ! preg_match( '/^20\d\d-(0[1-9]|1[0-2])$/', $v ) ) {
			throw new RV_Error( 'Mois incorrect.' );
		}
		return $v;
	}

	private static function amount( $v, string $label, int $max, bool $negative = false ): int {
		if ( null === $v || '' === $v ) {
			return 0;
		}
		if ( ! is_numeric( $v ) || abs( (float) $v ) > $max || ( ! $negative && $v < 0 ) ) {
			throw new RV_Error( "$label : valeur incorrecte." );
		}
		return (int) round( (float) $v );
	}

	private static function text( $v, int $max ): string {
		return mb_substr( trim( preg_replace( '/\s+/u', ' ', wp_strip_all_tags( is_scalar( $v ) ? (string) $v : '' ) ) ), 0, $max );
	}

	/** « Baby-Sitting », « BabySitting » et « Baby sitting » désignent la même source. */
	public static function key( string $name ): string {
		$k = preg_replace( '/[^a-z0-9]/', '', strtolower( remove_accents( $name ) ) );
		return mb_substr( '' !== $k ? $k : md5( $name ), 0, 150 );
	}

	public static function guess( string $name ): string {
		$n = strtolower( remove_accents( $name ) );
		foreach ( array(
			'autre'     => '/remboursement|impot/',
			'prime'     => '/prime|interessement|participation|cheque|\bcse\b/',
			'vente'     => '/vinted|leboncoin|vente/',
			'freelance' => '/aurea|\bsites?\b|maquette|template|logo/',
			'job'       => '/baby|coaching|bar.?man|serveur|peinture|maison/',
			'salaire'   => '/salaire|paie\b|emploi|cdi|cdd|alternance|stage/',
		) as $cat => $re ) {
			if ( preg_match( $re, $n ) ) {
				return $cat;
			}
		}
		return 'autre';
	}

	// ------------------------------------------------------------ écriture
	public static function source_id( string $name, ?string $category = null ): int {
		global $wpdb;
		$name = self::text( $name, 150 );
		if ( '' === $name ) {
			throw new RV_Error( 'Indiquez la source du revenu.' );
		}
		$r = self::rows( 'SELECT id FROM ' . self::t( 'sources' ) . ' WHERE name_key=%s', array( self::key( $name ) ) );
		if ( $r ) {
			return (int) $r[0]['id'];
		}
		$cat = isset( self::CATEGORIES[ $category ] ) ? $category : self::guess( $name );
		self::run( 'INSERT INTO ' . self::t( 'sources' ) . ' (name,name_key,category) VALUES(%s,%s,%s)', array( $name, self::key( $name ), $cat ) );
		return (int) $wpdb->insert_id;
	}

	public static function save_entry( array $d, int $id = 0 ): int {
		global $wpdb;
		$day = ! empty( $d['day'] ) ? (string) $d['day'] : null;
		if ( $day && ( ! preg_match( '/^(\d{4})-(\d\d)-(\d\d)$/', $day, $m ) || ! checkdate( (int) $m[2], (int) $m[3], (int) $m[1] ) ) ) {
			throw new RV_Error( 'Date incorrecte.' );
		}
		$month = self::month( $day ? substr( $day, 0, 7 ) : ( $d['month'] ?? '' ) );
		$v     = array( $month, self::source_id( (string) ( $d['source'] ?? '' ), $d['category'] ?? null ), self::amount( $d['net_cents'] ?? 0, 'Montant', 100000000, true ),
			self::amount( $d['hours_c'] ?? 0, 'Heures', 74400 ), self::amount( $d['sessions'] ?? 0, 'Prestations', 1000 ), self::text( $d['note'] ?? '', 250 ) );
		if ( ! $v[2] && ! $v[3] ) {
			throw new RV_Error( 'Indiquez un montant ou des heures.' );
		}
		if ( $id ) {
			if ( ! self::rows( 'SELECT id FROM ' . self::t( 'entries' ) . ' WHERE id=%d', array( $id ) ) ) {
				throw new RV_Error( 'Ligne introuvable.' );
			}
			self::run( 'UPDATE ' . self::t( 'entries' ) . ' SET month=%s, source_id=%d, net_cents=%d, hours_c=%d, sessions=%d, note=%s, day=' . ( $day ? '%s' : 'NULL' ) . ' WHERE id=%d',
				array_merge( $v, $day ? array( $day ) : array(), array( $id ) ) );
			self::confirm_hours( $id ); // la ligne vient d'être relue et enregistrée
			return $id;
		}
		self::run( 'INSERT INTO ' . self::t( 'entries' ) . ' (month,source_id,net_cents,hours_c,sessions,note,day) VALUES(%s,%d,%d,%d,%d,%s,' . ( $day ? '%s' : 'NULL' ) . ')', array_merge( $v, $day ? array( $day ) : array() ) );
		$new = (int) $wpdb->insert_id;
		if ( isset( $d['hours_ok'] ) && (int) $d['hours_ok'] === $v[3] ) {
			self::confirm_hours( $new ); // restauration d'une sauvegarde
		}
		self::ensure_month( $month );
		return $new;
	}

	/** Un nouveau mois reprend la règle d'investissement du mois précédent. */
	private static function ensure_month( string $month ): void {
		if ( self::rows( 'SELECT month FROM ' . self::t( 'months' ) . ' WHERE month=%s', array( $month ) ) ) {
			return;
		}
		$p = self::rows( 'SELECT invest_pct, threshold_cents FROM ' . self::t( 'months' ) . ' WHERE month<%s ORDER BY month DESC LIMIT 1', array( $month ) );
		self::run( 'INSERT INTO ' . self::t( 'months' ) . ' (month,invest_pct,threshold_cents) VALUES(%s,%d,%d)', array( $month, $p[0]['invest_pct'] ?? 0, $p[0]['threshold_cents'] ?? 0 ) );
	}

	public static function delete_entry( int $id ): void {
		self::run( 'DELETE FROM ' . self::t( 'entries' ) . ' WHERE id=%d', array( $id ) );
	}

	public static function save_month( string $month, array $d ): void {
		$month = self::month( $month );
		$inv   = isset( $d['invested_cents'] ) && '' !== $d['invested_cents'] ? self::amount( $d['invested_cents'], 'Montant investi', 100000000 ) : null;
		$v     = array( $month, self::amount( $d['invest_pct'] ?? 0, 'Pourcentage', 100 ), self::amount( $d['threshold_cents'] ?? 0, 'Seuil', 100000000 ) );
		self::run( 'REPLACE INTO ' . self::t( 'months' ) . ' (month,invest_pct,threshold_cents,invested_cents) VALUES(%s,%d,%d,' . ( null === $inv ? 'NULL' : '%d' ) . ')', null === $inv ? $v : array_merge( $v, array( $inv ) ) );
	}

	/** Renomme ou reclasse une source ; si le nouveau nom existe déjà, les deux sources sont fusionnées. */
	public static function save_source( int $id, array $d ): array {
		$cur = self::rows( 'SELECT * FROM ' . self::t( 'sources' ) . ' WHERE id=%d', array( $id ) );
		if ( ! $cur ) {
			throw new RV_Error( 'Source introuvable.' );
		}
		$name = self::text( $d['name'] ?? $cur[0]['name'], 150 );
		$cat  = isset( self::CATEGORIES[ $d['category'] ?? '' ] ) ? $d['category'] : $cur[0]['category'];
		$rec  = $cur[0]['recurring_since'];
		if ( isset( $d['recurring'] ) ) { // activé : les propositions commencent après le dernier mois saisi
			$last = self::rows( 'SELECT MAX(month) m FROM ' . self::t( 'entries' ) . ' WHERE source_id=%d', array( $id ) )[0]['m'];
			$rec  = $d['recurring'] ? ( $rec ?: ( $last ?: current_time( 'Y-m' ) ) ) : null;
		}
		if ( '' === $name ) {
			throw new RV_Error( 'Le nom est obligatoire.' );
		}
		return self::tx( function () use ( $id, $name, $cat, $rec ) {
			$other = self::rows( 'SELECT id FROM ' . self::t( 'sources' ) . ' WHERE name_key=%s AND id<>%d', array( self::key( $name ), $id ) );
			if ( $other ) {
				self::run( 'UPDATE ' . self::t( 'entries' ) . ' SET source_id=%d WHERE source_id=%d', array( $other[0]['id'], $id ) );
				if ( $rec ) {
					self::run( 'UPDATE ' . self::t( 'sources' ) . ' SET recurring_since=COALESCE(recurring_since,%s) WHERE id=%d', array( $rec, $other[0]['id'] ) );
				}
				self::run( 'DELETE FROM ' . self::t( 'sources' ) . ' WHERE id=%d', array( $id ) );
				return array( 'id' => (int) $other[0]['id'], 'merged' => true );
			}
			self::run( 'UPDATE ' . self::t( 'sources' ) . ' SET name=%s, name_key=%s, category=%s WHERE id=%d', array( $name, self::key( $name ), $cat, $id ) );
			self::set_recurring( $id, $rec );
			return array( 'id' => $id, 'merged' => false );
		} );
	}

	private static function set_recurring( int $id, ?string $since, ?string $skips = null ): void {
		self::run( 'UPDATE ' . self::t( 'sources' ) . ' SET recurring_since=' . ( $since ? '%s' : 'NULL' ) . ' WHERE id=%d', $since ? array( $since, $id ) : array( $id ) );
		if ( null !== $skips ) {
			self::run( 'UPDATE ' . self::t( 'sources' ) . ' SET skips=%s WHERE id=%d', array( $skips, $id ) );
		}
	}

	/** « Pas ce mois ci » : la proposition de ce mois n'est plus affichée. */
	public static function skip( int $id, string $month ): void {
		$cur = self::rows( 'SELECT * FROM ' . self::t( 'sources' ) . ' WHERE id=%d', array( $id ) );
		if ( ! $cur ) {
			throw new RV_Error( 'Source introuvable.' );
		}
		$l = array_unique( array_merge( array_filter( explode( ',', $cur[0]['skips'] ) ), array( self::month( $month ) ) ) );
		sort( $l );
		self::set_recurring( $id, $cur[0]['recurring_since'], implode( ',', array_slice( $l, -24 ) ) );
	}

	public static function save_settings( array $d ): void {
		$s = self::settings();
		if ( isset( $d['brut_pct'] ) ) {
			$s['brut_pct'] = max( 100, self::amount( $d['brut_pct'], 'Coefficient', 300 ) );
		}
		if ( isset( $d['objectif_cents'] ) ) {
			$s['objectif_cents'] = self::amount( $d['objectif_cents'], 'Objectif', 1000000000 );
		}
		if ( isset( $d['tax'] ) ) {
			$s['tax'] = self::tax( (array) $d['tax'] );
		}
		update_option( self::opt( 'settings' ), $s, false );
	}

	private static function tax( array $d ): array {
		$t = self::TAX;
		foreach ( array_keys( $t['kinds'] ) as $k ) {
			$v = $d['kinds'][ $k ] ?? null;
			if ( in_array( $v, self::KINDS, true ) ) {
				$t['kinds'][ $k ] = $v;
			}
		}
		$p = $d['parts'] ?? 1;
		if ( ! is_numeric( $p ) || $p < 1 || $p > 12 || floor( $p * 4 ) != $p * 4 ) { // phpcs:ignore
			throw new RV_Error( 'Nombre de parts incorrect : 1, 1,5, 2, 2,5...' );
		}
		$t['parts']  = (float) $p;
		$t['couple'] = ! empty( $d['couple'] );
		if ( $t['couple'] && $t['parts'] < 2 ) {
			throw new RV_Error( 'Un couple imposé ensemble a au moins 2 parts.' );
		}
		$r = $d['rate'] ?? null;
		if ( null !== $r && '' !== $r ) {
			if ( ! is_numeric( $r ) || $r < 0 || $r > 45 ) {
				throw new RV_Error( 'Taux de prélèvement à la source : entre 0 et 45 %.' );
			}
			$t['rate'] = round( (float) $r, 2 );
		}
		$t['after']       = ! isset( $d['after'] ) || ! empty( $d['after'] );
		$t['extra_cents'] = self::amount( $d['extra_cents'] ?? 0, 'Autres revenus du foyer', 1000000000 );
		$t['ok']          = ! empty( $d['ok'] );
		return $t;
	}

	// ------------------------------------------------------------ sauvegarde
	public static function dump(): array {
		return array( 'app' => 'aurea-revenus', 'schema' => self::SCHEMA, 'date' => current_time( 'mysql' ) ) + self::all();
	}

	/** Remplace toutes les données par celles d'une sauvegarde (tout ou rien). */
	public static function restore( $d ): void {
		if ( ! is_array( $d ) || 'aurea-revenus' !== ( $d['app'] ?? '' ) || ! isset( $d['sources'], $d['entries'], $d['months'] ) ) {
			throw new RV_Error( "Ce fichier n'est pas une sauvegarde Aurea Revenus." );
		}
		self::tx( function () use ( $d ) {
			foreach ( array( 'entries', 'months', 'sources' ) as $t ) {
				self::run( 'DELETE FROM ' . self::t( $t ) );
			}
			$names = array();
			foreach ( $d['sources'] as $s ) {
				$names[ (int) $s['id'] ] = (string) $s['name'];
				$sid = self::source_id( (string) $s['name'], $s['category'] ?? null );
				if ( ! empty( $s['recurring_since'] ) ) {
					self::set_recurring( $sid, self::month( $s['recurring_since'] ), preg_replace( '/[^\d,-]/', '', substr( (string) ( $s['skips'] ?? '' ), 0, 250 ) ) );
				}
			}
			foreach ( $d['months'] as $m ) {
				self::save_month( (string) $m['month'], $m );
			}
			foreach ( $d['entries'] as $e ) {
				self::save_entry( array( 'source' => $names[ (int) $e['source_id'] ] ?? '' ) + $e );
			}
		} );
		if ( ! empty( $d['settings'] ) ) {
			self::save_settings( (array) $d['settings'] );
		}
	}
}
