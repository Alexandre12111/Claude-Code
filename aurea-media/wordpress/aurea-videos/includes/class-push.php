<?php
/** Notifications Web Push (iPhone à partir d'iOS 16.4, application ajoutée à l'écran d'accueil). Aucun service tiers : chiffrement RFC 8291, signature VAPID. */
defined( 'ABSPATH' ) || exit;

class AV_Push {

	const HOSTS = '/^(web\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com|[a-z0-9-]+\.push\.apple\.com)$/';

	private static function vapid(): array {
		$v = get_option( AV_Store::opt( 'vapid' ) );
		if ( ! is_array( $v ) ) {
			$k = self::pair();
			$v = array( 'pem' => $k[0], 'pub' => AV_Auth::b64( $k[1] ) );
			update_option( AV_Store::opt( 'vapid' ), $v, false );
		}
		return $v;
	}

	public static function public_key(): string {
		return self::vapid()['pub'];
	}

	/** Paire de clés P-256 : clé privée PEM et point public de 65 octets. */
	private static function pair(): array {
		$k = openssl_pkey_new( array( 'curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC ) );
		if ( ! $k || ! openssl_pkey_export( $k, $pem ) ) {
			throw new AV_Error( 'Le serveur ne sait pas créer les clés de notification.' );
		}
		$d = openssl_pkey_get_details( $k )['ec'];
		return array( $pem, "\x04" . str_pad( $d['x'], 32, "\0", STR_PAD_LEFT ) . str_pad( $d['y'], 32, "\0", STR_PAD_LEFT ) );
	}

	private static function point_pem( string $p ): string {
		return "-----BEGIN PUBLIC KEY-----\n" . chunk_split( base64_encode( hex2bin( '3059301306072a8648ce3d020106082a8648ce3d030107034200' ) . $p ), 64, "\n" ) . "-----END PUBLIC KEY-----\n";
	}

	public static function encrypt( string $msg, string $ua, string $secret ): string {
		list( $pem, $pub ) = self::pair();
		$z    = openssl_pkey_derive( self::point_pem( $ua ), $pem, 32 );
		if ( false === $z ) {
			throw new AV_Error( 'Abonnement illisible.' );
		}
		$salt = random_bytes( 16 );
		$ikm  = hash_hkdf( 'sha256', $z, 32, "WebPush: info\0" . $ua . $pub, $secret );
		$key  = hash_hkdf( 'sha256', $ikm, 16, "Content-Encoding: aes128gcm\0", $salt );
		$non  = hash_hkdf( 'sha256', $ikm, 12, "Content-Encoding: nonce\0", $salt );
		$c    = openssl_encrypt( $msg . "\x02", 'aes-128-gcm', $key, OPENSSL_RAW_DATA, $non, $tag );
		return $salt . pack( 'N', 4096 ) . chr( 65 ) . $pub . $c . $tag;
	}

	public static function jwt( string $endpoint ): string {
		$v = self::vapid();
		$u = wp_parse_url( $endpoint );
		$m = AV_Auth::b64( '{"typ":"JWT","alg":"ES256"}' ) . '.' . AV_Auth::b64( wp_json_encode( array( 'aud' => $u['scheme'] . '://' . $u['host'], 'exp' => time() + 43200, 'sub' => home_url() ), JSON_UNESCAPED_SLASHES ) );
		openssl_sign( $m, $der, $v['pem'], OPENSSL_ALGO_SHA256 );
		$i = 3; // DER : 30 len 02 lr r 02 ls s
		$r = substr( $der, $i + 1, ord( $der[ $i ] ) );
		$i += 2 + strlen( $r );
		$s = substr( $der, $i + 1, ord( $der[ $i ] ) );
		$f = function ( $x ) { return str_pad( ltrim( $x, "\0" ), 32, "\0", STR_PAD_LEFT ); };
		return $m . '.' . AV_Auth::b64( $f( $r ) . $f( $s ) );
	}

	private static function subs(): array {
		return (array) get_option( AV_Store::opt( 'push' ), array() );
	}

	public static function count(): int {
		return count( self::subs() );
	}

	public static function subscribe( array $d ): void {
		$e = (string) ( $d['endpoint'] ?? '' );
		$u = wp_parse_url( $e );
		if ( 'https' !== ( $u['scheme'] ?? '' ) || isset( $u['port'] ) || ! preg_match( self::HOSTS, $u['host'] ?? '' ) || strlen( $e ) > 1000 ) {
			throw new AV_Error( 'Service de notification inconnu.' );
		}
		$p = AV_Auth::unb64( $d['p256dh'] ?? '' );
		$a = AV_Auth::unb64( $d['auth'] ?? '' );
		if ( 65 !== strlen( $p ) || "\x04" !== $p[0] || 16 !== strlen( $a ) ) {
			throw new AV_Error( 'Abonnement incomplet.' );
		}
		$s = self::subs();
		$s[ md5( $e ) ] = array( 'e' => $e, 'p' => $d['p256dh'], 'a' => $d['auth'] );
		update_option( AV_Store::opt( 'push' ), array_slice( $s, -10, null, true ), false );
	}

	public static function unsubscribe( string $e ): void {
		$s = self::subs();
		unset( $s[ md5( $e ) ] );
		update_option( AV_Store::opt( 'push' ), $s, false );
	}

	/** Envoie à tous les appareils. Un appareil qui a retiré l'application est oublié. Renvoie le nombre d'envois réussis. */
	public static function send( string $title, string $body, string $url = '', string $tag = '' ): int {
		$n   = 0;
		$msg = wp_json_encode( array( 'title' => $title, 'body' => mb_strlen( $body ) > 180 ? mb_substr( $body, 0, 178 ) . '…' : $body, 'url' => $url, 'tag' => $tag, 'badge' => AV_Store::todo() ), JSON_UNESCAPED_UNICODE );
		foreach ( self::subs() as $s ) {
			try {
				$r = wp_remote_post( $s['e'], array( 'timeout' => 10, 'redirection' => 0, 'body' => self::encrypt( $msg, AV_Auth::unb64( $s['p'] ), AV_Auth::unb64( $s['a'] ) ), 'headers' => array(
					'Content-Type' => 'application/octet-stream', 'Content-Encoding' => 'aes128gcm', 'TTL' => '86400', 'Urgency' => 'high',
					'Authorization' => 'vapid t=' . self::jwt( $s['e'] ) . ', k=' . self::public_key() ) ) );
				$c = (int) wp_remote_retrieve_response_code( $r );
				if ( in_array( $c, array( 404, 410 ), true ) ) {
					self::unsubscribe( $s['e'] );
				}
				$n += $c >= 200 && $c < 300 ? 1 : 0;
			} catch ( AV_Error $e ) {
				self::unsubscribe( $s['e'] );
			}
		}
		return $n;
	}
}
