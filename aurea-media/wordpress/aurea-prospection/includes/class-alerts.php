<?php
/** Ce qui mérite une notification ou la pastille de l'icône. */
defined( 'ABSPATH' ) || exit;

class PX_Alerts {

	const TYPES = array(
		'reponse'   => array( 'Nouvelle réponse', 'Dès qu\'un prospect vous répond' ),
		'rebond'    => array( 'Mail non délivré', 'Adresse inexistante, boîte pleine, refus' ),
		'sante'     => array( 'Délivrabilité en baisse', 'Rebonds au-dessus du seuil, essai arrivé en indésirables, domaine bloqué' ),
		'confirmer' => array( 'Envoi non confirmé', 'Un mail prévu n\'apparaît pas dans vos envoyés' ),
		'programmer' => array( 'Mails à programmer', 'La veille, quand un mail n\'est pas encore programmé dans Gmail' ),
		'visite'    => array( 'Maquette très regardée', 'Un prospect revient sur sa maquette ou y passe du temps' ),
		'relance'   => array( 'Relances à faire', 'Une fois par jour, quand le délai est passé' ),
		'rdv'       => array( 'Rendez-vous du jour', 'Le matin même' ),
		'boite'     => array( 'Boîte mail illisible', 'Mot de passe changé ou serveur muet' ),
	);

	private static function p( string $where, array $a = array() ): array {
		return PX_Store::ints( PX_Store::rows( 'SELECT id,code,name,planned_at,bounce_why,bounce_at,rdv_at FROM ' . PX_Store::t( 'prospects' ) . " WHERE $where", $a ) );
	}

	/** Mails dont l'heure est passée de deux heures, sans trace dans la boîte. */
	public static function late(): array {
		return self::p( "sent_at IS NULL AND canceled=0 AND online=1 AND planned_at < %s", array( PX_Store::local( time() - 2 * HOUR_IN_SECONDS ) ) );
	}

	public static function follow(): array {
		return self::p( "sent_at IS NOT NULL AND sent_at < %s AND bounce<>'hard' AND stage='' AND follow_at IS NULL AND follow_skip=0 AND gone_at IS NULL", array( PX_Store::local( time() - PX_Store::settings()['delay'] * DAY_IN_SECONDS ) ) );
	}

	/** Mails des deux prochains jours absents de Gmail. Muet tant que vous n'avez jamais noté de programmation. */
	public static function soon(): array {
		if ( ! PX_Store::rows( 'SELECT id FROM ' . PX_Store::t( 'prospects' ) . ' WHERE sched_at IS NOT NULL LIMIT 1' ) ) {
			return array();
		}
		return self::p( 'sent_at IS NULL AND canceled=0 AND online=1 AND sched_at IS NULL AND planned_at BETWEEN %s AND %s', array( PX_Store::now(), substr( PX_Store::local( time() + 2 * DAY_IN_SECONDS ), 0, 10 ) . ' 23:59:59' ) );
	}

	/** Maquettes regardées au moins 45 secondes, ou rouvertes, depuis deux jours et sans réponse. */
	public static function hot(): array {
		return PX_Store::ints( PX_Store::rows( 'SELECT p.id, p.name, MAX(v.at) at, MAX(v.secs) secs, (SELECT COUNT(*) FROM ' . PX_Store::t( 'visits' ) . ' w WHERE w.prospect_id=p.id) n FROM ' . PX_Store::t( 'visits' ) . ' v JOIN ' . PX_Store::t( 'prospects' ) . " p ON p.id=v.prospect_id WHERE v.at > %s AND p.stage='' AND p.refused_at IS NULL GROUP BY p.id, p.name HAVING n > 1 OR secs >= 45", array( PX_Store::local( time() - 2 * DAY_IN_SECONDS ) ) ) );
	}

	private static function replies(): array {
		return PX_Store::rows( 'SELECT m.id, m.prospect_id, m.body, m.spam, p.name FROM ' . PX_Store::t( 'messages' ) . ' m JOIN ' . PX_Store::t( 'prospects' ) . " p ON p.id=m.prospect_id WHERE m.kind='reponse' AND m.done=0 ORDER BY m.at" );
	}

	public static function count(): int {
		return count( self::replies() ) + count( self::p( "rdv_at LIKE %s", array( current_time( 'Y-m-d' ) . '%' ) ) );
	}

	public static function all(): array {
		$out = array();
		$add = function ( $key, $type, $title, $body, $hash ) use ( &$out ) {
			$out[] = compact( 'key', 'type', 'title', 'body', 'hash' );
		};
		foreach ( self::replies() as $m ) {
			$add( "reponse:{$m['id']}", 'reponse', $m['name'] . ' vous a répondu', ( $m['spam'] ? 'Rangé dans vos indésirables. ' : '' ) . PX_Store::text( $m['body'], 110 ), "#/fiche/{$m['prospect_id']}" );
		}
		$day = current_time( 'Y-m-d' );
		foreach ( self::p( "bounce='hard' AND bounce_at > %s", array( PX_Store::local( time() - 3 * DAY_IN_SECONDS ) ) ) as $p ) {
			$add( "rebond:{$p['id']}:{$p['bounce_at']}", 'rebond', 'Mail non délivré', $p['name'] . ' : ' . strtolower( PX_Store::REASONS[ $p['bounce_why'] ] ?? 'raison inconnue' ) . '.', "#/fiche/{$p['id']}" );
		}
		$l = self::late();
		if ( $l ) {
			$add( "confirmer:$day", 'confirmer', count( $l ) > 1 ? count( $l ) . ' envois non confirmés' : 'Un envoi non confirmé', 'Absent de vos envoyés : ' . implode( ', ', array_slice( array_column( $l, 'name' ), 0, 3 ) ) . '.', '#/mails?f=confirmer' );
		}
		$g = self::soon();
		if ( $g && (int) current_time( 'G' ) >= 9 ) {
			$add( "programmer:$day", 'programmer', count( $g ) > 1 ? count( $g ) . ' mails à programmer' : 'Un mail à programmer', 'Départ dans les deux jours : ' . implode( ', ', array_slice( array_column( $g, 'name' ), 0, 3 ) ) . '.', '#/programmer' );
		}
		foreach ( self::hot() as $v ) {
			$add( "visite:{$v['id']}:" . substr( $v['at'], 0, 10 ), 'visite', $v['name'] . ' regarde sa maquette', $v['n'] > 1 ? "{$v['n']} visites. C'est le bon moment pour appeler." : "{$v['secs']} secondes sur la page. C'est le bon moment pour appeler.", "#/fiche/{$v['id']}" );
		}
		$f = self::follow();
		if ( $f && (int) current_time( 'G' ) >= 9 ) {
			$add( "relance:$day", 'relance', count( $f ) > 1 ? count( $f ) . ' relances à préparer' : 'Une relance à préparer', implode( ', ', array_slice( array_column( $f, 'name' ), 0, 3 ) ) . '.', '#/agenda' );
		}
		foreach ( self::p( 'rdv_at LIKE %s', array( "$day%" ) ) as $p ) {
			$add( "rdv:{$p['id']}:{$p['rdv_at']}", 'rdv', 'Rendez-vous à ' . mysql2date( 'G \h i', $p['rdv_at'] ), $p['name'] . '.', "#/fiche/{$p['id']}" );
		}
		foreach ( PX_Store::boxes() as $b ) {
			if ( $b['error'] ) {
				$add( "boite:{$b['id']}:$day", 'boite', 'Boîte mail illisible', "{$b['user']} : {$b['error']}", '#/reglages' );
			}
		}
		$h = PX_Tests::health();
		$s = PX_Store::settings();
		if ( $h['bounced'] >= 2 && $h['rate'] >= $s['warn'] ) {
			$stop = $h['rate'] >= $s['stop'];
			$add( 'sante:' . ( $stop ? 'stop' : 'warn' ) . ':' . substr( $day, 0, 7 ), 'sante', $stop ? 'Suspendez vos envois' : 'Trop de mails reviennent', str_replace( '.', ',', (string) $h['rate'] ) . ' % de mails non délivrés sur 30 jours.', '#/delivrabilite' );
		}
		foreach ( PX_Store::rows( 'SELECT id, address FROM ' . PX_Store::t( 'places' ) . " WHERE place='spam' AND at > %s", array( PX_Store::local( time() - 3 * DAY_IN_SECONDS ) ) ) as $x ) {
			$add( "sante:essai:{$x['id']}", 'sante', 'Essai arrivé en indésirables', $x['address'] . '.', '#/delivrabilite' );
		}
		foreach ( PX_Dns::last()['items'] as $i ) {
			if ( 'bad' === $i['state'] ) {
				$add( "sante:dns:{$i['k']}:" . substr( $day, 0, 7 ), 'sante', $i['label'], $i['said'], '#/delivrabilite' );
			}
		}
		return $out;
	}
}
