<?php
/**
 * Lecture régulière des boîtes de travail : envois, réponses, absences, rebonds et rapports DMARC.
 * Seuls les messages liés à un prospect sont gardés. Rien n'est envoyé, déplacé, marqué comme lu ou supprimé.
 */
defined( 'ABSPATH' ) || exit;

class PX_Sync {

	const HOOK = 'aurea_prospection_lecture';
	/** Messageries grand public : un message venant du même domaine ne prouve rien. */
	const PUBLIC_MAIL = '/^(gmail|googlemail|outlook|hotmail|live|msn|yahoo|ymail|orange|wanadoo|free|laposte|sfr|neuf|cegetel|bbox|numericable|aol|icloud|me|mac|gmx|proton|protonmail|club-internet|aliceadsl|noos)\.[a-z.]+$/';

	private static $stop = 0;
	private static $by   = array();
	private static $ids  = array();
	private static $n    = array();

	public static function init(): void {
		add_filter( 'cron_schedules', function ( $s ) { // phpcs:ignore
			$s['aurea_prospection_15'] = array( 'interval' => 900, 'display' => 'Aurea Prospection (15 minutes)' );
			return $s;
		} );
		add_action( self::HOOK, function () { self::run( 40 ); } );
		add_action( 'init', function () {
			if ( ! wp_next_scheduled( self::HOOK ) ) {
				wp_schedule_event( time() + 300, 'aurea_prospection_15', self::HOOK );
			}
			if ( isset( $_GET['aurea_prospection_lire'] ) && is_string( $_GET['aurea_prospection_lire'] ) ) { // phpcs:ignore
				self::by_url( $_GET['aurea_prospection_lire'] ); // phpcs:ignore
			}
		} );
	}

	public static function stop(): void {
		wp_clear_scheduled_hook( self::HOOK );
	}

	/** Adresse privée, à donner au planificateur de l'hébergement : la lecture a lieu même sans visite sur le site. */
	private static function by_url( string $k ): void {
		nocache_headers();
		header( 'Content-Type: text/plain; charset=utf-8' );
		header( 'X-Robots-Tag: noindex' );
		if ( ! hash_equals( PX_Store::read_key(), $k ) ) {
			status_header( 404 );
			exit( 'Introuvable' );
		}
		$l = get_transient( PX_Store::opt( 'url_at' ) );
		if ( ! $l ) {
			set_transient( PX_Store::opt( 'url_at' ), 1, 120 );
			self::run( 40 );
		}
		exit( 'Lu' );
	}

	private static function lock(): bool {
		global $wpdb;
		return '1' === (string) $wpdb->get_var( $wpdb->prepare( 'SELECT GET_LOCK(%s,0)', md5( DB_NAME . PX_Store::t( 'lecture' ) ) ) );
	}

	private static function unlock(): void {
		global $wpdb;
		$wpdb->get_var( $wpdb->prepare( 'SELECT RELEASE_LOCK(%s)', md5( DB_NAME . PX_Store::t( 'lecture' ) ) ) );
	}

	/** @return array{busy?:bool,new:array,errors:array} */
	public static function run( int $budget = 40 ): array {
		if ( ! self::lock() ) {
			return array( 'busy' => true, 'new' => array(), 'errors' => array() );
		}
		if ( function_exists( 'set_time_limit' ) ) {
			@set_time_limit( $budget + 60 ); // phpcs:ignore
		}
		self::$stop = time() + $budget;
		self::$n    = array( 'envoi' => 0, 'relance' => 0, 'reponse' => 0, 'absence' => 0, 'rebond' => 0, 'retard' => 0, 'dmarc' => 0 );
		$err        = array();
		try {
			self::index();
			foreach ( PX_Store::boxes() as $b ) {
				if ( '' === $b['host'] || time() >= self::$stop ) {
					continue;
				}
				try {
					$im = new PX_Imap( $b );
					'travail' === $b['kind'] ? self::work( $im, $b ) : PX_Tests::look( $im, $b );
					$b['ok_at'] = PX_Store::now();
					$b['error'] = '';
				} catch ( PX_Error $e ) {
					$b['error']         = $e->getMessage();
					$err[ $b['user'] ] = $b['error'];
				}
				$im = null;
				PX_Store::put_box( $b );
			}
			PX_Tests::expire();
			if ( time() < self::$stop ) {
				PX_Dns::providers( 12 );
			}
			PX_Tests::snapshot();
			update_option( PX_Store::opt( 'read_at' ), PX_Store::now(), false );
		} finally {
			self::unlock();
		}
		return array( 'new' => self::$n, 'errors' => $err );
	}

	private static function index(): void {
		self::$by  = array();
		self::$ids = array();
		foreach ( PX_Store::ints( PX_Store::rows( 'SELECT id,name,email,site,sent_at,sent_by,msgid,follow_at,bounce,stage,refused_at,planned_at FROM ' . PX_Store::t( 'prospects' ) ) ) as $p ) {
			self::$by[ $p['id'] ] = $p;
			if ( '' !== $p['msgid'] ) {
				self::$ids[ $p['msgid'] ] = $p['id'];
			}
		}
		foreach ( PX_Store::rows( 'SELECT msgid,prospect_id FROM ' . PX_Store::t( 'messages' ) . " WHERE msgid<>''" ) as $m ) {
			self::$ids[ $m['msgid'] ] = (int) $m['prospect_id'];
		}
	}

	/** Une boîte de travail : envoyés d'abord (pour reconnaître ensuite les réponses), puis réception et indésirables. */
	private static function work( PX_Imap $im, array $b ): void {
		$f = $im->folders();
		foreach ( array( 'sent', 'inbox', 'spam' ) as $k ) {
			if ( isset( $f[ $k ] ) ) {
				self::folder( $im, $b, $k, $f[ $k ] );
			}
		}
	}

	private static function folder( PX_Imap $im, array $b, string $k, string $name ): void {
		$all  = (array) get_option( PX_Store::opt( 'state' ), array() );
		$st   = $all[ $b['id'] ][ $k ] ?? array( 'v' => 0, 'uid' => 0 );
		$o    = $im->open( $name );
		$from = $st['v'] === $o['validity'] ? (int) $st['uid'] : 0;
		$uids = $from ? array_filter( $im->search( 'UID ' . ( $from + 1 ) . ':*' ), function ( $u ) use ( $from ) { return $u > $from; } ) : $im->search( 'SINCE ' . self::since() );
		$save = function ( int $uid ) use ( &$st, $b, $k, $o ) {
			$st  = array( 'v' => $o['validity'], 'uid' => max( $uid, $st['v'] === $o['validity'] ? (int) $st['uid'] : 0 ) );
			$all = (array) get_option( PX_Store::opt( 'state' ), array() );
			$all[ $b['id'] ][ $k ] = $st;
			update_option( PX_Store::opt( 'state' ), $all, false );
		};
		foreach ( array_chunk( array_values( $uids ), 60 ) as $part ) {
			if ( time() >= self::$stop ) {
				return; // la suite au prochain passage
			}
			$h = $im->heads( $part );
			foreach ( $part as $u ) {
				if ( isset( $h[ $u ] ) ) {
					'sent' === $k ? self::sent( $im, $b, $u, $h[ $u ] ) : self::received( $im, $b, $u, $h[ $u ], 'spam' === $k );
				}
				$save( $u );
				if ( time() >= self::$stop ) {
					return;
				}
			}
		}
		if ( ! $uids ) {
			$save( max( $from, $o['next'] - 1 ) );
		}
	}

	/** Première lecture : depuis la veille du premier envoi prévu, 90 jours au plus. */
	private static function since(): string {
		$d = PX_Store::rows( 'SELECT MIN(COALESCE(sent_at,planned_at)) d FROM ' . PX_Store::t( 'prospects' ) )[0]['d'] ?? null;
		$t = $d ? strtotime( $d . ' UTC' ) - 2 * DAY_IN_SECONDS : time() - 30 * DAY_IN_SECONDS;
		return gmdate( 'j-M-Y', max( time() - 90 * DAY_IN_SECONDS, min( $t, time() - 3 * DAY_IN_SECONDS ) ) );
	}

	private static function head( array $m ): array {
		$h   = PX_Mime::headers( $m['head'] );
		$at  = $m['at'] ?: ( isset( $h['date'] ) ? (int) strtotime( $h['date'] ) : 0 );
		$ids = PX_Mime::ids( $h['message-id'] ?? '' );
		return array( $h, $at ?: time(), $ids[0] ?? '', mb_substr( PX_Mime::word( $h['subject'] ?? '' ), 0, 250 ), PX_Mime::emails( PX_Mime::word( $h['from'] ?? '' ) )[0] ?? '' );
	}

	private static function known( string $key ): bool {
		return (bool) PX_Store::rows( 'SELECT id FROM ' . PX_Store::t( 'messages' ) . ' WHERE ukey=%s', array( $key ) );
	}

	/** Garde un message lié à un prospect. */
	private static function keep( string $key, int $pid, string $kind, array $b, string $id, string $subject, string $from, string $body, int $at, array $x = array() ): void {
		PX_Store::insert( 'messages', array( 'ukey' => $key, 'prospect_id' => $pid, 'kind' => $kind, 'box' => $b['id'], 'msgid' => mb_substr( $id, 0, 250 ), 'subject' => $subject, 'sender' => mb_substr( $from, 0, 190 ), 'body' => $body, 'at' => PX_Store::local( $at ) ) + $x );
		if ( '' !== $id ) {
			self::$ids[ $id ] = $pid;
		}
		self::$n[ $kind ] = ( self::$n[ $kind ] ?? 0 ) + 1;
	}

	private static function patch( int $pid, array $d ): void {
		PX_Store::set( 'prospects', $pid, $d );
		self::$by[ $pid ] = array_merge( self::$by[ $pid ], $d );
	}

	// ------------------------------------------------------------ messages envoyés
	private static function sent( PX_Imap $im, array $b, int $uid, array $m ): void {
		list( $h, $at, $id, $subject, $from ) = self::head( $m );
		$to = PX_Mime::emails( PX_Mime::word( ( $h['to'] ?? '' ) . ' ' . ( $h['cc'] ?? '' ) ) );
		foreach ( self::$by as $pid => $p ) {
			if ( ! in_array( $p['email'], $to, true ) ) {
				$ref = array_intersect( PX_Mime::ids( ( $h['in-reply-to'] ?? '' ) . ' ' . ( $h['references'] ?? '' ) ), array_keys( self::$ids, $pid, true ) );
				if ( ! $ref ) {
					continue;
				}
			}
			$key = md5( 's|' . $pid . '|' . ( $id ?: "$at|$subject" ) );
			if ( self::known( $key ) ) {
				continue;
			}
			$local = PX_Store::local( $at );
			$kind  = 'moi';
			if ( ! $p['sent_at'] || 'main' === $p['sent_by'] && abs( strtotime( $p['sent_at'] ) - strtotime( $local ) ) < 2 * DAY_IN_SECONDS ) {
				$kind = 'envoi';
				self::patch( $pid, array( 'sent_at' => $local, 'sent_by' => 'boite', 'msgid' => mb_substr( $id, 0, 250 ), 'canceled' => 0 ) );
			} elseif ( ! $p['follow_at'] && '' === $p['stage'] && strtotime( $local ) > strtotime( $p['sent_at'] ) + DAY_IN_SECONDS ) {
				$kind = 'relance';
				self::patch( $pid, array( 'follow_at' => $local ) );
			}
			$body = 'envoi' === $kind ? '' : PX_Mime::fresh( PX_Mime::text( PX_Mime::parts( $im->body( $uid, 200000 ) ) ) );
			self::keep( $key, $pid, $kind, $b, $id, $subject, $from, $body, $at, array( 'done' => 1 ) );
		}
	}

	// ------------------------------------------------------------ messages reçus
	private static function received( PX_Imap $im, array $b, int $uid, array $m, bool $spam ): void {
		list( $h, $at, $id, $subject, $from ) = self::head( $m );
		if ( preg_match( '/^(report domain:|\[?dmarc|.*dmarc aggregate report)/i', $subject ) || preg_match( '/dmarc/i', $from ) && preg_match( '/zip|gzip|mixed/i', $h['content-type'] ?? '' ) ) {
			self::dmarc( $im->body( $uid, 3000000 ) );
			return;
		}
		if ( PX_Mime::is_bounce( $h, $from, $subject ) ) {
			self::bounce( $im, $b, $uid, $h, $at, $id, $subject, $from );
			return;
		}
		list( $pid, $thread ) = self::match( $h, $from, $at );
		if ( ! $pid || ( ! $thread && PX_Mime::bulk( $h ) ) ) {
			return;
		}
		$key = md5( 'r|' . $pid . '|' . ( $id ?: "$at|$subject" ) );
		if ( self::known( $key ) ) {
			return;
		}
		$text = PX_Mime::fresh( PX_Mime::text( PX_Mime::parts( $im->body( $uid ) ) ) );
		$auto = PX_Mime::auto( $h, $subject );
		list( $class, $certain ) = PX_Mime::meaning( $text, $auto );
		self::keep( $key, $pid, $auto ? 'absence' : 'reponse', $b, $id, $subject, $from, $text, $at, array( 'class' => $class, 'sure' => $certain ? 1 : 0, 'done' => $certain ? 1 : 0, 'spam' => $spam ? 1 : 0 ) );
		if ( $auto ) {
			return;
		}
		if ( 'refus' === $class && $certain ) {
			PX_Store::refuse( $pid, PX_Store::local( $at ) );
			self::$by[ $pid ]['stage'] = 'perdu';
		} elseif ( '' === self::$by[ $pid ]['stage'] ) {
			self::patch( $pid, array( 'stage' => 'repondu' ) );
		}
		if ( self::$by[ $pid ]['bounce'] ) { // la personne a répondu : le mail était bien arrivé
			self::patch( $pid, array( 'bounce' => '', 'bounce_why' => '', 'bounce_at' => null ) );
		}
	}

	/** Prospect à l'origine d'un message : fil de discussion, puis adresse, puis domaine de l'entreprise. @return array [ prospect, dans le fil ] */
	private static function match( array $h, string $from, int $at ): array {
		foreach ( PX_Mime::ids( ( $h['in-reply-to'] ?? '' ) . ' ' . ( $h['references'] ?? '' ) ) as $i ) {
			if ( isset( self::$ids[ $i ] ) ) {
				return array( self::$ids[ $i ], true );
			}
		}
		$dom  = substr( strrchr( $from, '@' ) ?: '@', 1 );
		$best = 0;
		$last = '';
		if ( '' === $dom ) {
			return array( 0, false );
		}
		foreach ( self::$by as $pid => $p ) {
			if ( ! $p['sent_at'] || PX_Store::local( $at + 300 ) < $p['sent_at'] ) {
				continue;
			}
			if ( $p['email'] === $from ) {
				return array( $pid, false );
			}
			$site = preg_replace( '/^www\./', '', strtolower( (string) wp_parse_url( $p['site'], PHP_URL_HOST ) ) );
			if ( ! preg_match( self::PUBLIC_MAIL, $dom ) && ( substr( strrchr( $p['email'], '@' ), 1 ) === $dom || $site === $dom ) && $p['sent_at'] > $last ) {
				$best = $pid;
				$last = $p['sent_at'];
			}
		}
		return array( $best, false );
	}

	private static function bounce( PX_Imap $im, array $b, int $uid, array $h, int $at, string $id, string $subject, string $from ): void {
		$r   = PX_Mime::bounce( $im->body( $uid ), $h );
		$pid = 0;
		foreach ( $r['ids'] as $i ) {
			$pid = $pid ?: ( self::$ids[ $i ] ?? 0 );
		}
		foreach ( self::$by as $k => $p ) {
			if ( ! $pid && in_array( $p['email'], $r['to'], true ) && $p['sent_at'] ) {
				$pid = $k;
			}
		}
		if ( ! $pid ) {
			return;
		}
		$key = md5( 'b|' . $pid . '|' . ( $id ?: "$at|$subject" ) );
		if ( self::known( $key ) ) {
			return;
		}
		$late = $r['late'];
		self::keep( $key, $pid, $late ? 'retard' : 'rebond', $b, $id, $subject, $from, $r['said'], $at, array( 'class' => $r['why'], 'code' => mb_substr( $r['status'], 0, 20 ), 'sure' => 1, 'done' => $late ? 1 : 0 ) );
		if ( $late && 'hard' === self::$by[ $pid ]['bounce'] ) {
			return;
		}
		self::patch( $pid, array( 'bounce' => $late ? 'soft' : 'hard', 'bounce_why' => $r['why'], 'bounce_at' => PX_Store::local( $at ) ) );
	}

	public static function dmarc( string $raw ): int {
		$dom = PX_Store::settings()['domain'];
		$n   = 0;
		foreach ( PX_Mime::dmarc( $raw ) as $r ) {
			if ( '' !== $dom && $r['domain'] !== $dom ) {
				continue;
			}
			unset( $r['domain'] );
			$n += PX_Store::run( 'INSERT IGNORE INTO ' . PX_Store::t( 'dmarc' ) . ' (ukey,org,day_from,day_to,ip,n,disposition,dkim,spf) VALUES (%s,%s,%s,%s,%s,%d,%s,%d,%d)', array( $r['ukey'], $r['org'], $r['day_from'], $r['day_to'], $r['ip'], $r['n'], $r['disposition'], $r['dkim'], $r['spf'] ) );
		}
		self::$n['dmarc'] = ( self::$n['dmarc'] ?? 0 ) + $n;
		return $n;
	}
}
