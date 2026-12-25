<?php
/**
 * Accès à l'application : session propre à /stats (elle n'ouvre pas WordPress) et Face ID (clé d'accès WebAuthn).
 * La première ouverture se fait avec le compte administrateur WordPress ; ensuite Face ID suffit.
 */
defined( 'ABSPATH' ) || exit;

class AV_Auth {

	const COOKIE = 'aurea_videos';

	private static ?array $cur = null;

	private static function sessions(): array {
		$s = (array) get_option( AV_Store::opt( 'sessions' ), array() );
		return array_filter( $s, function ( $x ) { return is_array( $x ) && $x['end'] > time(); } );
	}

	private static function store( array $s ): void {
		update_option( AV_Store::opt( 'sessions' ), $s, false );
	}

	public static function path(): string {
		return rtrim( (string) wp_parse_url( home_url(), PHP_URL_PATH ), '/' ) . '/' . AV_SLUG;
	}

	private static function cookie( string $v, int $end ): void {
		setcookie( self::COOKIE, $v, array( 'expires' => $end, 'path' => self::path(), 'secure' => is_ssl(), 'httponly' => true, 'samesite' => 'Strict' ) );
	}

	private static function device(): string {
		$u = (string) ( $_SERVER['HTTP_USER_AGENT'] ?? '' );
		foreach ( array( 'iPhone' => 'iPhone', 'iPad' => 'iPad', 'Android' => 'Android', 'Macintosh' => 'Mac', 'Windows' => 'Windows' ) as $k => $n ) {
			if ( false !== strpos( $u, $k ) ) {
				return $n;
			}
		}
		return 'Appareil';
	}

	public static function open( int $user, string $how ): void {
		$t   = bin2hex( random_bytes( 32 ) );
		$s   = self::sessions();
		$end = time() + AV_Store::settings()['days'] * DAY_IN_SECONDS;
		$k   = hash( 'sha256', $t );
		$s[ $k ] = array( 'user' => $user, 'end' => $end, 'since' => time(), 'seen' => time(), 'name' => self::device(), 'how' => $how );
		uasort( $s, function ( $a, $b ) { return $b['seen'] <=> $a['seen']; } );
		self::store( array_slice( $s, 0, 12, true ) );
		self::cookie( $t, $end );
		self::$cur = $s[ $k ] + array( 'key' => $k );
	}

	/** Session en cours, ou null. L'administrateur doit l'être encore au moment de la demande. */
	public static function current(): ?array {
		if ( self::$cur ) {
			return self::$cur;
		}
		$t = (string) ( $_COOKIE[ self::COOKIE ] ?? '' );
		if ( ! preg_match( '/^[0-9a-f]{64}$/', $t ) ) {
			return null;
		}
		$k = hash( 'sha256', $t );
		$s = self::sessions();
		if ( ! isset( $s[ $k ] ) || ! user_can( (int) $s[ $k ]['user'], AV_CAP ) ) {
			return null;
		}
		if ( time() - $s[ $k ]['seen'] > HOUR_IN_SECONDS ) { // chaque passage prolonge la session
			$s[ $k ]['seen'] = time();
			$s[ $k ]['end']  = time() + AV_Store::settings()['days'] * DAY_IN_SECONDS;
			self::store( $s );
			self::cookie( $t, $s[ $k ]['end'] );
		}
		return self::$cur = $s[ $k ] + array( 'key' => $k );
	}

	public static function close(): void {
		$c = self::current();
		if ( $c ) {
			self::revoke( substr( $c['key'], 0, 16 ) );
		}
		self::$cur = null;
		self::cookie( '', 1 );
	}

	public static function revoke( string $id ): void {
		self::store( array_filter( self::sessions(), function ( $k ) use ( $id ) { return substr( $k, 0, 16 ) !== $id; }, ARRAY_FILTER_USE_KEY ) );
	}

	public static function devices(): array {
		$me = self::current();
		$o  = array();
		foreach ( self::sessions() as $k => $x ) {
			$o[] = array( 'id' => substr( $k, 0, 16 ), 'name' => $x['name'], 'seen' => gmdate( 'Y-m-d H:i:s', $x['seen'] ), 'how' => $x['how'], 'me' => $me && $me['key'] === $k );
		}
		return $o;
	}

	// ------------------------------------------------------------ Face ID

	public static function b64( string $b ): string {
		return rtrim( strtr( base64_encode( $b ), '+/', '-_' ), '=' );
	}

	public static function unb64( $s ): string {
		$r = is_string( $s ) ? base64_decode( strtr( $s, '-_', '+/' ), true ) : false;
		if ( false === $r ) {
			throw new AV_Error( 'Réponse illisible.' );
		}
		return $r;
	}

	private static function rp(): string {
		return (string) wp_parse_url( home_url(), PHP_URL_HOST );
	}

	private static function origin(): string {
		$u = wp_parse_url( home_url() );
		return $u['scheme'] . '://' . $u['host'] . ( isset( $u['port'] ) ? ':' . $u['port'] : '' );
	}

	/** Défi à usage unique, valable cinq minutes. Il est signé : rien n'est écrit en base avant une vraie réponse. */
	private static function challenge( string $kind ): string {
		$b = pack( 'J', time() + 300 ) . random_bytes( 16 );
		return self::b64( $b . substr( hash_hmac( 'sha256', "$kind|$b", wp_salt( 'nonce' ), true ), 0, 16 ) );
	}

	private static function check_challenge( string $c, string $kind ): void {
		$r = self::unb64( $c );
		$b = substr( $r, 0, 24 );
		if ( 40 !== strlen( $r ) || ! hash_equals( substr( hash_hmac( 'sha256', "$kind|$b", wp_salt( 'nonce' ), true ), 0, 16 ), substr( $r, 24 ) ) || unpack( 'J', $b )[1] < time() ) {
			throw new AV_Error( 'La demande a expiré. Réessayez.' );
		}
		$k = 'av_c_' . md5( $r );
		if ( get_transient( $k ) ) {
			throw new AV_Error( 'La demande a déjà servi. Réessayez.' );
		}
		set_transient( $k, 1, 600 );
	}

	/** Vérifie l'origine, le défi et la présence d'un déverrouillage (Face ID, Touch ID ou code). */
	private static function check( array $d, string $type, string $kind ): array {
		$json = self::unb64( $d['client'] ?? '' );
		$c    = json_decode( $json, true );
		$auth = self::unb64( $d['auth'] ?? '' );
		if ( ! is_array( $c ) || ( $c['type'] ?? '' ) !== $type || ( $c['origin'] ?? '' ) !== self::origin() || ! empty( $c['crossOrigin'] ) ) {
			throw new AV_Error( 'Demande refusée.' );
		}
		self::check_challenge( (string) ( $c['challenge'] ?? '' ), $kind );
		if ( strlen( $auth ) < 37 || ! hash_equals( hash( 'sha256', self::rp(), true ), substr( $auth, 0, 32 ) ) || ( ord( $auth[32] ) & 5 ) !== 5 ) {
			throw new AV_Error( 'Déverrouillage non confirmé.' );
		}
		return array( $json, $auth );
	}

	private static function keys(): array {
		return (array) get_option( AV_Store::opt( 'passkeys' ), array() );
	}

	public static function has_key(): bool {
		return (bool) self::keys();
	}

	public static function register_options(): array {
		$u = get_userdata( self::current()['user'] );
		return array( 'challenge' => self::challenge( 'reg' ), 'rp' => array( 'id' => self::rp(), 'name' => 'Aurea Vidéos' ),
			'user' => array( 'id' => self::b64( hash_hmac( 'sha256', 'user|' . $u->ID, wp_salt( 'auth' ), true ) ), 'name' => 'Aurea Vidéos', 'displayName' => $u->display_name ),
			'exclude' => array_keys( self::keys() ) );
	}

	public static function register( array $d ): void {
		list( , $auth ) = self::check( $d, 'webauthn.create', 'reg' );
		$id  = self::unb64( $d['id'] ?? '' );
		$len = strlen( $auth ) > 55 ? unpack( 'n', substr( $auth, 53, 2 ) )[1] : 0;
		if ( ! ( ord( $auth[32] ) & 64 ) || ! $len || substr( $auth, 55, $len ) !== $id ) {
			throw new AV_Error( 'Clé d\'accès illisible.' );
		}
		$pem = "-----BEGIN PUBLIC KEY-----\n" . chunk_split( base64_encode( self::unb64( $d['key'] ?? '' ) ), 64, "\n" ) . "-----END PUBLIC KEY-----\n";
		$pk  = openssl_pkey_get_public( $pem );
		$det = $pk ? openssl_pkey_get_details( $pk ) : null;
		if ( ! $det || OPENSSL_KEYTYPE_EC !== $det['type'] || 'prime256v1' !== ( $det['ec']['curve_name'] ?? '' ) ) {
			throw new AV_Error( 'Ce type de clé n\'est pas accepté.' );
		}
		$k = self::keys();
		$k[ self::b64( $id ) ] = array( 'user' => self::current()['user'], 'pem' => $pem, 'n' => unpack( 'N', substr( $auth, 33, 4 ) )[1], 'name' => self::device(), 'since' => time() );
		update_option( AV_Store::opt( 'passkeys' ), $k, false );
	}

	public static function login_options(): array {
		return array( 'challenge' => self::challenge( 'log' ), 'rpId' => self::rp() );
	}

	public static function login( array $d ): void {
		self::slow();
		$k  = self::keys();
		$id = self::b64( self::unb64( $d['id'] ?? '' ) );
		if ( ! isset( $k[ $id ] ) ) {
			throw new AV_Error( 'Face ID n\'est pas activé pour cette application sur cet appareil.' );
		}
		list( $json, $auth ) = self::check( $d, 'webauthn.get', 'log' );
		if ( 1 !== openssl_verify( $auth . hash( 'sha256', $json, true ), self::unb64( $d['sig'] ?? '' ), $k[ $id ]['pem'], OPENSSL_ALGO_SHA256 ) ) {
			throw new AV_Error( 'Signature refusée.' );
		}
		$n = unpack( 'N', substr( $auth, 33, 4 ) )[1];
		if ( ( $n || $k[ $id ]['n'] ) && $n <= $k[ $id ]['n'] ) {
			throw new AV_Error( 'Clé d\'accès refusée : elle semble avoir été copiée.' );
		}
		if ( ! user_can( (int) $k[ $id ]['user'], AV_CAP ) ) {
			throw new AV_Error( 'Accès réservé.' );
		}
		$k[ $id ]['n'] = $n;
		update_option( AV_Store::opt( 'passkeys' ), $k, false );
		delete_transient( self::slow_key() );
		self::open( (int) $k[ $id ]['user'], 'Face ID' );
	}

	public static function passkeys(): array {
		$o = array();
		foreach ( self::keys() as $i => $k ) {
			$o[] = array( 'id' => $i, 'name' => $k['name'], 'since' => gmdate( 'Y-m-d H:i:s', $k['since'] ) );
		}
		return $o;
	}

	public static function drop_passkey( string $id ): void {
		$k = self::keys();
		unset( $k[ $id ] );
		update_option( AV_Store::opt( 'passkeys' ), $k, false );
	}

	private static function slow_key(): string {
		return 'av_l_' . md5( (string) ( $_SERVER['REMOTE_ADDR'] ?? '' ) );
	}

	/** Vingt essais par quart d'heure et par adresse. */
	private static function slow(): void {
		$n = (int) get_transient( self::slow_key() );
		if ( $n >= 20 ) {
			throw new AV_Error( 'Trop d\'essais. Réessayez dans un quart d\'heure.' );
		}
		set_transient( self::slow_key(), $n + 1, 900 );
	}
}
