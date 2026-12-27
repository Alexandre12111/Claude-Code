<?php
/**
 * Socle commun à Compta, Revenus et Investissements : adresse courte, installation sur le téléphone, connexion par Face ID, notifications.
 * Fichier source : wordpress/commun/socle.php, recopié par commun/copier.sh (AX_ y devient AC_, RV_ ou IV_). Chaque extension reste ainsi indépendante.
 */
defined( 'ABSPATH' ) || exit;

class AX_Socle_Error extends Exception {}

/** Adresse courte, manifeste, service en arrière plan du navigateur et API du socle. */
class AX_Socle {

	/** @var array slug, name, short, url et dir (dossier de l'extension), version, cap, page, types, alerts, count, undone (facultatif) */
	public static $c = array();

	public static function init( array $c ): void {
		self::$c = $c;
		add_action( 'init', array( __CLASS__, 'route' ), 1 );
		add_action( 'rest_api_init', array( __CLASS__, 'rest' ) );
		add_action( 'aurea_veille_' . $c['slug'], array( 'AX_Push', 'watch' ) );
		add_action( 'init', function () {
			if ( ! wp_next_scheduled( 'aurea_veille_' . self::$c['slug'] ) ) {
				wp_schedule_event( time() + 600, 'hourly', 'aurea_veille_' . self::$c['slug'] );
			}
		} );
	}

	public static function stop(): void {
		wp_clear_scheduled_hook( 'aurea_veille_' . self::$c['slug'] );
	}

	/** Adresse de l'application : aurea-media.fr/compta par exemple. */
	public static function url( string $end = '' ): string {
		return home_url( '/' . self::$c['slug'] . $end );
	}

	/** Adresse d'un fichier de l'application : elle change avec lui, l'appareil peut donc le garder. */
	public static function asset( string $f ): string {
		return self::$c['url'] . "assets/$f?v=" . self::$c['version'] . '-' . filemtime( self::$c['dir'] . "/assets/$f" );
	}

	/** Une extension de cache (WP Optimize par exemple) ajoute sinon un commentaire HTML après nos données, qui deviennent illisibles. */
	private static function raw(): void {
		while ( ob_get_level() && @ob_end_clean() ); // phpcs:ignore
	}

	private static function json( array $d, int $status = 200 ): void {
		self::raw();
		status_header( $status );
		header( 'Content-Type: application/json; charset=utf-8' );
		header( 'X-Content-Type-Options: nosniff' );
		echo wp_json_encode( $d );
		exit;
	}

	public static function route(): void {
		$path = trim( (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ), '/' );
		$base = trim( trim( (string) wp_parse_url( home_url(), PHP_URL_PATH ), '/' ) . '/' . self::$c['slug'], '/' );
		if ( $path !== $base && 0 !== strpos( $path, "$base/" ) ) {
			return;
		}
		$sub = substr( $path, strlen( $base ) + 1 );
		if ( ! in_array( (string) $sub, array( '', 'manifest.webmanifest', 'service', 'session' ), true ) ) {
			return;
		}
		defined( 'DONOTCACHEPAGE' ) || define( 'DONOTCACHEPAGE', true ); // une extension de cache ne doit jamais garder ces pages
		nocache_headers();
		if ( 'manifest.webmanifest' === $sub ) {
			self::manifest();
		}
		if ( 'service' === $sub ) {
			self::service();
		}
		$ok = is_user_logged_in() && current_user_can( self::$c['cap'] );
		if ( 'session' === $sub ) { // jeton de sécurité renouvelé quand l'application est restée ouverte longtemps
			self::json( $ok ? array( 'nonce' => wp_create_nonce( 'wp_rest' ) ) : array( 'nonce' => null ), $ok ? 200 : 401 );
		}
		if ( $ok ) {
			call_user_func( self::$c['page'] );
			exit;
		}
		if ( is_user_logged_in() ) {
			wp_die( 'Accès réservé.', 403 );
		}
		if ( AX_Passkey::exists() ) {
			AX_Passkey::page();
		}
		wp_safe_redirect( wp_login_url( self::url() ) );
		exit;
	}

	private static function manifest(): void {
		$icon = function ( $s ) { return array( 'src' => self::$c['url'] . "assets/icon-$s.png", 'sizes' => "{$s}x$s", 'type' => 'image/png' ); };
		self::raw();
		header( 'Content-Type: application/manifest+json' );
		echo wp_json_encode( array( 'id' => self::url(), 'name' => self::$c['name'], 'short_name' => self::$c['short'], 'start_url' => self::url(), 'scope' => home_url( '/' ), 'display' => 'standalone',
			'background_color' => '#0b0b0e', 'theme_color' => '#0b0b0e', 'lang' => 'fr', 'icons' => array( $icon( 192 ), $icon( 512 ) ) ), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
		exit;
	}

	/**
	 * Service du navigateur : garde les fichiers de l'application sur l'appareil (jamais les montants ni les pages), affiche les notifications.
	 */
	private static function service(): void {
		self::raw();
		header( 'Content-Type: application/javascript; charset=utf-8' );
		header( 'Service-Worker-Allowed: ' . ( wp_parse_url( home_url( '/' ), PHP_URL_PATH ) ?: '/' ) );
		$v = wp_json_encode( array( 'cache' => 'aurea-' . self::$c['slug'] . '-' . self::$c['version'], 'family' => 'aurea-' . self::$c['slug'] . '-', 'assets' => self::$c['url'] . 'assets/', 'home' => self::url(),
			'name' => self::$c['name'], 'icon' => self::$c['url'] . 'assets/icon-192.png' ), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
		echo "const C = $v;\n" . <<<'JS'
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith(C.family) && k !== C.cache).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(C.assets)) return;
  e.respondWith((async () => {
    const c = await caches.open(C.cache), hit = await c.match(e.request); if (hit) return hit;
    const r = await fetch(e.request);
    if (r.status === 200) { const path = new URL(e.request.url).pathname, copy = r.clone(); e.waitUntil(c.keys().then((l) => Promise.all(l.filter((k) => new URL(k.url).pathname === path).map((k) => c.delete(k)))).then(() => c.put(e.request, copy))); }
    return r;
  })());
});
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data.json(); } catch (x) { /* message illisible : notification générale */ }
  const badge = Number.isInteger(d.count) && self.navigator.setAppBadge ? (d.count ? self.navigator.setAppBadge(d.count) : self.navigator.clearAppBadge()).catch(() => {}) : null;
  e.waitUntil(Promise.all([self.registration.showNotification(d.title || C.name, { body: d.body || "", icon: C.icon, badge: C.icon, lang: "fr", tag: d.tag || "aurea", data: { hash: d.hash || "#/" } }), badge]));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close(); const hash = (e.notification.data || {}).hash || "#/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((l) => {
    const w = l.find((x) => x.url.split(/[?#]/)[0].replace(/\/$/, "") === C.home); if (!w) return self.clients.openWindow(C.home + hash);
    w.postMessage({ hash }); return w.focus();
  }));
});
JS;
		exit;
	}

	// ------------------------------------------------------------ API
	public static function rest(): void {
		$ns  = 'aurea-socle-' . self::$c['slug'] . '/v1';
		$own = function () { return current_user_can( self::$c['cap'] ); };
		$all = '__return_true'; // connexion : la signature de l'appareil est la preuve
		foreach ( array(
			array( 'GET', '/state', $own, array( __CLASS__, 'state' ) ),
			array( 'POST', '/passkeys', $own, function ( $q ) { return AX_Passkey::register( (array) $q->get_json_params() ); } ),
			array( 'DELETE', '/passkeys/(?P<id>[\w-]+)', $own, function ( $q ) { return AX_Passkey::remove( (string) $q['id'] ); } ),
			array( 'GET', '/challenge', $all, function () { return AX_Passkey::login_options(); } ),
			array( 'POST', '/login', $all, function ( $q ) { return AX_Passkey::login( (array) $q->get_json_params() ); } ),
			array( 'GET', '/logos', $own, array( 'AX_Logos', 'all' ) ),
			array( 'POST', '/logos', $own, function ( $q ) { return AX_Logos::save( (array) $q->get_json_params() ); } ),
			array( 'POST', '/logos/auto', $own, function ( $q ) { return AX_Logos::auto( (array) ( $q->get_json_params()['doms'] ?? array() ) ); } ),
			array( 'POST', '/undo', $own, function ( $q ) { return AX_Undo::undo( (array) ( $q->get_json_params()['tokens'] ?? array() ) ); } ),
			array( 'POST', '/push', $own, function ( $q ) { return AX_Push::subscribe( (array) $q->get_json_params() ); } ),
			array( 'POST', '/push/stop', $own, function ( $q ) { return AX_Push::unsubscribe( (string) ( $q->get_json_params()['endpoint'] ?? '' ) ); } ),
			array( 'POST', '/push/types', $own, function ( $q ) { return AX_Push::save_types( (array) $q->get_json_params() ); } ),
			array( 'POST', '/push/test', $own, function ( $q ) { return AX_Push::test( (string) ( $q->get_json_params()['endpoint'] ?? '' ) ); } ),
		) as $r ) {
			register_rest_route( $ns, $r[1], array( 'methods' => $r[0], 'permission_callback' => $r[2], 'callback' => function ( $q ) use ( $r ) {
				nocache_headers();
				try {
					return rest_ensure_response( call_user_func( $r[3], $q ) );
				} catch ( AX_Socle_Error $e ) {
					return new WP_Error( 'socle', $e->getMessage(), array( 'status' => 400 ) );
				}
			} ) );
		}
	}

	public static function state(): array {
		return array( 'passkeys' => AX_Passkey::mine(), 'register' => AX_Passkey::register_options(), 'push' => AX_Push::state() );
	}

	/** Réglages du socle transmis à la page. */
	public static function config(): array {
		return array( 'slug' => self::$c['slug'], 'name' => self::$c['name'], 'home' => self::url(), 'api' => esc_url_raw( rest_url( 'aurea-socle-' . self::$c['slug'] . '/v1' ) ), 'scope' => (string) wp_parse_url( self::url(), PHP_URL_PATH ),
			'key' => AX_Push::public_key(), 'icon' => self::$c['url'] . 'assets/icon-192.png', 'logos' => AX_Logos::version() );
	}

	public static function b64( string $s ): string {
		return rtrim( strtr( base64_encode( $s ), '+/', '-_' ), '=' );
	}

	public static function unb64( $s ): string {
		$r = is_string( $s ) ? base64_decode( strtr( $s, '-_', '+/' ), true ) : false;
		if ( false === $r ) {
			throw new AX_Socle_Error( 'Donnée illisible.' );
		}
		return $r;
	}

	/** Clé publique P-256 brute (65 octets) au format lu par OpenSSL. */
	public static function pem( string $point ): string {
		return "-----BEGIN PUBLIC KEY-----\n" . chunk_split( base64_encode( hex2bin( '3059301306072a8648ce3d020106082a8648ce3d030107034200' ) . $point ), 64, "\n" ) . "-----END PUBLIC KEY-----\n";
	}

	public static function device_name(): string {
		$a = (string) ( $_SERVER['HTTP_USER_AGENT'] ?? '' );
		foreach ( array( 'iPhone' => 'iPhone', 'iPad' => 'iPad', 'Android' => 'Android', 'Macintosh' => 'Mac', 'Windows' => 'PC Windows', 'Linux' => 'PC Linux' ) as $k => $n ) {
			if ( false !== strpos( $a, $k ) ) {
				return $n;
			}
		}
		return 'Appareil';
	}
}

/**
 * Connexion par clé d'accès (WebAuthn) : Face ID, Touch ID ou Windows Hello. Le site ne garde qu'une clé publique,
 * inutilisable pour se connecter ; le visage et la clé secrète ne quittent jamais l'appareil. Une clé vaut pour toutes les applications.
 */
class AX_Passkey {

	const META = '_aurea_passkeys';
	const LIFE = 300;

	public static function exists(): bool {
		return (bool) get_option( 'aurea_passkeys' );
	}

	private static function host(): string {
		return preg_replace( '/^www\./', '', strtolower( (string) wp_parse_url( home_url(), PHP_URL_HOST ) ) );
	}

	/** Défi signé par le site, valable cinq minutes : rien n'est écrit en base tant que la réponse n'est pas prouvée. */
	private static function challenge( string $use ): string {
		$b = pack( 'J', time() ) . random_bytes( 16 );
		return AX_Socle::b64( $b . substr( hash_hmac( 'sha256', "$b|$use", wp_salt( 'secure_auth' ), true ), 0, 24 ) );
	}

	private static function check_challenge( string $c, string $use ): void {
		$b    = AX_Socle::unb64( $c );
		$head = substr( $b, 0, 24 );
		if ( 48 !== strlen( $b ) || ! hash_equals( substr( hash_hmac( 'sha256', "$head|$use", wp_salt( 'secure_auth' ), true ), 0, 24 ), substr( $b, 24 ) ) ) {
			throw new AX_Socle_Error( 'Demande de connexion inconnue.' );
		}
		if ( abs( time() - unpack( 'J', substr( $head, 0, 8 ) )[1] ) > self::LIFE || get_transient( 'aurea_defi_' . md5( $c ) ) ) {
			throw new AX_Socle_Error( 'Demande de connexion expirée, réessayez.' );
		}
	}

	private static function burn( string $c ): void {
		set_transient( 'aurea_defi_' . md5( $c ), 1, 2 * self::LIFE );
	}

	private static function list_of( int $user ): array {
		return array_filter( (array) get_user_meta( $user, self::META, true ) );
	}

	private static function store( int $user, array $l ): void {
		update_user_meta( $user, self::META, array_values( $l ) );
		update_option( 'aurea_passkeys', count( get_users( array( 'meta_key' => self::META, 'meta_value' => 'a:0:{}', 'meta_compare' => '!=', 'fields' => 'ID' ) ) ), true );
	}

	public static function mine(): array {
		return array_map( function ( $k ) { return array( 'id' => $k['id'], 'name' => $k['name'], 'created' => $k['created'], 'used' => $k['used'] ); }, self::list_of( get_current_user_id() ) );
	}

	public static function register_options(): array {
		$u = wp_get_current_user();
		return array( 'challenge' => self::challenge( 'ajout:' . $u->ID ), 'rp' => array( 'id' => self::host(), 'name' => 'Aurea Media' ),
			'user' => array( 'id' => AX_Socle::b64( hash_hmac( 'sha256', 'aurea' . $u->ID, wp_salt( 'secure_auth' ), true ) ), 'name' => $u->user_login, 'displayName' => $u->display_name ),
			'pubKeyCredParams' => array( array( 'type' => 'public-key', 'alg' => -7 ), array( 'type' => 'public-key', 'alg' => -257 ) ),
			'authenticatorSelection' => array( 'residentKey' => 'required', 'requireResidentKey' => true, 'userVerification' => 'required' ), 'attestation' => 'none', 'timeout' => 120000,
			'excludeCredentials' => array_map( function ( $k ) { return array( 'type' => 'public-key', 'id' => $k['id'] ); }, self::list_of( $u->ID ) ) );
	}

	public static function login_options(): array {
		return array( 'challenge' => self::challenge( 'connexion' ), 'rpId' => self::host(), 'userVerification' => 'required', 'timeout' => 120000 );
	}

	/** Contrôle ce que le navigateur a signé : nature de la demande, défi et adresse du site. */
	private static function client( string $json, string $type, string $use ): void {
		$c = json_decode( $json, true );
		if ( ! is_array( $c ) || ( $c['type'] ?? '' ) !== $type || ! empty( $c['crossOrigin'] ) ) {
			throw new AX_Socle_Error( 'Réponse incorrecte.' );
		}
		self::check_challenge( (string) ( $c['challenge'] ?? '' ), $use );
		$o    = wp_parse_url( (string) ( $c['origin'] ?? '' ) );
		$host = strtolower( $o['host'] ?? '' );
		$safe = 'https' === ( $o['scheme'] ?? '' ) || 'localhost' === $host;
		if ( ! $safe || ( isset( $o['port'] ) && 'localhost' !== $host ) || ! in_array( $host, array( self::host(), 'www.' . self::host() ), true ) ) {
			throw new AX_Socle_Error( "Cette demande ne vient pas du bon site." );
		}
		self::burn( (string) $c['challenge'] );
	}

	/** @return array [compteur, reste des données] après contrôle du site et de la présence vérifiée de la personne. */
	private static function auth_data( string $d ): array {
		if ( strlen( $d ) < 37 || ! hash_equals( hash( 'sha256', self::host(), true ), substr( $d, 0, 32 ) ) ) {
			throw new AX_Socle_Error( "Cette clé n'est pas celle de ce site." );
		}
		$f = ord( $d[32] );
		if ( ( $f & 5 ) !== 5 ) {
			throw new AX_Socle_Error( "L'appareil n'a pas vérifié votre identité." );
		}
		return array( unpack( 'N', substr( $d, 33, 4 ) )[1], $f & 64 ? substr( $d, 37 ) : '' );
	}

	public static function register( array $d ): array {
		$user = get_current_user_id();
		self::client( AX_Socle::unb64( $d['client'] ?? '' ), 'webauthn.create', 'ajout:' . $user );
		$obj                 = AX_Socle::unb64( $d['attestation'] ?? '' );
		$i                   = 0;
		$att                 = self::cbor( $obj, $i );
		list( $n, $rest )    = self::auth_data( is_array( $att ) && is_string( $att['authData'] ?? null ) ? $att['authData'] : '' );
		$len                 = strlen( $rest ) > 18 ? unpack( 'n', substr( $rest, 16, 2 ) )[1] : 0;
		$id                  = substr( $rest, 18, $len );
		$i                   = 18 + $len;
		if ( ! $len || $len > 1023 || strlen( $id ) !== $len || strlen( $rest ) <= $i ) {
			throw new AX_Socle_Error( "La clé de l'appareil est illisible." );
		}
		$pem = self::public_key( self::cbor( $rest, $i ) );
		$l   = self::list_of( $user );
		$b   = AX_Socle::b64( $id );
		if ( count( $l ) >= 10 ) {
			throw new AX_Socle_Error( 'Dix appareils sont déjà enregistrés : retirez en un.' );
		}
		if ( self::find( $b ) ) {
			throw new AX_Socle_Error( 'Cet appareil est déjà enregistré.' );
		}
		$l[] = array( 'id' => $b, 'pem' => $pem, 'count' => $n, 'name' => AX_Socle::device_name(), 'created' => current_time( 'Y-m-d' ), 'used' => null );
		self::store( $user, $l );
		$u = wp_get_current_user();
		wp_mail( $u->user_email, '[Aurea] Connexion rapide activée', "Bonjour,\n\nLa connexion par Face ID, Touch ID ou Windows Hello vient d'être activée depuis : " . AX_Socle::device_name() . ".\n\nSi ce n'est pas vous, ouvrez les réglages de l'application pour retirer cet appareil, puis changez votre mot de passe WordPress.\n\n" . AX_Socle::url() . "\n" );
		return array( 'passkeys' => self::mine() );
	}

	public static function remove( string $id ): array {
		$user = get_current_user_id();
		self::store( $user, array_filter( self::list_of( $user ), function ( $k ) use ( $id ) { return $k['id'] !== $id; } ) );
		return array( 'passkeys' => self::mine() );
	}

	/** @return array|null [utilisateur, clé] */
	private static function find( string $id ): ?array {
		foreach ( get_users( array( 'meta_key' => self::META, 'fields' => 'ID' ) ) as $u ) {
			foreach ( self::list_of( (int) $u ) as $k ) {
				if ( hash_equals( $k['id'], $id ) ) {
					return array( (int) $u, $k );
				}
			}
		}
		return null;
	}

	public static function login( array $d ): array {
		$json = AX_Socle::unb64( $d['client'] ?? '' );
		$data = AX_Socle::unb64( $d['data'] ?? '' );
		$hit  = self::find( (string) ( $d['id'] ?? '' ) );
		if ( ! $hit || ! user_can( $hit[0], AX_Socle::$c['cap'] ) ) {
			throw new AX_Socle_Error( "Cet appareil n'est pas reconnu : utilisez votre mot de passe." );
		}
		list( $user, $key ) = $hit;
		list( $n )          = self::auth_data( $data );
		if ( 1 !== openssl_verify( $data . hash( 'sha256', $json, true ), AX_Socle::unb64( $d['signature'] ?? '' ), $key['pem'], OPENSSL_ALGO_SHA256 ) ) {
			throw new AX_Socle_Error( 'Signature refusée : utilisez votre mot de passe.' );
		}
		self::client( $json, 'webauthn.get', 'connexion' );
		if ( ( $n || $key['count'] ) && $n <= $key['count'] ) { // compteur qui recule : clé peut être copiée
			throw new AX_Socle_Error( 'Clé refusée par sécurité : utilisez votre mot de passe.' );
		}
		self::store( $user, array_map( function ( $k ) use ( $key, $n ) { return $k['id'] === $key['id'] ? array( 'count' => $n, 'used' => current_time( 'Y-m-d' ) ) + $k : $k; }, self::list_of( $user ) ) );
		$u = get_userdata( $user );
		wp_set_current_user( $user );
		wp_set_auth_cookie( $user, true );
		do_action( 'wp_login', $u->user_login, $u );
		return array( 'ok' => true );
	}

	/** Lecture CBOR, limitée à ce qu'un appareil envoie. */
	private static function cbor( string $s, int &$i, int $depth = 0 ) {
		$take = function ( int $n ) use ( $s, &$i ) {
			if ( $n < 0 || $i + $n > strlen( $s ) ) {
				throw new AX_Socle_Error( "La clé de l'appareil est illisible." );
			}
			$i += $n;
			return substr( $s, $i - $n, $n );
		};
		if ( $depth > 8 ) {
			throw new AX_Socle_Error( "La clé de l'appareil est illisible." );
		}
		$b = ord( $take( 1 ) );
		$t = $b >> 5;
		$n = $b & 31;
		if ( 24 === $n ) {
			$n = ord( $take( 1 ) );
		} elseif ( 25 === $n ) {
			$n = unpack( 'n', $take( 2 ) )[1];
		} elseif ( 26 === $n ) {
			$n = unpack( 'N', $take( 4 ) )[1];
		} elseif ( $n > 26 ) {
			throw new AX_Socle_Error( "La clé de l'appareil est illisible." );
		}
		switch ( $t ) {
			case 0: return $n;
			case 1: return -1 - $n;
			case 2: case 3: return $take( $n );
			case 4: case 5:
				$out = array();
				for ( $k = 0; $k < $n; $k++ ) {
					$key = 5 === $t ? self::cbor( $s, $i, $depth + 1 ) : $k;
					if ( ! is_int( $key ) && ! is_string( $key ) ) {
						throw new AX_Socle_Error( "La clé de l'appareil est illisible." );
					}
					$out[ $key ] = self::cbor( $s, $i, $depth + 1 );
				}
				return $out;
			case 6: return self::cbor( $s, $i, $depth + 1 );
			default: return 21 === $n;
		}
	}

	/** Clé publique de l'appareil (P-256 ou RSA) au format lu par OpenSSL. */
	private static function public_key( $k ): string {
		$k = is_array( $k ) ? $k : array();
		$s = function ( $i ) use ( $k ) { return is_string( $k[ $i ] ?? null ) ? $k[ $i ] : ''; };
		if ( 2 === ( $k[1] ?? 0 ) && -7 === ( $k[3] ?? 0 ) && 1 === ( $k[-1] ?? 0 ) && 32 === strlen( $s( -2 ) ) && 32 === strlen( $s( -3 ) ) ) {
			$pem = AX_Socle::pem( "\x04" . $s( -2 ) . $s( -3 ) );
		} elseif ( 3 === ( $k[1] ?? 0 ) && -257 === ( $k[3] ?? 0 ) && strlen( $s( -1 ) ) >= 256 && strlen( $s( -1 ) ) <= 512 && '' !== $s( -2 ) ) {
			$der = function ( int $tag, string $v ) {
				$n = strlen( $v );
				return chr( $tag ) . ( $n < 128 ? chr( $n ) : ( $n < 256 ? "\x81" . chr( $n ) : "\x82" . pack( 'n', $n ) ) ) . $v;
			};
			$int = function ( string $v ) use ( $der ) { $v = ltrim( $v, "\0" ); return $der( 2, ( ord( $v[0] ?? "\0" ) > 127 ? "\0" : '' ) . $v ); };
			$pem = "-----BEGIN PUBLIC KEY-----\n" . chunk_split( base64_encode( $der( 48, hex2bin( '300d06092a864886f70d0101010500' ) . $der( 3, "\0" . $der( 48, $int( $s( -1 ) ) . $int( $s( -2 ) ) ) ) ) ), 64, "\n" ) . "-----END PUBLIC KEY-----\n";
		} else {
			throw new AX_Socle_Error( "Ce type de clé n'est pas pris en charge." );
		}
		if ( ! openssl_pkey_get_public( $pem ) ) {
			throw new AX_Socle_Error( "La clé de l'appareil est refusée." );
		}
		return $pem;
	}

	/** Page de connexion : un geste, ou le mot de passe WordPress habituel. */
	public static function page(): void {
		header( 'X-Frame-Options: DENY' );
		$c = AX_Socle::$c;
		$f = function ( $n ) { return esc_url( AX_Socle::asset( $n ) ); };
		?><!doctype html>
<html lang="fr" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title><?php echo esc_html( $c['name'] ); ?></title>
<link rel="icon" href="<?php echo $f( 'icon-192.png' ); ?>">
<link rel="manifest" href="<?php echo esc_url( AX_Socle::url( '/manifest.webmanifest' ) ); ?>">
<link rel="apple-touch-icon" href="<?php echo $f( 'icon-180.png' ); ?>">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="<?php echo esc_attr( $c['short'] ); ?>">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="theme-color" content="#0b0b0e">
<script src="<?php echo $f( 'theme.js' ); ?>"></script>
<link rel="stylesheet" href="<?php echo $f( 'app.css' ); ?>">
</head>
<body class="login-page">
<main class="login">
  <img src="<?php echo $f( 'icon-192.png' ); ?>" alt="" width="88" height="88">
  <h1><?php echo esc_html( $c['name'] ); ?></h1>
  <p class="muted" id="msg" role="status">Votre visage, votre empreinte ou le code de votre appareil suffit.</p>
  <button class="primary" id="go"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9.5v1M15 9.5v1M12 9.5v3l-1 .8M9 15.5c1.8 1.4 4.2 1.4 6 0"/></svg><span>Se connecter</span></button>
  <a class="btn ghost" href="<?php echo esc_url( wp_login_url( AX_Socle::url() ) ); ?>">Utiliser mon mot de passe</a>
</main>
<script>
(() => {
  const API = <?php echo wp_json_encode( esc_url_raw( rest_url( 'aurea-socle-' . $c['slug'] . '/v1' ) ) ); ?>; let opt = <?php echo wp_json_encode( self::login_options() ); ?>, at = Date.now(), busy = false;
  const un = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const msg = document.getElementById("msg"), go = document.getElementById("go"), label = go.querySelector("span"), phone = /iPhone|iPad/.test(navigator.userAgent); if (phone) label.textContent = "Se connecter avec Face ID";
  if (!window.PublicKeyCredential) { go.hidden = true; msg.textContent = "Ce navigateur ne gère pas la connexion rapide : utilisez votre mot de passe."; return; }
  const refresh = () => fetch(API + "/challenge").then((r) => r.json()).then((o) => { opt = o; at = Date.now(); }); setInterval(() => { if (!document.hidden) refresh().catch(() => {}); }, 200000);
  async function run(auto) {
    if (busy) return; busy = true; go.disabled = true;
    try {
      if (Date.now() - at > 240000) await refresh();
      const c = await navigator.credentials.get({ publicKey: { ...opt, challenge: un(opt.challenge) } }); msg.textContent = "Ouverture…";
      const r = await fetch(API + "/login", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id, client: b64(c.response.clientDataJSON), data: b64(c.response.authenticatorData), signature: b64(c.response.signature) }) });
      const j = await r.json().catch(() => ({})); if (!r.ok || !j.ok) throw new Error(j.message || "Connexion impossible pour le moment : utilisez votre mot de passe."); try { localStorage.setItem("aurea-cle", "1"); } catch (e) { /* stockage bloqué */ }
      location.reload();
    } catch (e) { busy = false; go.disabled = false; refresh().catch(() => {}); if (!auto) msg.textContent = e.name === "NotAllowedError" ? "Connexion annulée. Réessayez, ou utilisez votre mot de passe." : e.message; }
  }
  go.onclick = () => run(false); let used = false; try { used = localStorage.getItem("aurea-cle") === "1"; } catch (e) { /* stockage bloqué */ } if (used) run(true);
})();
</script>
</body>
</html>
		<?php
		exit;
	}
}

/**
 * Notifications (Web Push), sans service tiers ajouté : le message est chiffré pour l'appareil, puis remis au service du système (Apple, Google, Mozilla, Microsoft).
 * Aucun montant n'est écrit dans une notification : elle peut s'afficher sur un écran verrouillé.
 */
class AX_Push {

	const HOSTS = '/(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/';

	private static function get(): array {
		return array_merge( array( 'keys' => null, 'devices' => array(), 'types' => array(), 'seen' => array() ), (array) get_option( 'aurea_push_' . AX_Socle::$c['slug'], array() ) );
	}

	private static function set( array $o ): void {
		update_option( 'aurea_push_' . AX_Socle::$c['slug'], $o, false );
	}

	/** Point public d'une clé P-256, sur 65 octets. */
	private static function point( $key ): string {
		$d = openssl_pkey_get_details( $key )['ec'];
		return "\x04" . str_pad( $d['x'], 32, "\0", STR_PAD_LEFT ) . str_pad( $d['y'], 32, "\0", STR_PAD_LEFT );
	}

	private static function new_key() {
		return openssl_pkey_new( array( 'private_key_type' => OPENSSL_KEYTYPE_EC, 'curve_name' => 'prime256v1' ) );
	}

	/** Identité du site auprès des services de notification, créée une seule fois. Vide si l'hébergement ne le permet pas. */
	public static function public_key(): string {
		$o = self::get();
		if ( ! $o['keys'] ) {
			$k = function_exists( 'openssl_pkey_derive' ) ? self::new_key() : false;
			if ( ! $k || ! openssl_pkey_export( $k, $pem ) ) {
				return '';
			}
			$o['keys'] = array( 'private' => $pem, 'public' => AX_Socle::b64( self::point( $k ) ) );
			self::set( $o );
		}
		return $o['keys']['public'];
	}

	public static function types(): array {
		$o = self::get();
		$r = array();
		foreach ( AX_Socle::$c['types'] as $k => $t ) {
			$r[ $k ] = array( 'label' => $t[0], 'hint' => $t[1] ?? '', 'on' => (bool) ( $o['types'][ $k ] ?? true ) );
		}
		return $r;
	}

	public static function state(): array {
		return array( 'key' => self::public_key(), 'types' => self::types(), 'devices' => array_map( function ( $d ) { return array( 'endpoint' => $d['endpoint'], 'name' => $d['name'], 'created' => $d['created'], 'error' => $d['error'] ?? '' ); }, self::get()['devices'] ) );
	}

	private static function check_host( string $url ): void {
		$p = wp_parse_url( $url );
		$h = strtolower( $p['host'] ?? '' );
		if ( in_array( $h, (array) apply_filters( 'aurea_push_hotes', array() ), true ) ) {
			return;
		}
		if ( 'https' !== ( $p['scheme'] ?? '' ) || isset( $p['port'] ) || isset( $p['user'] ) || ! preg_match( self::HOSTS, $h ) ) {
			throw new AX_Socle_Error( "Ce service de notification n'est pas pris en charge." );
		}
	}

	public static function subscribe( array $d ): array {
		$e = (string) ( $d['endpoint'] ?? '' );
		self::check_host( $e );
		$p = AX_Socle::unb64( $d['p256dh'] ?? '' );
		$a = AX_Socle::unb64( $d['auth'] ?? '' );
		if ( strlen( $e ) > 1000 || 65 !== strlen( $p ) || "\x04" !== $p[0] || 16 !== strlen( $a ) || ! openssl_pkey_get_public( AX_Socle::pem( $p ) ) ) {
			throw new AX_Socle_Error( 'Abonnement illisible.' );
		}
		self::public_key();
		$o   = self::get();
		$new = ! in_array( $e, array_column( $o['devices'], 'endpoint' ), true );
		$l   = array_filter( $o['devices'], function ( $x ) use ( $e ) { return $x['endpoint'] !== $e; } );
		$l[] = array( 'endpoint' => $e, 'p256dh' => AX_Socle::b64( $p ), 'auth' => AX_Socle::b64( $a ), 'name' => AX_Socle::device_name(), 'created' => current_time( 'Y-m-d' ), 'user' => get_current_user_id() );
		$o['devices'] = array_slice( array_values( $l ), -8 );
		self::set( $o );
		if ( $new ) {
			self::send( array( 'title' => 'Notifications activées', 'body' => 'Vous serez prévenu ici, sans aucun montant affiché.', 'tag' => 'bienvenue' ), $e );
		}
		return self::state();
	}

	public static function unsubscribe( string $endpoint ): array {
		$o            = self::get();
		$o['devices'] = array_values( array_filter( $o['devices'], function ( $x ) use ( $endpoint ) { return $x['endpoint'] !== $endpoint; } ) );
		self::set( $o );
		return self::state();
	}

	public static function save_types( array $d ): array {
		$o = self::get();
		foreach ( array_keys( AX_Socle::$c['types'] ) as $k ) {
			if ( isset( $d[ $k ] ) ) {
				$o['types'][ $k ] = (bool) $d[ $k ];
			}
		}
		self::set( $o );
		return self::state();
	}

	public static function test( string $endpoint ): array {
		$r = self::send( array( 'title' => 'Essai réussi', 'body' => AX_Socle::$c['name'] . ' peut vous prévenir sur cet appareil.', 'tag' => 'essai' ), $endpoint ?: null );
		if ( ! $r['sent'] ) {
			throw new AX_Socle_Error( "La notification n'est pas partie" . ( $r['error'] ? " : {$r['error']}" : ' : aucun appareil inscrit.' ) );
		}
		return $r;
	}

	/** Passage régulier : ce qui mérite d'être signalé et ne l'a pas encore été, en une seule notification, en journée. */
	public static function watch(): void {
		$o = self::get();
		$h = (int) current_time( 'G' );
		if ( ! $o['devices'] || $h < 8 || $h >= 21 ) {
			return;
		}
		try {
			$on = array_filter( self::types(), function ( $t ) { return $t['on']; } );
			$l  = array_values( array_filter( call_user_func( AX_Socle::$c['alerts'] ), function ( $a ) use ( $on, $o ) { return isset( $on[ $a['type'] ] ) && empty( $o['seen'][ $a['key'] ] ); } ) );
			if ( ! $l ) {
				return;
			}
			$one = 1 === count( $l );
			$r   = self::send( array( 'title' => $one ? $l[0]['title'] : count( $l ) . ' points à voir', 'body' => $one ? $l[0]['body'] : implode( "\n", array_slice( array_column( $l, 'title' ), 0, 4 ) ),
				'hash' => $one ? $l[0]['hash'] : '#/', 'tag' => $one ? $l[0]['type'] : 'points', 'count' => (int) call_user_func( AX_Socle::$c['count'] ) ) );
			if ( $r['sent'] ) {
				$o     = self::get(); // l'envoi a pu retirer un appareil
				$today = current_time( 'Y-m-d' );
				foreach ( $l as $a ) {
					$o['seen'][ $a['key'] ] = $today;
				}
				$o['seen'] = array_filter( $o['seen'], function ( $d ) { return $d > gmdate( 'Y-m-d', time() - 400 * DAY_IN_SECONDS ); } );
				self::set( $o );
			}
		} catch ( Throwable $e ) {
			error_log( AX_Socle::$c['name'] . ', notifications : ' . $e->getMessage() );
		}
	}

	// ------------------------------------------------------------ envoi
	/** Chiffrement du message pour un seul appareil (RFC 8291, aes128gcm). */
	public static function encrypt( string $text, string $p256dh, string $auth ): string {
		$k    = self::new_key();
		$pub  = self::point( $k );
		$ikm  = hash_hkdf( 'sha256', openssl_pkey_derive( openssl_pkey_get_public( AX_Socle::pem( $p256dh ) ), $k, 32 ), 32, "WebPush: info\0" . $p256dh . $pub, $auth );
		$salt = random_bytes( 16 );
		$enc  = openssl_encrypt( $text . "\x02", 'aes-128-gcm', hash_hkdf( 'sha256', $ikm, 16, "Content-Encoding: aes128gcm\0", $salt ), OPENSSL_RAW_DATA, hash_hkdf( 'sha256', $ikm, 12, "Content-Encoding: nonce\0", $salt ), $tag );
		return $salt . pack( 'N', 4096 ) . chr( 65 ) . $pub . $enc . $tag;
	}

	/** Jeton signé qui identifie le site auprès du service (VAPID). */
	private static function token( string $endpoint, array $keys ): string {
		$p = wp_parse_url( $endpoint );
		$t = AX_Socle::b64( '{"typ":"JWT","alg":"ES256"}' ) . '.' . AX_Socle::b64( wp_json_encode( array( 'aud' => $p['scheme'] . '://' . $p['host'] . ( isset( $p['port'] ) ? ':' . $p['port'] : '' ), 'exp' => time() + 12 * HOUR_IN_SECONDS, 'sub' => home_url( '/' ) ), JSON_UNESCAPED_SLASHES ) );
		openssl_sign( $t, $der, $keys['private'], OPENSSL_ALGO_SHA256 );
		$i   = 3; // signature DER ramenée à deux nombres de 32 octets
		$raw = '';
		foreach ( array( 0, 1 ) as $_ ) {
			$n    = ord( $der[ $i ] );
			$raw .= str_pad( ltrim( substr( $der, $i + 1, $n ), "\0" ), 32, "\0", STR_PAD_LEFT );
			$i   += $n + 2;
		}
		return "$t." . AX_Socle::b64( $raw );
	}

	/** @return array{sent:int,error:string} */
	public static function send( array $msg, ?string $only = null ): array {
		$o    = self::get();
		$sent = 0;
		$err  = '';
		$gone = array();
		foreach ( $o['devices'] as $i => $d ) {
			if ( null !== $only && $d['endpoint'] !== $only ) {
				continue;
			}
			$r = wp_remote_post( $d['endpoint'], array( 'timeout' => 8, 'redirection' => 0, 'headers' => array( 'TTL' => 172800, 'Urgency' => 'normal', 'Content-Type' => 'application/octet-stream', 'Content-Encoding' => 'aes128gcm',
				'Authorization' => 'vapid t=' . self::token( $d['endpoint'], $o['keys'] ) . ', k=' . $o['keys']['public'] ),
				'body' => self::encrypt( wp_json_encode( $msg, JSON_UNESCAPED_UNICODE ), AX_Socle::unb64( $d['p256dh'] ), AX_Socle::unb64( $d['auth'] ) ) ) );
			$s = is_wp_error( $r ) ? 0 : (int) wp_remote_retrieve_response_code( $r );
			if ( $s >= 200 && $s < 300 ) {
				$sent++;
				unset( $o['devices'][ $i ]['error'] );
			} elseif ( 404 === $s || 410 === $s ) { // l'appareil s'est désinscrit
				$gone[] = $d['endpoint'];
				$err    = "cet appareil n'est plus inscrit, activez de nouveau les notifications";
			} else {
				$err                          = $s ? "le service de notification a répondu $s" : 'le service de notification est injoignable depuis votre hébergement';
				$o['devices'][ $i ]['error'] = $err;
			}
		}
		$o['devices'] = array_values( array_filter( $o['devices'], function ( $d ) use ( $gone ) { return ! in_array( $d['endpoint'], $gone, true ); } ) );
		self::set( $o );
		return array( 'sent' => $sent, 'error' => $err );
	}
}

/**
 * Bouton « Annuler » : les lignes modifiées par une action sont photographiées avant et après, puis gardées dix minutes.
 * Annuler remet exactement ces lignes, et refuse si elles ont encore changé depuis.
 */
class AX_Undo {

	const HEAD = 'X-Aurea-Annuler';

	/**
	 * Exécute une action et joint à la réponse de quoi l'annuler.
	 *
	 * @param array         $tables Nom complet => array( 'cols' => '*', 'where' => '', 'key' => array( 'id' ) ).
	 * @param callable|null $guard  Valeur qui ne doit pas bouger : si l'action la change, elle ne s'annule pas (écriture comptable validée par exemple).
	 */
	public static function around( array $tables, callable $fn, ?callable $guard = null ) {
		$g   = $guard ? $guard() : null;
		$old = self::photo( $tables );
		$res = rest_ensure_response( $fn() );
		if ( is_wp_error( $res ) || ( $guard && $guard() !== $g ) ) {
			return $res;
		}
		$d = self::diff( $old, self::photo( $tables ), $tables );
		if ( $d ) {
			$t = bin2hex( random_bytes( 12 ) );
			if ( set_transient( "aurea_annuler_$t", array( 'user' => get_current_user_id(), 'slug' => AX_Socle::$c['slug'], 'lignes' => $d ), 10 * MINUTE_IN_SECONDS ) ) {
				$res->header( self::HEAD, $t );
			}
		}
		return $res;
	}

	private static function photo( array $tables ): array {
		global $wpdb;
		$p = array();
		foreach ( $tables as $t => $o ) {
			$p[ $t ] = array();
			foreach ( (array) $wpdb->get_results( 'SELECT ' . ( $o['cols'] ?? '*' ) . " FROM `$t`" . ( empty( $o['where'] ) ? '' : " WHERE {$o['where']}" ), ARRAY_A ) as $r ) {
				$p[ $t ][ implode( '|', array_map( function ( $k ) use ( $r ) { return $r[ $k ]; }, $o['key'] ?? array( 'id' ) ) ) ] = $r;
			}
		}
		return $p;
	}

	/** @return array|null Lignes ajoutées, supprimées et modifiées ; null si l'action ne peut pas être annulée. */
	private static function diff( array $old, array $new, array $tables ): ?array {
		$out = array();
		foreach ( $tables as $t => $o ) {
			$add = array_diff_key( $new[ $t ], $old[ $t ] );
			$del = array_diff_key( $old[ $t ], $new[ $t ] );
			if ( ( $add || $del ) && ! empty( $o['cols'] ) ) {
				return null; // photo partielle : la ligne entière ne pourrait pas être recréée
			}
			$mod = array();
			foreach ( array_intersect_key( $new[ $t ], $old[ $t ] ) as $k => $r ) {
				$c = array_diff_assoc( array_map( array( __CLASS__, 'str' ), $r ), array_map( array( __CLASS__, 'str' ), $old[ $t ][ $k ] ) );
				if ( $c ) {
					$mod[] = array( self::key( $r, $o ), array_intersect_key( $old[ $t ][ $k ], $c ), array_intersect_key( $r, $c ) );
				}
			}
			if ( $add || $del || $mod ) {
				$out[ $t ] = array( 'add' => array_map( function ( $r ) use ( $o ) { return self::key( $r, $o ); }, array_values( $add ) ), 'del' => array_values( $del ), 'mod' => $mod, 'key' => $o['key'] ?? array( 'id' ) );
			}
		}
		return $out ?: null;
	}

	/** Distingue une valeur absente d'un texte vide. */
	private static function str( $v ): string {
		return null === $v ? "\0" : (string) $v;
	}

	private static function key( array $r, array $o ): array {
		return array_intersect_key( $r, array_flip( $o['key'] ?? array( 'id' ) ) );
	}

	private static function row( string $t, array $key ): ?array {
		global $wpdb;
		return $wpdb->get_row( $wpdb->prepare( "SELECT * FROM `$t` WHERE " . implode( ' AND ', array_map( function ( $c ) { return "`$c`=%s"; }, array_keys( $key ) ) ), array_values( $key ) ), ARRAY_A );
	}

	/** Une action peut avoir demandé plusieurs envois : ils sont annulés ensemble, du dernier au premier, ou pas du tout. */
	public static function undo( array $tokens ): array {
		global $wpdb;
		$l = array();
		foreach ( array_reverse( array_slice( $tokens, 0, 50 ) ) as $t ) {
			$a = preg_match( '/^[0-9a-f]{24}$/', (string) $t ) ? get_transient( "aurea_annuler_$t" ) : false;
			if ( ! $a || get_current_user_id() !== $a['user'] || AX_Socle::$c['slug'] !== $a['slug'] ) {
				throw new AX_Socle_Error( "Il est trop tard pour annuler cette action." );
			}
			$l[ $t ] = $a['lignes'];
		}
		$ok = function ( $r ) {
			if ( false === $r ) {
				throw new AX_Socle_Error( "L'annulation a échoué : rien n'a été modifié." );
			}
		};
		$wpdb->query( 'START TRANSACTION' );
		try {
			foreach ( $l as $tables ) {
				foreach ( $tables as $t => $d ) {
					foreach ( $d['mod'] as list( $key, , $now ) ) {
						$r = self::row( $t, $key );
						if ( ! $r || array_map( array( __CLASS__, 'str' ), array_intersect_key( $r, $now ) ) !== array_map( array( __CLASS__, 'str' ), $now ) ) {
							throw new AX_Socle_Error( "Ces données ont changé depuis : l'action ne peut plus être annulée." );
						}
					}
					foreach ( $d['del'] as $r ) {
						if ( self::row( $t, self::key( $r, $d ) ) ) {
							throw new AX_Socle_Error( "Ces données ont changé depuis : l'action ne peut plus être annulée." );
						}
					}
				}
				foreach ( $tables as $t => $d ) {
					foreach ( $d['add'] as $key ) {
						$ok( $wpdb->delete( $t, $key ) );
					}
					foreach ( $d['mod'] as list( $key, $was, ) ) {
						$ok( $wpdb->update( $t, $was, $key ) );
					}
					foreach ( $d['del'] as $r ) {
						$ok( $wpdb->insert( $t, $r ) );
					}
				}
			}
			if ( isset( AX_Socle::$c['undone'] ) ) {
				call_user_func( AX_Socle::$c['undone'], $l );
			}
			$wpdb->query( 'COMMIT' );
		} catch ( Throwable $e ) {
			$wpdb->query( 'ROLLBACK' );
			throw $e;
		}
		foreach ( array_keys( $l ) as $t ) {
			delete_transient( "aurea_annuler_$t" );
		}
		return array( 'ok' => true );
	}
}

/**
 * Logos des fournisseurs, clients et placements : images choisies par l'utilisateur et icônes officielles des sites, gardées en petit format.
 * Une seule réserve pour toutes les applications (option « aurea_logos »), sans aucune donnée comptable.
 */
class AX_Logos {

	const OPT  = 'aurea_logos';
	const WAIT = 2592000; // une icône introuvable est redemandée après trente jours

	public static function all(): array {
		$o = get_option( self::OPT );
		$o = is_array( $o ) ? $o : array();
		return array( 'v' => (int) ( $o['v'] ?? 0 ), 'names' => (object) (array) ( $o['names'] ?? array() ), 'doms' => (object) (array) ( $o['doms'] ?? array() ) );
	}

	public static function version(): int {
		return self::all()['v'];
	}

	/** Relit l'option avant d'écrire : une autre application peut l'avoir changée. */
	private static function write( callable $f ): array {
		$o = self::all();
		$d = array( 'names' => (array) $o['names'], 'doms' => (array) $o['doms'] );
		$f( $d );
		$d['doms'] = array_slice( $d['doms'], -400, null, true );
		$d['v']    = max( $o['v'] + 1, time() );
		update_option( self::OPT, $d, false );
		return self::all();
	}

	private static function domain( $s ): string {
		$s = strtolower( trim( (string) $s ) );
		return preg_match( '/^(?=.{4,80}$)([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}$/', $s ) ? $s : '';
	}

	public static function save( array $d ): array {
		$key = trim( (string) ( $d['key'] ?? '' ) );
		if ( ! preg_match( '/^[a-z0-9 ]{1,80}$/', $key ) ) {
			throw new AX_Socle_Error( 'Donnez un nom à ce logo.' );
		}
		$new = $i = $dom = null;
		if ( ! empty( $d['none'] ) ) {
			$new = array( 'n' => 1 );
		} elseif ( ! empty( $d['image'] ) ) {
			if ( ! preg_match( '#^data:image/(?:png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$#', (string) $d['image'], $m ) || strlen( $m[1] ) > 400000 ) {
				throw new AX_Socle_Error( 'Cette image est illisible. Essayez un fichier PNG ou JPG.' );
			}
			$i = self::picture( (string) base64_decode( $m[1] ) );
			if ( ! $i ) {
				throw new AX_Socle_Error( 'Cette image est illisible. Essayez un fichier PNG ou JPG.' );
			}
			$new = array( 'i' => $i['i'], 'f' => $i['f'] );
		} elseif ( ! empty( $d['dom'] ) ) {
			$dom = self::domain( $d['dom'] );
			if ( ! $dom ) {
				throw new AX_Socle_Error( 'Tapez une adresse comme exemple.fr.' );
			}
			$i = self::fetch( $dom );
			if ( ! $i ) {
				throw new AX_Socle_Error( 'Aucune icône trouvée à cette adresse. Choisissez plutôt une image.' );
			}
			$new = array( 'd' => $dom );
		} elseif ( empty( $d['reset'] ) ) {
			throw new AX_Socle_Error( 'Choisissez une image ou une adresse.' );
		}
		return self::write( function ( &$o ) use ( $key, $new, $dom, $i ) {
			unset( $o['names'][ $key ] );
			if ( $new ) {
				$o['names'][ $key ] = $new;
			}
			if ( ! empty( $dom ) ) {
				$o['doms'][ $dom ] = $i;
			}
			if ( count( $o['names'] ) > 400 ) {
				throw new AX_Socle_Error( 'Vous avez atteint 400 logos personnels. Retirez en un d\'abord.' );
			}
		} );
	}

	/** Icônes des marques connues : quatre par demande, une seule fois par adresse. */
	public static function auto( array $doms ): array {
		$have = (array) self::all()['doms'];
		$new  = array();
		foreach ( array_slice( array_unique( array_filter( array_map( array( __CLASS__, 'domain' ), array_filter( $doms, 'is_string' ) ) ) ), 0, 4 ) as $d ) {
			if ( ! isset( $have[ $d ] ) || ( empty( $have[ $d ]['i'] ) && (int) ( $have[ $d ]['t'] ?? 0 ) < time() - self::WAIT ) ) {
				$new[ $d ] = self::fetch( $d ) ?: array( 't' => time() );
			}
		}
		return $new ? self::write( function ( &$o ) use ( $new ) { $o['doms'] = array_merge( $o['doms'], $new ); } ) : self::all();
	}

	/** Icône d'un site : service d'icônes de Google, sinon celle que le site prévoit pour les téléphones. */
	private static function fetch( string $dom ): ?array {
		$small = null;
		foreach ( array( 'https://www.google.com/s2/favicons?sz=128&domain=' . $dom, "https://$dom/apple-touch-icon.png" ) as $u ) {
			$r = wp_safe_remote_get( $u, array( 'timeout' => 5, 'redirection' => 3, 'limit_response_size' => 600000, 'user-agent' => 'Mozilla/5.0 (icones)' ) );
			$i = is_wp_error( $r ) || 200 !== (int) wp_remote_retrieve_response_code( $r ) ? null : self::picture( (string) wp_remote_retrieve_body( $r ) );
			if ( $i && $i['w'] >= 64 ) {
				return array( 'i' => $i['i'], 'f' => $i['f'], 't' => time() );
			}
			$small = $small ?: ( $i && $i['w'] >= 32 ? array( 'i' => $i['i'], 'f' => $i['f'], 't' => time() ) : null );
		}
		return $small;
	}

	/** Image vérifiée puis redessinée en 128 points au plus : rien de ce qui a été reçu n'est gardé tel quel. f : elle remplit la pastille. */
	private static function picture( string $raw ): ?array {
		$s = '' === $raw ? false : @getimagesizefromstring( $raw ); // phpcs:ignore
		if ( ! $s || $s[0] < 1 || $s[1] < 1 || $s[0] > 2048 || $s[1] > 2048 || ! in_array( $s['mime'], array( 'image/png', 'image/jpeg', 'image/webp', 'image/gif' ), true ) ) {
			return null;
		}
		if ( ! function_exists( 'imagecreatefromstring' ) ) {
			return strlen( $raw ) <= 40000 ? array( 'i' => 'data:' . $s['mime'] . ';base64,' . base64_encode( $raw ), 'f' => 0, 'w' => $s[0] ) : null;
		}
		$a = @imagecreatefromstring( $raw ); // phpcs:ignore
		if ( ! $a ) {
			return null;
		}
		$k = min( 1, 128 / max( $s[0], $s[1] ) );
		$w = max( 1, (int) round( $s[0] * $k ) );
		$h = max( 1, (int) round( $s[1] * $k ) );
		$b = imagecreatetruecolor( $w, $h );
		imagealphablending( $b, false );
		imagesavealpha( $b, true );
		imagefill( $b, 0, 0, imagecolorallocatealpha( $b, 255, 255, 255, 127 ) );
		imagecopyresampled( $b, $a, 0, 0, 0, 0, $w, $h, $s[0], $s[1] );
		$full = abs( $w - $h ) <= 2;
		foreach ( array( array( 0, 0 ), array( $w - 1, 0 ), array( 0, $h - 1 ), array( $w - 1, $h - 1 ) ) as $p ) {
			$full = $full && ( imagecolorat( $b, $p[0], $p[1] ) >> 24 & 127 ) < 10;
		}
		ob_start();
		imagepng( $b, null, 9 );
		return array( 'i' => 'data:image/png;base64,' . base64_encode( (string) ob_get_clean() ), 'f' => $full ? 1 : 0, 'w' => $s[0] );
	}
}
