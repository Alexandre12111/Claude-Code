<?php
/** Essais de placement (réception ou indésirables), note de santé et son historique. */
defined( 'ABSPATH' ) || exit;

class PX_Tests {

	const PLACES = array( 'attente' => 'En attente', 'reception' => 'Boîte de réception', 'promo' => 'Onglet Promotions', 'spam' => 'Indésirables', 'absent' => 'Jamais arrivé' );

	/** Un essai : vous envoyez vous-même le mail à vos boîtes témoins, l'application regarde ensuite où il arrive. */
	public static function create( string $subject, int $pid ): int {
		$subject = PX_Store::text( $subject, 250 );
		if ( '' === $subject ) {
			throw new PX_Error( "Indiquez l'objet du mail d'essai." );
		}
		$seeds = array_filter( PX_Store::boxes(), function ( $b ) { return 'temoin' === $b['kind']; } );
		if ( ! $seeds ) {
			throw new PX_Error( 'Ajoutez au moins une boîte témoin dans les réglages.' );
		}
		return PX_Store::tx( function () use ( $subject, $pid, $seeds ) {
			$id = PX_Store::insert( 'tests', array( 'at' => PX_Store::now(), 'subject' => $subject, 'prospect_id' => $pid ) );
			foreach ( $seeds as $b ) {
				PX_Store::insert( 'places', array( 'test_id' => $id, 'seed' => $b['id'], 'address' => $b['user'] ) );
			}
			return $id;
		} );
	}

	/** Constat fait à la main (Outlook, Hotmail, Orange…). */
	public static function place( int $id, string $place ): void {
		if ( ! isset( self::PLACES[ $place ] ) || ! PX_Store::run( 'UPDATE ' . PX_Store::t( 'places' ) . ' SET place=%s, at=%s WHERE id=%d', array( $place, PX_Store::now(), $id ) ) ) {
			throw new PX_Error( 'Constat impossible.' );
		}
	}

	public static function delete( int $id ): void {
		PX_Store::run( 'DELETE FROM ' . PX_Store::t( 'places' ) . ' WHERE test_id=%d', array( $id ) );
		PX_Store::run( 'DELETE FROM ' . PX_Store::t( 'tests' ) . ' WHERE id=%d', array( $id ) );
	}

	private static function open( string $seed ): array {
		return PX_Store::rows( 'SELECT p.id, t.subject, t.at FROM ' . PX_Store::t( 'places' ) . ' p JOIN ' . PX_Store::t( 'tests' ) . " t ON t.id=p.test_id WHERE p.seed=%s AND p.place IN ('attente','absent') AND t.at > %s ORDER BY t.at DESC", array( $seed, PX_Store::local( time() - 5 * DAY_IN_SECONDS ) ) );
	}

	/** Cherche les essais en cours dans une boîte témoin. */
	public static function look( PX_Imap $im, array $b ): void {
		$open = self::open( $b['id'] );
		if ( ! $open ) {
			return;
		}
		$f    = $im->folders();
		$from = PX_Store::settings()['from'];
		$zone = wp_timezone();
		foreach ( array( 'inbox' => 'reception', 'spam' => 'spam' ) as $k => $place ) {
			if ( ! isset( $f[ $k ] ) ) {
				continue;
			}
			$im->open( $f[ $k ] );
			$promo = 'inbox' === $k && $im->gmail() ? $im->search( 'X-GM-RAW "category:promotions newer_than:6d"' ) : array();
			$uids  = array_slice( $im->search( 'SINCE ' . gmdate( 'j-M-Y', time() - 6 * DAY_IN_SECONDS ) ), -120 );
			if ( ! $uids ) {
				continue;
			}
			foreach ( $im->heads( $uids ) as $u => $m ) {
				$h  = PX_Mime::headers( $m['head'] );
				$by = PX_Mime::emails( PX_Mime::word( $h['from'] ?? '' ) );
				foreach ( $open as $o ) {
					$t = ( new DateTime( $o['at'], $zone ) )->getTimestamp();
					if ( ( '' === $from || in_array( $from, $by, true ) ) && self::same( PX_Mime::word( $h['subject'] ?? '' ), $o['subject'] ) && $m['at'] >= $t - 900 ) {
						PX_Store::set( 'places', (int) $o['id'], array( 'place' => in_array( $u, $promo, true ) ? 'promo' : $place, 'at' => PX_Store::local( $m['at'] ), 'auth' => self::auth( $h['authentication-results'] ?? '' ) ) );
					}
				}
			}
		}
	}

	private static function same( string $a, string $b ): bool {
		$n = function ( $s ) { return strtolower( remove_accents( preg_replace( '/[\s\x{00a0}\x{202f}]+/u', ' ', str_replace( '’', "'", trim( $s ) ) ) ) ); };
		return $n( $a ) === $n( $b );
	}

	/** « spf=pass dkim=pass dmarc=pass » tel que vu par la messagerie qui a reçu le mail. */
	private static function auth( string $h ): string {
		$out = array();
		foreach ( array( 'spf', 'dkim', 'dmarc' ) as $k ) {
			if ( preg_match_all( "/\b$k=(\w+)/i", $h, $m ) ) {
				$l     = array_map( 'strtolower', $m[1] );
				$out[] = "$k=" . ( in_array( 'pass', $l, true ) ? 'pass' : $l[0] );
			}
		}
		return implode( ' ', $out );
	}

	/** Un jour sans arrivée dans une boîte lue automatiquement : le mail est déclaré perdu. */
	public static function expire(): void {
		$auto = array_column( array_filter( PX_Store::boxes(), function ( $b ) { return '' !== $b['host'] && '' === $b['error']; } ), 'id' );
		foreach ( $auto as $id ) {
			PX_Store::run( 'UPDATE ' . PX_Store::t( 'places' ) . ' p JOIN ' . PX_Store::t( 'tests' ) . " t ON t.id=p.test_id SET p.place='absent', p.at=%s WHERE p.seed=%s AND p.place='attente' AND t.at < %s", array( PX_Store::now(), $id, PX_Store::local( time() - DAY_IN_SECONDS ) ) );
		}
	}

	// ------------------------------------------------------------ note de santé
	/**
	 * Sur 100, avec le détail. Un critère sans donnée ne compte pas : « known » dit quelle part de la note est réellement mesurée.
	 * @return array{score:?int,known:int,parts:array}
	 */
	public static function health(): array {
		$s    = PX_Store::settings();
		$p    = PX_Store::t( 'prospects' );
		$from = PX_Store::local( time() - 30 * DAY_IN_SECONDS );
		$q    = PX_Store::rows( "SELECT COUNT(*) n, SUM(bounce='hard') b, SUM(bounce='hard' AND bounce_why='spam') sp FROM $p WHERE sent_at >= %s", array( $from ) )[0];
		$old  = (int) PX_Store::rows( 'SELECT COUNT(*) n FROM ' . PX_Store::t( 'messages' ) . " WHERE kind='rebond' AND sure=2 AND at >= %s", array( $from ) )[0]['n']; // adresses corrigées depuis : le premier envoi reste compté
		$n    = (int) $q['n'] + $old;
		$b    = (int) $q['b'] + $old;
		$part = array();
		$add  = function ( $k, $label, $max, $got, $said ) use ( &$part ) {
			$part[] = array( 'k' => $k, 'label' => $label, 'max' => $max, 'got' => null === $got ? null : (int) round( $got ), 'said' => $said );
		};
		$dns = array_column( PX_Dns::last()['items'], 'state', 'k' );
		foreach ( array( 'spf' => 'SPF', 'dkim' => 'DKIM', 'dmarc' => 'DMARC' ) as $k => $l ) {
			$st = $dns[ $k ] ?? 'inconnu';
			$add( $k, $l, 10, 'inconnu' === $st ? null : ( array( 'ok' => 10, 'warn' => 7, 'bad' => 0 )[ $st ] ), array( 'ok' => 'En place', 'warn' => 'À compléter', 'bad' => 'Absent ou incorrect', 'inconnu' => 'Pas encore contrôlé' )[ $st ] );
		}
		$rate = $n ? 100 * $b / $n : 0;
		$pct  = str_replace( '.', ',', (string) round( $rate, 1 ) );
		// quelques envois ne disent rien, sauf si plusieurs reviennent déjà
		$add( 'rebond', 'Mails non délivrés', 30, $n < 20 && $b < 2 ? null : 30 * max( 0, min( 1, ( $s['stop'] - $rate ) / max( 0.1, $s['stop'] - $s['warn'] / 2 ) ) ), $n ? "$b sur $n en 30 jours, soit $pct %" . ( $n < 20 ? ', échantillon encore faible' : '' ) : 'Aucun envoi sur 30 jours' );
		$sp = (int) $q['sp'];
		$add( 'refus', 'Refus pour indésirable', 10, $n < 20 && ! $sp ? null : max( 0, 10 - 5 * $sp ), $sp ? $sp . ' refus' : ( $n ? 'Aucun refus' : 'Aucun envoi sur 30 jours' ) );
		$t = PX_Store::rows( 'SELECT SUM(p.place IN (\'reception\',\'promo\')) ok, SUM(p.place<>\'attente\') n FROM ' . PX_Store::t( 'places' ) . ' p JOIN ' . PX_Store::t( 'tests' ) . ' t ON t.id=p.test_id WHERE t.at >= %s', array( $from ) )[0];
		$tn = (int) $t['n'];
		$add( 'place', 'Essais de placement', 20, $tn ? 20 * $t['ok'] / $tn : null, $tn ? (int) $t['ok'] . " sur $tn en boîte de réception" : 'Aucun essai sur 30 jours' );
		$l = array_filter( PX_Dns::last()['items'], function ( $i ) { return 'liste' === $i['k'] && 'inconnu' !== $i['state']; } );
		$x = array_filter( $l, function ( $i ) { return 'bad' === $i['state']; } );
		$add( 'liste', 'Listes de blocage', 10, $l ? ( $x ? 0 : 10 ) : null, $l ? ( $x ? 'Un domaine est bloqué' : 'Aucun blocage connu' ) : 'Non vérifiable pour le moment' );
		$max = array_sum( array_map( function ( $i ) { return null === $i['got'] ? 0 : $i['max']; }, $part ) );
		$got = array_sum( array_column( $part, 'got' ) );
		return array( 'score' => $max >= 20 ? (int) round( 100 * $got / $max ) : null, 'known' => $max, 'parts' => $part, 'sent' => $n, 'bounced' => $b, 'rate' => round( $rate, 2 ) );
	}

	/** Une ligne par jour, contrôle DNS compris. */
	public static function snapshot(): void {
		$day = substr( PX_Store::now(), 0, 10 );
		$dns = PX_Dns::last();
		if ( '' !== PX_Store::settings()['domain'] && substr( (string) $dns['at'], 0, 10 ) !== $day ) {
			PX_Dns::check();
		}
		$h = self::health();
		PX_Store::run( 'DELETE FROM ' . PX_Store::t( 'health' ) . ' WHERE day=%s', array( $day ) );
		PX_Store::insert( 'health', array( 'day' => $day, 'score' => $h['score'], 'data' => (string) wp_json_encode( $h['parts'] ) ) );
	}
}
