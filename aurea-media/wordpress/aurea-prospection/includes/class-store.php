<?php
/** Données : prospects, messages, visites des maquettes, essais de placement, rapports DMARC et réglages. Dates à l'heure du site. */
defined( 'ABSPATH' ) || exit;

class PX_Error extends Exception {}

class PX_Store {

	const SCHEMA = 2;
	/** Suivi commercial, dans l'ordre. */
	const STAGES = array( '' => 'Sans réponse', 'repondu' => 'A répondu', 'interesse' => 'Intéressé', 'rdv' => 'Rendez-vous', 'devis' => 'Devis envoyé', 'signe' => 'Signé', 'perdu' => 'Sans suite' );
	/** Sens d'une réponse. */
	const CLASSES = array( 'interesse' => 'Intéressé', 'question' => 'Question', 'refus' => 'Refus', 'absence' => 'Absence', 'autre' => 'Autre' );
	/** Raison d'un mail non délivré. */
	const REASONS = array( 'adresse' => 'Adresse inexistante', 'domaine' => 'Domaine introuvable', 'pleine' => 'Boîte pleine', 'spam' => 'Refusé comme indésirable', 'injoignable' => 'Serveur injoignable', 'taille' => 'Message trop lourd', 'autre' => 'Autre raison' );
	/** delay : jours avant la relance, keep : jours avant de retirer une maquette, cap : mails par jour, warn et stop : taux de rebond en %, from : adresse d'expédition, domain : domaine contrôlé, selectors : clés DKIM, links : domaine des maquettes, basket : montant moyen d'un projet. */
	const DEFAULTS = array( 'delay' => 7, 'keep' => 30, 'cap' => 4, 'warn' => 2.0, 'stop' => 5.0, 'from' => '', 'name' => '', 'domain' => '', 'selectors' => 's1-ionos,s2-ionos', 'links' => '', 'basket_cents' => 0 );

	public static function t( string $name ): string {
		global $wpdb;
		return $wpdb->prefix . ( defined( 'PX_TEST_PREFIX' ) ? PX_TEST_PREFIX : 'px_' ) . $name;
	}

	public static function opt( string $name ): string {
		return ( defined( 'PX_TEST_PREFIX' ) ? PX_TEST_PREFIX : 'px_' ) . $name;
	}

	/** Un échec d'installation ne doit jamais empêcher le site public de s'afficher. */
	public static function maybe_install(): void {
		if ( (int) get_option( self::opt( 'schema' ) ) >= self::SCHEMA ) {
			return;
		}
		try {
			self::install();
		} catch ( Throwable $e ) {
			error_log( 'Aurea Prospection, installation : ' . $e->getMessage() );
		}
	}

	public static function install(): void {
		global $wpdb;
		$c = 'ENGINE=InnoDB ' . $wpdb->get_charset_collate();
		$n = 'CREATE TABLE IF NOT EXISTS ';
		self::run( $n . self::t( 'prospects' ) . " (id BIGINT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(12) NOT NULL, name VARCHAR(150) NOT NULL, site VARCHAR(300) NOT NULL DEFAULT '', city VARCHAR(80) NOT NULL DEFAULT '', sector VARCHAR(40) NOT NULL DEFAULT '', lot INT NOT NULL DEFAULT 0,
			email VARCHAR(190) NOT NULL DEFAULT '', source_url VARCHAR(500) NOT NULL DEFAULT '', score INT NOT NULL DEFAULT 0, scores VARCHAR(40) NOT NULL DEFAULT '', defects TEXT NOT NULL, to_check TEXT NOT NULL, mockup VARCHAR(300) NOT NULL DEFAULT '', slug VARCHAR(120) NOT NULL DEFAULT '',
			subject VARCHAR(250) NOT NULL DEFAULT '', body TEXT NOT NULL, online TINYINT NOT NULL DEFAULT 0, planned_at DATETIME NULL, canceled TINYINT NOT NULL DEFAULT 0, sent_at DATETIME NULL, sent_by VARCHAR(10) NOT NULL DEFAULT '', msgid VARCHAR(250) NOT NULL DEFAULT '',
			bounce VARCHAR(6) NOT NULL DEFAULT '', bounce_why VARCHAR(12) NOT NULL DEFAULT '', bounce_at DATETIME NULL, stage VARCHAR(12) NOT NULL DEFAULT '', amount_cents BIGINT NOT NULL DEFAULT 0, rdv_at DATETIME NULL, note TEXT NOT NULL, refused_at DATETIME NULL,
			follow_at DATETIME NULL, follow_skip TINYINT NOT NULL DEFAULT 0, follow_text TEXT NOT NULL, gone_at DATE NULL, mx VARCHAR(40) NOT NULL DEFAULT '', mx_at DATETIME NULL, UNIQUE KEY code (code), KEY email (email), KEY slug (slug)) $c" );
		self::run( $n . self::t( 'messages' ) . " (id BIGINT AUTO_INCREMENT PRIMARY KEY, ukey CHAR(32) NOT NULL, prospect_id BIGINT NOT NULL, kind VARCHAR(10) NOT NULL, box VARCHAR(20) NOT NULL DEFAULT '', msgid VARCHAR(250) NOT NULL DEFAULT '', subject VARCHAR(250) NOT NULL DEFAULT '', sender VARCHAR(190) NOT NULL DEFAULT '',
			body TEXT NOT NULL, at DATETIME NOT NULL, class VARCHAR(12) NOT NULL DEFAULT '', sure TINYINT NOT NULL DEFAULT 0, code VARCHAR(20) NOT NULL DEFAULT '', done TINYINT NOT NULL DEFAULT 0, spam TINYINT NOT NULL DEFAULT 0, UNIQUE KEY ukey (ukey), KEY prospect_id (prospect_id), KEY msgid (msgid(100))) $c" );
		self::run( $n . self::t( 'visits' ) . " (id BIGINT AUTO_INCREMENT PRIMARY KEY, prospect_id BIGINT NOT NULL, at DATETIME NOT NULL, device CHAR(1) NOT NULL DEFAULT '', secs INT NOT NULL DEFAULT 0, depth INT NOT NULL DEFAULT 0, KEY prospect_id (prospect_id), KEY at (at)) $c" );
		self::run( $n . self::t( 'log' ) . " (id BIGINT AUTO_INCREMENT PRIMARY KEY, prospect_id BIGINT NOT NULL, at DATETIME NOT NULL, what VARCHAR(250) NOT NULL, KEY prospect_id (prospect_id)) $c" );
		self::run( $n . self::t( 'tests' ) . " (id BIGINT AUTO_INCREMENT PRIMARY KEY, at DATETIME NOT NULL, prospect_id BIGINT NOT NULL DEFAULT 0, subject VARCHAR(250) NOT NULL DEFAULT '', watch TINYINT NOT NULL DEFAULT 1) $c" );
		self::run( $n . self::t( 'places' ) . " (id BIGINT AUTO_INCREMENT PRIMARY KEY, test_id BIGINT NOT NULL, seed VARCHAR(20) NOT NULL, address VARCHAR(190) NOT NULL DEFAULT '', place VARCHAR(12) NOT NULL DEFAULT 'attente', at DATETIME NULL, auth VARCHAR(120) NOT NULL DEFAULT '', UNIQUE KEY one (test_id,seed)) $c" );
		self::run( $n . self::t( 'dmarc' ) . " (id BIGINT AUTO_INCREMENT PRIMARY KEY, ukey CHAR(32) NOT NULL, org VARCHAR(120) NOT NULL DEFAULT '', day_from DATE NOT NULL, day_to DATE NOT NULL, ip VARCHAR(45) NOT NULL DEFAULT '', n INT NOT NULL DEFAULT 0, disposition VARCHAR(12) NOT NULL DEFAULT '', dkim TINYINT NOT NULL DEFAULT 0, spf TINYINT NOT NULL DEFAULT 0, UNIQUE KEY ukey (ukey)) $c" );
		self::run( $n . self::t( 'health' ) . " (day DATE PRIMARY KEY, score INT NULL, data MEDIUMTEXT NOT NULL) $c" );
		// version 2 : contact, programmation dans Gmail, date de l'étape, champs corrigés à la main
		$have = array_column( self::rows( 'SHOW COLUMNS FROM ' . self::t( 'prospects' ) ), 'Field' );
		foreach ( array( 'contact' => "VARCHAR(120) NOT NULL DEFAULT ''", 'phone' => "VARCHAR(30) NOT NULL DEFAULT ''", 'sched_at' => 'DATETIME NULL', 'stage_at' => 'DATETIME NULL', 'edited' => "VARCHAR(160) NOT NULL DEFAULT ''" ) as $col => $def ) {
			if ( ! in_array( $col, $have, true ) ) {
				self::run( 'ALTER TABLE ' . self::t( 'prospects' ) . " ADD COLUMN $col $def" );
			}
		}
		update_option( self::opt( 'schema' ), self::SCHEMA, false );
	}

	public static function run( string $sql, array $p = array() ): int {
		global $wpdb;
		$r = $wpdb->query( $p ? $wpdb->prepare( $sql, $p ) : $sql ); // phpcs:ignore
		if ( false === $r ) {
			throw new PX_Error( 'Erreur de base de données : ' . $wpdb->last_error );
		}
		return (int) $r;
	}

	public static function rows( string $sql, array $p = array() ): array {
		global $wpdb;
		$r = $wpdb->get_results( $p ? $wpdb->prepare( $sql, $p ) : $sql, ARRAY_A ); // phpcs:ignore
		if ( $wpdb->last_error ) {
			throw new PX_Error( 'Erreur de base de données : ' . $wpdb->last_error );
		}
		return $r ?: array();
	}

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

	/** Écrit les colonnes données ; une valeur null reste null dans la base. */
	public static function set( string $table, int $id, array $d ): void {
		global $wpdb;
		if ( 'prospects' === $table && isset( $d['stage'] ) && ! array_key_exists( 'stage_at', $d ) && ( self::rows( 'SELECT stage FROM ' . self::t( 'prospects' ) . ' WHERE id=%d', array( $id ) )[0]['stage'] ?? '' ) !== $d['stage'] ) {
			$d['stage_at'] = '' === $d['stage'] ? null : self::now(); // depuis quand l'entreprise est à cette étape
		}
		if ( $d && false === $wpdb->update( self::t( $table ), $d, array( 'id' => $id ) ) ) {
			throw new PX_Error( 'Erreur de base de données : ' . $wpdb->last_error );
		}
	}

	public static function insert( string $table, array $d ): int {
		global $wpdb;
		if ( false === $wpdb->insert( self::t( $table ), $d ) ) {
			throw new PX_Error( 'Erreur de base de données : ' . $wpdb->last_error );
		}
		return (int) $wpdb->insert_id;
	}

	public static function now(): string {
		return current_time( 'mysql' );
	}

	/** Date du site, à partir d'un instant universel. */
	public static function local( int $ts ): string {
		return wp_date( 'Y-m-d H:i:s', $ts );
	}

	public static function text( $v, int $max ): string {
		return mb_substr( trim( preg_replace( '/\s+/u', ' ', wp_strip_all_tags( is_scalar( $v ) ? (string) $v : '' ) ) ), 0, $max );
	}

	/** Texte à plusieurs lignes. */
	public static function long( $v, int $max = 12000 ): string {
		$s = is_scalar( $v ) ? wp_check_invalid_utf8( (string) $v, true ) : '';
		return mb_substr( trim( preg_replace( array( '/\r\n?/', '/[^\P{C}\n\t]/u', '/\n{3,}/' ), array( "\n", '', "\n\n" ), $s ) ), 0, $max );
	}

	public static function when( $v ): ?string {
		if ( null === $v || '' === $v ) {
			return null;
		}
		if ( ! is_string( $v ) || ! preg_match( '/^(20\d\d)-(\d\d)-(\d\d)(?:[T ]([01]\d|2[0-3]):([0-5]\d)(?::\d\d)?)?$/', $v, $m ) || ! checkdate( (int) $m[2], (int) $m[3], (int) $m[1] ) ) {
			throw new PX_Error( 'Date incorrecte.' );
		}
		return sprintf( '%s-%s-%s %s:%s:00', $m[1], $m[2], $m[3], $m[4] ?? '09', $m[5] ?? '00' );
	}

	// ------------------------------------------------------------ réglages, boîtes et mots de passe
	public static function settings(): array {
		$s = array_merge( self::DEFAULTS, (array) get_option( self::opt( 'settings' ), array() ) );
		return array_intersect_key( $s, self::DEFAULTS );
	}

	public static function save_settings( array $d ): void {
		$s   = self::settings();
		$num = function ( $k, $min, $max, $label ) use ( $d, &$s ) {
			if ( isset( $d[ $k ] ) ) {
				if ( ! is_numeric( $d[ $k ] ) || $d[ $k ] < $min || $d[ $k ] > $max ) {
					throw new PX_Error( "$label : entre $min et $max." );
				}
				$s[ $k ] = 0 + $d[ $k ];
			}
		};
		$num( 'delay', 2, 60, 'Délai de relance' );
		$num( 'keep', 7, 365, 'Durée de vie des maquettes' );
		$num( 'cap', 1, 200, 'Mails par jour' );
		$num( 'warn', 0.1, 50, "Seuil d'attention" );
		$num( 'stop', 0.1, 50, "Seuil d'arrêt" );
		$num( 'basket_cents', 0, 100000000, 'Montant moyen' );
		if ( $s['stop'] <= $s['warn'] ) {
			throw new PX_Error( "Le seuil d'arrêt doit dépasser le seuil d'attention." );
		}
		if ( isset( $d['from'] ) ) {
			$s['from'] = strtolower( trim( (string) $d['from'] ) );
			if ( '' !== $s['from'] && ! is_email( $s['from'] ) ) {
				throw new PX_Error( "L'adresse d'expédition est incorrecte." );
			}
		}
		if ( isset( $d['name'] ) ) {
			$s['name'] = self::text( $d['name'], 80 );
		}
		foreach ( array( 'domain', 'links' ) as $k ) {
			if ( isset( $d[ $k ] ) ) {
				$v = strtolower( trim( (string) $d[ $k ] ) );
				if ( '' !== $v && ! self::domain( $v ) ) {
					throw new PX_Error( 'Domaine incorrect : tapez par exemple exemple.fr.' );
				}
				$s[ $k ] = $v;
			}
		}
		if ( isset( $d['selectors'] ) ) {
			$s['selectors'] = implode( ',', array_slice( array_filter( array_map( 'trim', explode( ',', strtolower( (string) $d['selectors'] ) ) ), function ( $x ) { return preg_match( '/^[a-z0-9]([a-z0-9._-]{0,60})$/', $x ); } ), 0, 6 ) );
		}
		update_option( self::opt( 'settings' ), $s, false );
	}

	public static function domain( string $d ): bool {
		return (bool) preg_match( '/^(?=.{4,120}$)([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}$/', $d );
	}

	/** Boîtes mail. kind : travail (envois, réponses, rebonds) ou temoin (essais de placement). Sans serveur : témoin relevé à la main. */
	public static function boxes(): array {
		return array_values( (array) get_option( self::opt( 'boxes' ), array() ) );
	}

	public static function box( string $id ): array {
		foreach ( self::boxes() as $b ) {
			if ( $b['id'] === $id ) {
				return $b;
			}
		}
		throw new PX_Error( 'Boîte introuvable.' );
	}

	public static function save_box( array $d, string $id = '' ): array {
		$l    = self::boxes();
		$old  = $id ? self::box( $id ) : array();
		$user = strtolower( trim( (string) ( $d['user'] ?? $old['user'] ?? '' ) ) );
		$host = strtolower( trim( (string) ( $d['host'] ?? $old['host'] ?? '' ) ) );
		$kind = 'temoin' === ( $d['kind'] ?? $old['kind'] ?? '' ) ? 'temoin' : 'travail';
		if ( ! is_email( $user ) ) {
			throw new PX_Error( 'Adresse mail incorrecte.' );
		}
		$ok = function ( $h ) { return self::domain( $h ) || in_array( $h, (array) apply_filters( 'px_hotes', array() ), true ); };
		if ( '' !== $host && ! $ok( $host ) ) {
			throw new PX_Error( 'Serveur incorrect.' );
		}
		if ( 'travail' === $kind && '' === $host ) {
			throw new PX_Error( 'Indiquez le serveur de réception (IMAP).' );
		}
		foreach ( $l as $b ) {
			if ( $b['user'] === $user && $b['id'] !== $id ) {
				throw new PX_Error( 'Cette adresse est déjà enregistrée.' );
			}
		}
		if ( ! $id && count( $l ) >= 12 ) {
			throw new PX_Error( 'Douze boîtes au maximum.' );
		}
		$new = array( 'id' => $id ?: 'b' . bin2hex( random_bytes( 4 ) ), 'user' => $user, 'kind' => $kind, 'host' => $host, 'port' => self::port( $d['port'] ?? $old['port'] ?? 993 ),
			'label' => self::text( $d['label'] ?? $old['label'] ?? '', 40 ), 'ok_at' => $old['ok_at'] ?? null, 'error' => $old['error'] ?? '' );
		// un mot de passe enregistré n'est jamais envoyé à un autre serveur que celui pour lequel il a été tapé
		if ( $old && empty( $d['password'] ) && ( $old['host'] !== $host || $old['user'] !== $user ) && '' !== self::secret( $id ) && '' !== $host ) {
			throw new PX_Error( 'Le serveur ou l\'adresse change : tapez à nouveau le mot de passe.' );
		}
		if ( ! empty( $d['password'] ) ) {
			self::save_secret( $new['id'], (string) $d['password'] );
			$new['error'] = '';
		} elseif ( '' !== $host && '' === self::secret( $new['id'] ) ) {
			throw new PX_Error( 'Tapez le mot de passe de cette boîte.' );
		}
		self::put_box( $new );
		return $new;
	}

	private static function port( $p ): int {
		if ( ! is_numeric( $p ) || $p < 1 || $p > 65535 ) {
			throw new PX_Error( 'Port incorrect.' );
		}
		return (int) $p;
	}

	public static function put_box( array $b ): void {
		$l = array();
		$f = false;
		foreach ( self::boxes() as $x ) {
			$f   = $f || $x['id'] === $b['id'];
			$l[] = $x['id'] === $b['id'] ? $b : $x;
		}
		update_option( self::opt( 'boxes' ), $f ? $l : array_merge( $l, array( $b ) ), false );
	}

	public static function delete_box( string $id ): void {
		self::box( $id );
		update_option( self::opt( 'boxes' ), array_values( array_filter( self::boxes(), function ( $b ) use ( $id ) { return $b['id'] !== $id; } ) ), false );
		delete_option( self::opt( "k_$id" ) );
		$s = (array) get_option( self::opt( 'state' ), array() );
		unset( $s[ $id ] );
		update_option( self::opt( 'state' ), $s, false );
	}

	/** Ce que l'écran reçoit : jamais le mot de passe. */
	public static function boxes_public(): array {
		return array_map( function ( $b ) { return $b + array( 'locked' => '' !== self::secret( $b['id'] ) ); }, self::boxes() );
	}

	private static function crypt_key(): string {
		return hash( 'sha256', 'aurea-prospection|' . wp_salt( 'auth' ) . '|' . wp_salt( 'secure_auth' ), true );
	}

	public static function secret( string $k ): string {
		$b = base64_decode( (string) get_option( self::opt( "k_$k" ), '' ), true );
		if ( ! $b || strlen( $b ) < 29 ) {
			return '';
		}
		$v = openssl_decrypt( substr( $b, 28 ), 'aes-256-gcm', self::crypt_key(), OPENSSL_RAW_DATA, substr( $b, 0, 12 ), substr( $b, 12, 16 ), $k );
		return false === $v ? '' : $v;
	}

	private static function save_secret( string $k, string $v ): void {
		if ( strlen( $v ) > 300 || preg_match( '/[\x00-\x1f]/', $v ) ) {
			throw new PX_Error( 'Ce mot de passe contient un caractère non pris en charge.' );
		}
		if ( preg_match( '/^([a-z]{4} ){3}[a-z]{4}$/', $v ) ) {
			$v = str_replace( ' ', '', $v ); // mot de passe d'application Google, affiché avec des espaces
		}
		$iv = random_bytes( 12 );
		$c  = openssl_encrypt( $v, 'aes-256-gcm', self::crypt_key(), OPENSSL_RAW_DATA, $iv, $tag, $k );
		update_option( self::opt( "k_$k" ), base64_encode( $iv . $tag . $c ), false );
	}

	/** Clé de l'adresse privée de lecture régulière. */
	public static function read_key(): string {
		$k = (string) get_option( self::opt( 'read_key' ), '' );
		if ( '' === $k ) {
			$k = bin2hex( random_bytes( 20 ) );
			update_option( self::opt( 'read_key' ), $k, false );
		}
		return $k;
	}

	// ------------------------------------------------------------ lecture
	const INTS = array( 'id', 'lot', 'score', 'online', 'canceled', 'amount_cents', 'follow_skip', 'prospect_id', 'sure', 'done', 'spam', 'secs', 'depth', 'test_id', 'watch', 'n', 'dkim', 'spf', 'warn', 'len' );

	public static function ints( array $rows ): array {
		foreach ( $rows as &$r ) {
			foreach ( $r as $k => $v ) {
				if ( null !== $v && in_array( $k, self::INTS, true ) ) {
					$r[ $k ] = (int) $v;
				}
			}
		}
		return $rows;
	}

	public static function all(): array {
		$p = self::t( 'prospects' );
		return array(
			'prospects' => self::ints( self::rows( "SELECT id,code,name,site,city,sector,lot,email,score,scores,mockup,subject,online,planned_at,canceled,sent_at,sent_by,bounce,bounce_why,bounce_at,stage,amount_cents,rdv_at,refused_at,follow_at,follow_skip,gone_at,mx,contact,phone,sched_at,stage_at,to_check<>'' warn,CHAR_LENGTH(body) len FROM $p ORDER BY CAST(code AS UNSIGNED), code" ) ),
			'messages'  => self::ints( self::rows( 'SELECT id,prospect_id,kind,subject,sender,LEFT(body,700) body,at,class,sure,code,done,spam FROM ' . self::t( 'messages' ) . ' ORDER BY at DESC, id DESC' ) ),
			'visits'    => self::ints( self::rows( 'SELECT prospect_id,at,device,secs,depth FROM ' . self::t( 'visits' ) . ' ORDER BY at DESC LIMIT 5000' ) ),
			'tests'     => self::ints( self::rows( 'SELECT * FROM ' . self::t( 'tests' ) . ' ORDER BY at DESC LIMIT 40' ) ),
			'places'    => self::ints( self::rows( 'SELECT * FROM ' . self::t( 'places' ) . ' ORDER BY id' ) ),
			'dmarc'     => self::ints( self::rows( 'SELECT * FROM ' . self::t( 'dmarc' ) . ' ORDER BY day_to DESC LIMIT 1000' ) ),
			'health'    => array_map( function ( $h ) { return array( 'day' => $h['day'], 'score' => null === $h['score'] ? null : (int) $h['score'] ); }, self::rows( 'SELECT day,score FROM ' . self::t( 'health' ) . ' ORDER BY day DESC LIMIT 180' ) ),
			'settings'  => self::settings(),
			'boxes'     => self::boxes_public(),
			'stopped'   => count( self::stopped() ),
		);
	}

	public static function one( int $id ): array {
		$r = self::ints( self::rows( 'SELECT * FROM ' . self::t( 'prospects' ) . ' WHERE id=%d', array( $id ) ) );
		if ( ! $r ) {
			throw new PX_Error( 'Prospect introuvable.' );
		}
		return $r[0];
	}

	public static function sheet( int $id ): array {
		return array( 'prospect' => self::one( $id ), 'messages' => self::ints( self::rows( 'SELECT * FROM ' . self::t( 'messages' ) . ' WHERE prospect_id=%d ORDER BY at, id', array( $id ) ) ),
			'visits' => self::ints( self::rows( 'SELECT * FROM ' . self::t( 'visits' ) . ' WHERE prospect_id=%d ORDER BY at DESC LIMIT 60', array( $id ) ) ), 'log' => self::rows( 'SELECT at,what FROM ' . self::t( 'log' ) . ' WHERE prospect_id=%d ORDER BY at, id', array( $id ) ) );
	}

	public static function log( int $id, string $what ): void {
		self::insert( 'log', array( 'prospect_id' => $id, 'at' => self::now(), 'what' => mb_substr( $what, 0, 250 ) ) );
	}

	// ------------------------------------------------------------ actions sur un prospect
	public static function save_prospect( int $id, array $d ): void {
		$p = self::one( $id );
		$u = array();
		if ( isset( $d['stage'] ) ) {
			if ( ! isset( self::STAGES[ $d['stage'] ] ) ) {
				throw new PX_Error( 'Étape inconnue.' );
			}
			$u['stage'] = $d['stage'];
			if ( ! in_array( $d['stage'], array( '', 'perdu' ), true ) ) {
				$u['refused_at'] = null;
			}
			if ( $u['stage'] !== $p['stage'] ) {
				self::log( $id, 'Étape : ' . self::STAGES[ $u['stage'] ] );
			}
		}
		if ( isset( $d['amount_cents'] ) ) {
			if ( ! is_numeric( $d['amount_cents'] ) || $d['amount_cents'] < 0 || $d['amount_cents'] > 1000000000 ) {
				throw new PX_Error( 'Montant incorrect.' );
			}
			$u['amount_cents'] = (int) round( $d['amount_cents'] );
		}
		if ( array_key_exists( 'rdv_at', $d ) ) {
			$u['rdv_at'] = self::when( $d['rdv_at'] );
			if ( $u['rdv_at'] && in_array( $u['stage'] ?? $p['stage'], array( '', 'repondu', 'interesse' ), true ) ) {
				$u['stage'] = 'rdv';
			}
			if ( $u['rdv_at'] && $u['rdv_at'] !== $p['rdv_at'] ) {
				self::log( $id, 'Rendez-vous fixé au ' . mysql2date( 'd/m/Y à H:i', $u['rdv_at'] ) );
			}
		}
		foreach ( array( 'note', 'follow_text' ) as $k ) {
			if ( isset( $d[ $k ] ) ) {
				$u[ $k ] = self::long( $d[ $k ], 6000 );
			}
		}
		if ( isset( $d['email'] ) ) {
			$e = strtolower( trim( (string) $d['email'] ) );
			if ( $e !== $p['email'] ) {
				self::free_email( $e, $id );
				$u += array( 'email' => $e, 'mx' => '', 'mx_at' => null );
				self::log( $id, "Adresse modifiée : {$p['email']} devient $e" );
				if ( 'hard' === $p['bounce'] ) { // jamais arrivé : le mail peut repartir vers la bonne adresse
					self::retry( $p );
					$u += array( 'bounce' => '', 'bounce_why' => '', 'bounce_at' => null, 'sent_at' => null, 'sent_by' => '', 'msgid' => '', 'sched_at' => null, 'planned_at' => null );
					$again = true;
				}
			}
		}
		if ( array_key_exists( 'planned_at', $d ) ) {
			$u['planned_at'] = self::when( $d['planned_at'] );
		}
		foreach ( array( 'subject', 'body' ) as $k ) {
			if ( isset( $d[ $k ] ) ) {
				if ( $p['sent_at'] && empty( $again ) ) {
					throw new PX_Error( 'Ce mail est déjà parti : son texte ne change plus.' );
				}
				$u[ $k ] = 'body' === $k ? self::long( $d[ $k ] ) : self::text( $d[ $k ], 250 );
				if ( '' === $u[ $k ] ) {
					throw new PX_Error( 'body' === $k ? 'Le texte du mail est vide.' : "L'objet du mail est vide." );
				}
			}
		}
		$u += self::facts( $d );
		foreach ( $u as $k => $v ) {
			if ( ( null === $v ? null : (string) $v ) === ( null === $p[ $k ] ? null : (string) $p[ $k ] ) ) {
				unset( $u[ $k ] );
			}
		}
		$hand = array_intersect( array_keys( $u ), self::HAND );
		if ( $hand ) {
			$u['edited'] = implode( ',', array_unique( array_merge( array_filter( explode( ',', $p['edited'] ) ), $hand ) ) );
		}
		if ( $p['sched_at'] && array_intersect( $hand, array( 'subject', 'body', 'email', 'planned_at' ) ) ) {
			$u['sched_at'] = null; // la version programmée dans Gmail n'est plus la bonne
			self::log( $id, 'Mail modifié : à programmer à nouveau dans Gmail' );
		}
		self::set( 'prospects', $id, $u );
	}

	/** Garde la trace d'un premier envoi non délivré : il compte toujours dans la santé des envois (sure = 2). */
	private static function retry( array $p ): void {
		if ( ! self::run( 'UPDATE ' . self::t( 'messages' ) . " SET sure=2, done=1 WHERE prospect_id=%d AND kind='rebond'", array( $p['id'] ) ) ) {
			self::insert( 'messages', array( 'ukey' => md5( wp_generate_uuid4() ), 'prospect_id' => $p['id'], 'kind' => 'rebond', 'box' => 'main', 'subject' => $p['subject'], 'sender' => $p['email'], 'body' => 'Noté à la main', 'at' => $p['bounce_at'] ?: self::now(), 'class' => $p['bounce_why'], 'sure' => 2, 'done' => 1 ) );
		}
		self::log( $p['id'], 'Adresse corrigée : mail à envoyer à nouveau' );
	}

	/** Champs qu'un nouvel import ne remplace plus quand ils ont été corrigés à la main. */
	const HAND = array( 'name', 'site', 'city', 'sector', 'email', 'source_url', 'mockup', 'slug', 'subject', 'body', 'planned_at', 'contact', 'phone' );

	/** Description d'une entreprise, telle que tapée dans un formulaire. */
	private static function facts( array $d ): array {
		$u = array();
		foreach ( array( 'name' => 150, 'city' => 80, 'sector' => 40, 'contact' => 120, 'phone' => 30, 'site' => 300, 'source_url' => 500, 'mockup' => 300 ) as $k => $max ) {
			if ( ! isset( $d[ $k ] ) ) {
				continue;
			}
			$v = self::text( $d[ $k ], $max );
			if ( in_array( $k, array( 'site', 'source_url', 'mockup' ), true ) && '' !== $v ) {
				$v = esc_url_raw( preg_match( '#^https?://#i', $v ) ? $v : "https://$v", array( 'http', 'https' ) );
				if ( '' === $v || ! self::domain( strtolower( (string) wp_parse_url( $v, PHP_URL_HOST ) ) ) ) {
					throw new PX_Error( 'Adresse de site incorrecte : tapez par exemple exemple.fr.' );
				}
			}
			if ( 'phone' === $k && '' !== $v && ! preg_match( '/^\+?[\d ().\/-]{6,30}$/', $v ) ) {
				throw new PX_Error( 'Numéro de téléphone incorrect.' );
			}
			if ( 'name' === $k && '' === $v ) {
				throw new PX_Error( "Indiquez le nom de l'entreprise." );
			}
			$u[ $k ] = $v;
		}
		if ( isset( $u['mockup'] ) ) {
			$u['slug'] = self::slug( $u['mockup'] );
		}
		return $u;
	}

	/** Dossier de la maquette, reconnu par le compteur de visites. */
	private static function slug( string $url ): string {
		return mb_substr( explode( '/', trim( (string) wp_parse_url( $url, PHP_URL_PATH ), '/' ) )[0], 0, 120 );
	}

	/** Nouvelle entreprise, tapée à la main. */
	public static function create( array $d ): int {
		$e = strtolower( trim( (string) ( $d['email'] ?? '' ) ) );
		self::free_email( $e, 0 );
		$u = self::facts( $d + array( 'name' => '' ) );
		$c = (int) ( self::rows( 'SELECT MAX(CAST(code AS UNSIGNED)) n FROM ' . self::t( 'prospects' ) )[0]['n'] ?? 0 ) + 1;
		$id = self::insert( 'prospects', $u + array( 'code' => str_pad( (string) $c, 2, '0', STR_PAD_LEFT ), 'email' => $e, 'subject' => self::text( $d['subject'] ?? '', 250 ), 'body' => self::long( $d['body'] ?? '' ), 'planned_at' => self::when( $d['planned_at'] ?? null ),
			'online' => empty( $u['mockup'] ) || ! empty( $d['online'] ) ? 1 : 0, 'note' => self::long( $d['note'] ?? '', 6000 ), 'defects' => self::long( $d['defects'] ?? '' ), 'to_check' => '', 'follow_text' => '' ) );
		self::log( $id, 'Fiche ajoutée à la main' );
		return $id;
	}

	private static function free_email( string $e, int $id ): void {
		if ( ! is_email( $e ) ) {
			throw new PX_Error( 'Adresse mail incorrecte.' );
		}
		if ( self::is_stopped( $e ) ) {
			throw new PX_Error( 'Cette adresse est dans votre liste « ne plus contacter ».' );
		}
		$x = self::rows( 'SELECT name FROM ' . self::t( 'prospects' ) . ' WHERE email=%s AND id<>%d', array( $e, $id ) );
		if ( $x ) {
			throw new PX_Error( "Cette adresse est déjà celle de {$x[0]['name']}." );
		}
	}

	// ------------------------------------------------------------ ne plus contacter
	/** Empreintes des adresses effacées : on sait les reconnaître, pas les relire. */
	public static function stopped(): array {
		return array_values( (array) get_option( self::opt( 'stop' ), array() ) );
	}

	/** Refus encore en fiche, ou adresse effacée à la demande de la personne. */
	public static function is_stopped( string $email ): bool {
		return in_array( hash( 'sha256', strtolower( trim( $email ) ) ), self::stopped(), true ) || self::rows( 'SELECT id FROM ' . self::t( 'prospects' ) . ' WHERE email=%s AND refused_at IS NOT NULL', array( strtolower( trim( $email ) ) ) );
	}

	/** Efface une entreprise et tous ses échanges. Seule reste une empreinte de l'adresse, pour ne jamais la recontacter. */
	public static function forget( int $id ): void {
		$p = self::one( $id );
		self::tx( function () use ( $id, $p ) {
			foreach ( array( 'messages', 'visits', 'log' ) as $t ) {
				self::run( 'DELETE FROM ' . self::t( $t ) . ' WHERE prospect_id=%d', array( $id ) );
			}
			self::run( 'UPDATE ' . self::t( 'tests' ) . " SET prospect_id=0, subject='Essai' WHERE prospect_id=%d", array( $id ) );
			self::run( 'DELETE FROM ' . self::t( 'prospects' ) . ' WHERE id=%d', array( $id ) );
		} );
		update_option( self::opt( 'stop' ), array_values( array_unique( array_merge( self::stopped(), array( hash( 'sha256', $p['email'] ) ) ) ) ), false );
	}

	/** Nouvelles dates d'envoi, calculées et relues à l'écran. Un mail déjà programmé dans Gmail est à reprogrammer. */
	public static function move( array $dates ): int {
		if ( ! $dates || count( $dates ) > 1000 ) {
			throw new PX_Error( 'Aucune date à changer.' );
		}
		return self::tx( function () use ( $dates ) {
			$n = 0;
			foreach ( $dates as $id => $at ) {
				$p = self::one( (int) $id );
				if ( ! $p['sent_at'] && self::when( $at ) !== $p['planned_at'] ) {
					self::save_prospect( $p['id'], array( 'planned_at' => $at ) );
					$n++;
				}
			}
			return $n;
		} );
	}

	/** Actions en un geste. */
	public static function act( int $id, string $do, array $d = array() ): void {
		$p   = self::one( $id );
		$now = self::now();
		$at  = self::when( $d['at'] ?? null ) ?: $now;
		switch ( $do ) {
			case 'envoye':
				self::set( 'prospects', $id, array( 'sent_at' => $at, 'sent_by' => 'main', 'canceled' => 0 ) );
				self::log( $id, 'Envoi noté à la main' );
				break;
			case 'nonenvoye':
				if ( 'main' !== $p['sent_by'] ) {
					throw new PX_Error( 'Cet envoi a été lu dans votre boîte : il ne peut pas être effacé.' );
				}
				self::set( 'prospects', $id, array( 'sent_at' => null, 'sent_by' => '' ) );
				break;
			case 'programme':
				if ( $p['sent_at'] || $p['refused_at'] ) {
					throw new PX_Error( 'Ce mail ne peut pas être programmé.' );
				}
				self::set( 'prospects', $id, array( 'sched_at' => $now, 'canceled' => 0, 'online' => 1 ) );
				self::log( $id, 'Programmé dans Gmail' );
				break;
			case 'deprogramme':
				self::set( 'prospects', $id, array( 'sched_at' => null ) );
				self::log( $id, "N'est plus programmé dans Gmail" );
				break;
			case 'enligne':
				self::set( 'prospects', $id, array( 'online' => 1 ) );
				self::log( $id, 'Maquette publiée' );
				break;
			case 'annuler':
				if ( $p['sent_at'] ) {
					throw new PX_Error( 'Ce mail est déjà parti.' );
				}
				self::set( 'prospects', $id, array( 'canceled' => 1, 'sched_at' => null ) );
				self::log( $id, 'Envoi annulé' );
				break;
			case 'reprendre':
				self::set( 'prospects', $id, array( 'canceled' => 0 ) );
				self::log( $id, 'Envoi rétabli' );
				break;
			case 'rebond':
				$why = isset( self::REASONS[ $d['why'] ?? '' ] ) ? $d['why'] : 'autre';
				self::set( 'prospects', $id, array( 'bounce' => 'hard', 'bounce_why' => $why, 'bounce_at' => $at ) );
				self::log( $id, 'Non délivré : ' . self::REASONS[ $why ] );
				break;
			case 'nonrebond':
				self::set( 'prospects', $id, array( 'bounce' => '', 'bounce_why' => '', 'bounce_at' => null ) );
				self::log( $id, 'Rebond écarté' );
				break;
			case 'refus':
				self::refuse( $id, $at );
				break;
			case 'nonrefus':
				self::set( 'prospects', $id, array( 'refused_at' => null, 'stage' => 'perdu' === $p['stage'] ? 'repondu' : $p['stage'] ) );
				self::log( $id, 'Refus levé' );
				break;
			case 'relance':
				self::set( 'prospects', $id, array( 'follow_at' => $at ) );
				self::log( $id, 'Relance notée à la main' );
				break;
			case 'sansrelance':
				self::set( 'prospects', $id, array( 'follow_skip' => 1 ) );
				self::log( $id, 'Pas de relance' );
				break;
			case 'retiree':
				self::set( 'prospects', $id, array( 'gone_at' => substr( $now, 0, 10 ) ) );
				self::log( $id, 'Maquette retirée du site' );
				break;
			case 'remise':
				self::set( 'prospects', $id, array( 'gone_at' => null ) );
				self::log( $id, 'Maquette remise en ligne' );
				break;
			default:
				throw new PX_Error( 'Action inconnue.' );
		}
	}

	/** Un refus arrête tout : plus de relance, maquette à retirer. */
	public static function refuse( int $id, string $at ): void {
		self::set( 'prospects', $id, array( 'refused_at' => $at, 'stage' => 'perdu', 'follow_skip' => 1, 'sched_at' => null, 'canceled' => self::one( $id )['sent_at'] ? 0 : 1 ) );
		self::log( $id, 'Refus : ne plus contacter' );
	}

	/** Sens d'une réponse, choisi ou confirmé à l'écran. */
	public static function classify( int $mid, string $class, bool $done = true ): void {
		$m = self::rows( 'SELECT * FROM ' . self::t( 'messages' ) . ' WHERE id=%d', array( $mid ) );
		if ( ! $m || ! isset( self::CLASSES[ $class ] ) ) {
			throw new PX_Error( 'Message ou choix inconnu.' );
		}
		$p = self::one( (int) $m[0]['prospect_id'] );
		self::set( 'messages', $mid, array( 'class' => $class, 'sure' => 1, 'done' => $done ? 1 : 0, 'kind' => 'absence' === $class ? 'absence' : 'reponse' ) );
		$low = in_array( $p['stage'], array( '', 'repondu', 'interesse', 'perdu' ), true );
		if ( 'refus' === $class ) {
			self::refuse( $p['id'], $m[0]['at'] );
		} elseif ( 'absence' === $class ) {
			$other = self::rows( 'SELECT id FROM ' . self::t( 'messages' ) . " WHERE prospect_id=%d AND kind='reponse'", array( $p['id'] ) );
			if ( ! $other && 'repondu' === $p['stage'] ) {
				self::set( 'prospects', $p['id'], array( 'stage' => '' ) );
			}
		} elseif ( $low ) {
			self::set( 'prospects', $p['id'], array( 'stage' => 'interesse' === $class ? 'interesse' : 'repondu', 'refused_at' => null ) );
		}
	}

	/** Réponse saisie à la main (téléphone, autre boîte). */
	public static function add_reply( int $id, array $d ): int {
		$p    = self::one( $id );
		$body = self::long( $d['body'] ?? '', 6000 );
		$c    = isset( self::CLASSES[ $d['class'] ?? '' ] ) ? $d['class'] : 'autre';
		if ( '' === $body ) {
			throw new PX_Error( 'Écrivez ce qui a été dit.' );
		}
		$mid = self::insert( 'messages', array( 'ukey' => md5( wp_generate_uuid4() ), 'prospect_id' => $id, 'kind' => 'reponse', 'box' => 'main', 'subject' => self::text( $d['subject'] ?? 'Échange noté à la main', 250 ), 'sender' => $p['email'], 'body' => $body, 'at' => self::when( $d['at'] ?? null ) ?: self::now(), 'done' => 1 ) );
		self::classify( $mid, $c );
		return $mid;
	}

	// ------------------------------------------------------------ import, sauvegarde
	/** Colonnes décrivant un prospect : un nouvel import les met à jour sans toucher au suivi. */
	const FACTS = array( 'name' => 150, 'site' => 300, 'city' => 80, 'sector' => 40, 'email' => 190, 'source_url' => 500, 'scores' => 40, 'mockup' => 300, 'slug' => 120, 'subject' => 250, 'contact' => 120, 'phone' => 30 );

	/** @return array{new:int,same:int,skip:int,kept:int} skip : adresses à ne plus contacter ou déjà connues sous un autre numéro ; kept : fiches dont une correction faite à la main est gardée. */
	public static function import( $d, bool $apply ): array {
		if ( ! is_array( $d ) || 'aurea-prospection' !== ( $d['app'] ?? '' ) || ! is_array( $d['prospects'] ?? null ) ) {
			throw new PX_Error( "Ce fichier n'est pas un import de prospection." );
		}
		if ( count( $d['prospects'] ) > 5000 ) {
			throw new PX_Error( 'Fichier trop grand (5000 prospects au maximum).' );
		}
		return self::tx( function () use ( $d, $apply ) {
			$have = array_column( self::rows( 'SELECT id,code,sent_at,email,edited,online,sched_at,subject,body,planned_at,refused_at FROM ' . self::t( 'prospects' ) ), null, 'code' );
			$n    = array( 'new' => 0, 'same' => 0, 'skip' => 0, 'kept' => 0 );
			$used = array_column( $have, 'code', 'email' );
			$stop = array_flip( self::stopped() );
			foreach ( $d['prospects'] as $x ) {
				$code = self::text( $x['code'] ?? '', 12 );
				if ( '' === $code || '' === self::text( $x['name'] ?? '', 150 ) || ! is_email( (string) ( $x['email'] ?? '' ) ) ) {
					throw new PX_Error( "Une ligne du fichier est incomplète (n° $code)." );
				}
				$r = array( 'lot' => (int) ( $x['lot'] ?? 0 ), 'score' => (int) ( $x['score'] ?? 0 ), 'online' => empty( $x['online'] ) ? 0 : 1, 'defects' => self::long( $x['defects'] ?? '' ), 'to_check' => self::long( $x['to_check'] ?? '' ), 'body' => self::long( $x['body'] ?? '' ), 'planned_at' => self::when( $x['planned_at'] ?? null ) );
				foreach ( self::FACTS as $k => $max ) {
					$r[ $k ] = self::text( $x[ $k ] ?? '', $max );
				}
				foreach ( array( 'site', 'source_url', 'mockup' ) as $k ) {
					$r[ $k ] = esc_url_raw( $r[ $k ], array( 'http', 'https' ) );
				}
				$r['email'] = strtolower( $r['email'] );
				$old        = $have[ $code ] ?? null;
				if ( isset( $stop[ hash( 'sha256', $r['email'] ) ] ) || ( isset( $used[ $r['email'] ] ) && (string) $used[ $r['email'] ] !== $code ) ) {
					$n['skip']++;
					continue;
				}
				$used[ $r['email'] ] = $code;
				$n[ $old ? 'same' : 'new' ]++;
				$hand = $old ? array_filter( explode( ',', $old['edited'] ) ) : array();
				if ( $hand ) {
					$n['kept']++;
				}
				if ( ! $apply ) {
					continue;
				}
				if ( $old ) {
					$r = array_diff_key( $r, array_flip( $hand ) ); // vos corrections passent avant le fichier
					$r['online'] = max( $r['online'], (int) $old['online'] ); // une maquette notée publiée le reste
					foreach ( array( 'contact', 'phone' ) as $k ) {
						if ( '' === ( $r[ $k ] ?? '' ) ) {
							unset( $r[ $k ] );
						}
					}
					if ( $old['sched_at'] && array_filter( array( 'subject', 'body', 'email', 'planned_at' ), function ( $k ) use ( $r, $old ) { return array_key_exists( $k, $r ) && (string) $r[ $k ] !== (string) $old[ $k ]; } ) ) {
						$r['sched_at'] = null;
					}
					if ( $old['sent_at'] ) { // ce qui est parti ne change plus
						unset( $r['email'], $r['subject'], $r['body'], $r['planned_at'], $r['sched_at'] );
					} elseif ( isset( $r['email'] ) && $old['email'] !== $r['email'] ) {
						$r += array( 'mx' => '', 'mx_at' => null );
					}
					self::set( 'prospects', (int) $old['id'], $r );
				} else {
					self::insert( 'prospects', $r + array( 'code' => $code, 'note' => '', 'follow_text' => '' ) );
				}
			}
			if ( $apply && is_array( $d['settings'] ?? null ) ) {
				$s = self::settings();
				self::save_settings( array_filter( array_intersect_key( $d['settings'], self::DEFAULTS ), function ( $v, $k ) use ( $s ) { return $s[ $k ] === self::DEFAULTS[ $k ]; }, ARRAY_FILTER_USE_BOTH ) );
			}
			return $n;
		} );
	}

	const TABLES = array( 'prospects', 'messages', 'visits', 'log', 'tests', 'places', 'dmarc', 'health' );

	/** Sauvegarde complète, sans aucun mot de passe. */
	public static function dump(): array {
		$out = array( 'app' => 'aurea-prospection-sauvegarde', 'schema' => self::SCHEMA, 'date' => self::now(), 'settings' => self::settings(), 'stop' => self::stopped() );
		foreach ( self::TABLES as $t ) {
			$out[ $t ] = self::rows( 'SELECT * FROM ' . self::t( $t ) );
		}
		return $out;
	}

	public static function restore( $d ): void {
		if ( ! is_array( $d ) || 'aurea-prospection-sauvegarde' !== ( $d['app'] ?? '' ) || ! is_array( $d['prospects'] ?? null ) ) {
			throw new PX_Error( "Ce fichier n'est pas une sauvegarde de prospection." );
		}
		self::tx( function () use ( $d ) {
			foreach ( self::TABLES as $t ) {
				$cols = array_flip( array_column( self::rows( 'SHOW COLUMNS FROM ' . self::t( $t ) ), 'Field' ) );
				self::run( 'DELETE FROM ' . self::t( $t ) );
				foreach ( (array) ( $d[ $t ] ?? array() ) as $r ) {
					$r = array_filter( array_intersect_key( (array) $r, $cols ), function ( $v ) { return null === $v || is_scalar( $v ); } );
					foreach ( array( 'site', 'source_url', 'mockup' ) as $k ) {
						if ( isset( $r[ $k ] ) ) {
							$r[ $k ] = esc_url_raw( (string) $r[ $k ], array( 'http', 'https' ) );
						}
					}
					self::insert( $t, $r );
				}
			}
		} );
		self::save_settings( array_intersect_key( (array) ( $d['settings'] ?? array() ), self::DEFAULTS ) );
		$stop = array_filter( (array) ( $d['stop'] ?? array() ), function ( $h ) { return is_string( $h ) && preg_match( '/^[0-9a-f]{64}$/', $h ); } );
		update_option( self::opt( 'stop' ), array_values( array_unique( array_merge( self::stopped(), $stop ) ) ), false ); // un refus n'est jamais oublié par une restauration
	}
}
