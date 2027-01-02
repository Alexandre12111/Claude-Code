<?php
/** Échanges avec l'application, sous /stats/api/. Tout est réservé à la session de l'application, sauf la connexion elle-même. */
defined( 'ABSPATH' ) || exit;

class AV_Api {

	const OPEN  = array( 'session', 'login/options', 'login' );
	const POSTS = array( 'login', 'login/options', 'comments/state', 'comments/reply', 'video', 'video/merge', 'post/split', 'settings', 'idea', 'key', 'sync', 'compte', 'compte/drop', 'fiche', 'comparaison', 'images', 'lien', 'lien/drop', 'youtube', 'youtube/drop', 'push/subscribe', 'push/unsubscribe', 'push/test', 'passkey/options', 'passkey', 'passkey/drop', 'device/drop', 'logout' );
	const GETS  = array( 'session', 'data', 'history', 'reglages', 'comptes', 'fichier' );
	/** Analyses par Claude : la réponse peut prendre plus d'une minute. */
	const LONGS = array( 'fiche', 'comparaison' );

	public static function serve( string $route ): void {
		nocache_headers();
		header( 'Content-Type: application/json; charset=utf-8' );
		header( 'X-Content-Type-Options: nosniff' );
		$post = 'POST' === ( $_SERVER['REQUEST_METHOD'] ?? 'GET' );
		$code = 200;
		try {
			if ( ! in_array( $route, $post ? self::POSTS : self::GETS, true ) ) {
				$code = 404;
				throw new AV_Error( 'Adresse inconnue.' );
			}
			// L'en-tête ne peut pas être ajouté par un autre site : protection contre les demandes forgées.
			if ( $post && '1' !== ( $_SERVER['HTTP_X_AUREA'] ?? '' ) ) {
				$code = 403;
				throw new AV_Error( 'Demande refusée.' );
			}
			if ( ! in_array( $route, self::OPEN, true ) && ! AV_Auth::current() ) {
				$code = 401;
				throw new AV_Error( 'Connexion nécessaire.' );
			}
			$raw = $post ? (string) file_get_contents( 'php://input', false, null, 0, in_array( $route, array( 'fiche', 'images' ), true ) ? 12 * 1048576 : 65536 ) : '';
			$d   = $raw ? json_decode( $raw, true ) : array();
			if ( in_array( $route, self::LONGS, true ) ) {
				self::longue( $route, is_array( $d ) ? $d : array() );
			}
			$out = self::{ str_replace( '/', '_', $route ) }( is_array( $d ) ? $d : array() );
		} catch ( AV_Error $e ) {
			$code = 200 === $code ? 400 : $code;
			$out  = array( 'message' => $e->getMessage() );
		} catch ( Throwable $e ) {
			error_log( 'Aurea Vidéos : ' . $e->getMessage() . ' ' . basename( $e->getFile() ) . ':' . $e->getLine() ); // phpcs:ignore
			$code = 500;
			$out  = array( 'message' => 'Erreur du serveur. Réessayez dans un instant.' );
		}
		AV_App::raw();
		status_header( $code );
		echo wp_json_encode( $out, JSON_UNESCAPED_UNICODE );
		exit;
	}

	/**
	 * Une analyse longue : des espaces partent régulièrement pour que ni l'hébergeur ni le téléphone ne coupent la connexion.
	 * Si l'application est fermée entre temps, le travail se termine et son résultat est enregistré.
	 */
	private static function longue( string $route, array $d ): void {
		ignore_user_abort( true );
		if ( function_exists( 'set_time_limit' ) ) {
			@set_time_limit( 300 ); // phpcs:ignore
		}
		@ini_set( 'zlib.output_compression', '0' ); // phpcs:ignore
		header( 'X-Accel-Buffering: no' );
		AV_App::raw();
		status_header( 200 );
		$t    = 0;
		$tick = function () use ( &$t ) {
			if ( time() - $t >= 3 ) {
				$t = time();
				echo str_repeat( ' ', 1024 ) . "\n"; // phpcs:ignore
				flush();
			}
		};
		$tick();
		try {
			$out = 'fiche' === $route ? AV_Inspire::fiche( $d, $tick ) : AV_Inspire::comparer( (int) ( $d['id'] ?? 0 ), $tick );
		} catch ( AV_Error $e ) {
			$out = array( 'echec' => true, 'message' => $e->getMessage(), 'code' => (int) $e->getCode() );
		} catch ( Throwable $e ) {
			error_log( 'Aurea Vidéos : ' . $e->getMessage() . ' ' . basename( $e->getFile() ) . ':' . $e->getLine() ); // phpcs:ignore
			$out = array( 'echec' => true, 'message' => 'Erreur du serveur. Réessayez dans un instant.' );
		}
		echo wp_json_encode( $out, JSON_UNESCAPED_UNICODE );
		exit;
	}

	private static function ids( $v ): array {
		return array_slice( array_filter( array_map( 'intval', (array) $v ) ), 0, 500 );
	}

	// ------------------------------------------------------------ connexion

	private static function session(): array {
		if ( ! AV_Auth::current() && is_user_logged_in() && current_user_can( AV_CAP ) ) {
			AV_Auth::open( get_current_user_id(), 'WordPress' );
		}
		return array( 'ok' => (bool) AV_Auth::current(), 'face' => AV_Auth::has_key(), 'login' => wp_login_url( home_url( '/' . AV_SLUG . '/' ) ) );
	}

	private static function login_options(): array {
		return AV_Auth::login_options();
	}

	private static function login( array $d ): array {
		AV_Auth::login( $d );
		return array( 'ok' => true );
	}

	private static function logout(): array {
		AV_Auth::close();
		if ( is_user_logged_in() ) {
			wp_destroy_current_session();
			wp_clear_auth_cookie();
		}
		return array( 'ok' => true );
	}

	private static function passkey_options(): array {
		return AV_Auth::register_options();
	}

	private static function passkey( array $d ): array {
		AV_Auth::register( $d );
		return self::reglages();
	}

	private static function passkey_drop( array $d ): array {
		AV_Auth::drop_passkey( (string) ( $d['id'] ?? '' ) );
		return array( 'ok' => true );
	}

	private static function device_drop( array $d ): array {
		AV_Auth::revoke( (string) ( $d['id'] ?? '' ) );
		return array( 'ok' => true );
	}

	// ------------------------------------------------------------ données

	private static function data(): array {
		$apps = array();
		foreach ( array( 'AC_Admin' => array( '/compta', 'Compta' ), 'RV_Admin' => array( '/revenus', 'Revenus' ), 'IV_Admin' => array( '/investissements', 'Investir' ), 'PX_Admin' => array( '/prospection', 'Prospection' ) ) as $c => $l ) {
			if ( class_exists( $c ) ) {
				$apps[] = array( home_url( $l[0] ), $l[1] );
			}
		}
		return AV_Store::all() + array( 'apps' => $apps, 'badge' => AV_Store::todo() );
	}

	private static function history(): array {
		$id = (int) ( $_GET['video'] ?? 0 );
		return array( 'days' => array_map( function ( $r ) { $r['views'] = (int) $r['views']; return $r; }, AV_Store::rows( 'SELECT d.day,p.net,SUM(d.views) views FROM ' . AV_Store::t( 'days' ) . ' d JOIN ' . AV_Store::t( 'posts' ) . ' p ON p.id=d.post_id WHERE p.video_id=%d GROUP BY d.day,p.net ORDER BY d.day LIMIT 2000', array( $id ) ) ) );
	}

	private static function reglages(): array {
		return array( 'devices' => AV_Auth::devices(), 'passkeys' => AV_Auth::passkeys(), 'push' => AV_Push::count(), 'vapid' => AV_Push::public_key(), 'cron' => home_url( '/' . AV_SLUG . '/cron/' . self::cron_key() ), 'late_cron' => defined( 'DISABLE_WP_CRON' ) && DISABLE_WP_CRON );
	}

	public static function cron_key(): string {
		return substr( hash_hmac( 'sha256', 'aurea-videos-cron', wp_salt( 'nonce' ) ), 0, 32 );
	}

	private static function sync(): array {
		return array( 'state' => (object) AV_Sync::run( 20 ) );
	}

	// ------------------------------------------------------------ actions

	private static function comments_state( array $d ): array {
		$ids = self::ids( $d['ids'] ?? array() );
		$st  = 'todo' === ( $d['state'] ?? '' ) ? 'todo' : 'done';
		if ( $ids ) {
			AV_Store::run( 'UPDATE ' . AV_Store::t( 'comments' ) . ' SET state=%s WHERE mine=0 AND id IN (' . implode( ',', $ids ) . ')', array( $st ) );
		}
		return array( 'badge' => AV_Store::todo() );
	}

	private static function comments_reply( array $d ): array {
		AV_Sync::reply( (int) ( $d['id'] ?? 0 ), (string) ( $d['text'] ?? '' ) );
		return array( 'badge' => AV_Store::todo() );
	}

	private static function video( array $d ): array {
		$t = mb_substr( trim( sanitize_text_field( (string) ( $d['title'] ?? '' ) ) ), 0, 120 );
		if ( '' === $t ) {
			throw new AV_Error( 'Donnez un nom à cette vidéo.' );
		}
		AV_Store::run( 'UPDATE ' . AV_Store::t( 'videos' ) . ' SET title=%s,renamed=1,hidden=%d WHERE id=%d', array( $t, empty( $d['hidden'] ) ? 0 : 1, (int) ( $d['id'] ?? 0 ) ) );
		return array( 'ok' => true );
	}

	private static function video_merge( array $d ): array {
		$a = (int) ( $d['id'] ?? 0 );
		$b = (int) ( $d['into'] ?? 0 );
		if ( $a === $b || ! AV_Store::row( 'SELECT id FROM ' . AV_Store::t( 'videos' ) . ' WHERE id=%d', array( $b ) ) ) {
			throw new AV_Error( 'Choisissez une autre vidéo.' );
		}
		AV_Groupe::reunir( $a, $b );
		return array( 'ok' => true );
	}

	/** Détache une publication rangée par erreur avec une autre vidéo. */
	private static function post_split( array $d ): array {
		$p = AV_Store::row( 'SELECT p.id,v.title FROM ' . AV_Store::t( 'posts' ) . ' p JOIN ' . AV_Store::t( 'videos' ) . ' v ON v.id=p.video_id WHERE p.id=%d', array( (int) ( $d['id'] ?? 0 ) ) );
		if ( ! $p ) {
			throw new AV_Error( 'Publication introuvable.' );
		}
		global $wpdb;
		AV_Store::run( 'INSERT INTO ' . AV_Store::t( 'videos' ) . " (skey,title,renamed) VALUES ('',%s,1)", array( mb_substr( $p['title'], 0, 180 ) . ' (2)' ) );
		AV_Store::run( 'UPDATE ' . AV_Store::t( 'posts' ) . ' SET video_id=%d WHERE id=%d', array( $wpdb->insert_id, $p['id'] ) );
		return array( 'ok' => true );
	}

	// ------------------------------------------------------------ comptes qui inspirent

	private static function comptes(): array {
		return AV_Inspire::page();
	}

	private static function images( array $d ): array {
		return AV_Inspire::preparer( $d );
	}

	private static function lien(): array {
		return AV_Lien::creer();
	}

	private static function lien_drop(): array {
		AV_Lien::couper();
		return array( 'ok' => true );
	}

	private static function compte( array $d ): array {
		return array( 'compte' => AV_Inspire::ajouter( (string) ( $d['name'] ?? '' ) ) );
	}

	private static function compte_drop( array $d ): array {
		AV_Inspire::retirer( (int) ( $d['id'] ?? 0 ) );
		return array( 'ok' => true );
	}

	private static function fichier(): array {
		AV_Inspire::fichier( (string) wp_unslash( $_GET['ext'] ?? '' ) ); // phpcs:ignore
		return array();
	}

	private static function idea( array $d ): array {
		return array( 'ideas' => AV_Store::save_idea( (string) ( $d['name'] ?? '' ), (string) ( $d['to'] ?? '' ) ) );
	}

	private static function settings( array $d ): array {
		AV_Store::save_settings( $d );
		return array( 'ok' => true );
	}

	/** Prépare la connexion directe à YouTube : renvoie la page d'accord de Google. */
	private static function youtube( array $d ): array {
		return array( 'adresse' => AV_Youtube::preparer( (string) ( $d['id'] ?? '' ), (string) ( $d['secret'] ?? '' ) ) );
	}

	private static function youtube_drop(): array {
		AV_Youtube::couper();
		self::forget( 'buffer' );
		return array( 'yt' => AV_Youtube::resume() );
	}

	/** Enregistre une clé après l'avoir essayée. L'ancienne reste en place si la nouvelle est refusée. */
	private static function key( array $d ): array {
		$k = (string) ( $d['net'] ?? '' );
		if ( 'claude' === $k ) {
			return self::key_claude( ! empty( $d['compta'] ) ? AV_Inspire::cle_compta() : (string) ( $d['value'] ?? '' ) );
		}
		if ( ! in_array( $k, array( 'meta', 'buffer' ), true ) ) {
			throw new AV_Error( 'Connexion inconnue.' );
		}
		$old = AV_Store::secret( $k );
		AV_Store::save_secret( $k, (string) ( $d['value'] ?? '' ) );
		self::forget( $k );
		delete_option( AV_Store::opt( 'chaines' ) );
		if ( '' === trim( (string) ( $d['value'] ?? '' ) ) ) {
			return array( 'name' => '' );
		}
		try {
			$n = 'meta' === $k ? AV_Sync::account() : AV_Sync::org();
		} catch ( AV_Error $e ) {
			AV_Store::save_secret( $k, $old );
			throw $e;
		}
		return array( 'name' => 'meta' === $k ? $n['name'] . ( $n['user'] ? ' et @' . $n['user'] : '' ) : 'Buffer' );
	}

	private static function key_claude( string $v ): array {
		$old = AV_Store::secret( 'claude' );
		AV_Store::save_secret( 'claude', $v );
		if ( '' !== trim( $v ) ) {
			try {
				AV_Inspire::essayer();
			} catch ( AV_Error $e ) {
				AV_Store::save_secret( 'claude', $old );
				throw $e;
			}
		}
		return array( 'name' => 'Claude' );
	}

	/** La clé change : l'ancien message d'erreur de ce réseau n'a plus lieu d'être. */
	private static function forget( string $k ): void {
		$s = (array) get_option( AV_Store::opt( 'state' ), array() );
		foreach ( 'meta' === $k ? array( 'instagram', 'facebook' ) : array( 'buffer', 'youtube' ) as $n ) {
			if ( isset( $s[ $n ] ) ) {
				$s[ $n ] = array_merge( $s[ $n ], array( 'error' => '', 'fail' => 0 ) );
			}
		}
		update_option( AV_Store::opt( 'state' ), $s, false );
	}

	// ------------------------------------------------------------ notifications

	private static function push_subscribe( array $d ): array {
		AV_Push::subscribe( $d );
		return array( 'ok' => true );
	}

	private static function push_unsubscribe( array $d ): array {
		AV_Push::unsubscribe( (string) ( $d['endpoint'] ?? '' ) );
		return array( 'ok' => true );
	}

	private static function push_test(): array {
		$n = AV_Push::send( 'Aurea Vidéos', 'Les notifications fonctionnent sur cet appareil.', '#/', 'test' );
		if ( ! $n ) {
			throw new AV_Error( 'La notification n\'est pas partie. Désactivez puis réactivez les notifications.' );
		}
		return array( 'sent' => $n );
	}
}
