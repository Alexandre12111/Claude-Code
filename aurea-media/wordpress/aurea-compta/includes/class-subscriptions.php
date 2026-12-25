<?php
/**
 * Abonnements : prélèvements qui reviennent à intervalle régulier pour un montant proche, coût ramené à l'année et hausses de prix.
 * Tout est déduit des opérations bancaires : rien à saisir.
 */
defined( 'ABSPATH' ) || exit;

class AC_Subscriptions {

	/** Rythmes : [écart minimal, écart maximal en jours, échéances par an, nombre minimal de prélèvements]. */
	const RHYTHMS = array( 'mois' => array( 26, 36, 12, 3 ), 'trimestre' => array( 84, 98, 4, 3 ), 'an' => array( 350, 380, 1, 2 ) );
	/** En dessous de 4 %, un écart vient souvent du cours du dollar : ce n'est pas une hausse de prix. */
	const RISE = 0.04;

	private static function gap( string $a, string $b ): int {
		return (int) round( ( strtotime( $b ) - strtotime( $a ) ) / 86400 );
	}

	/** @return array Séries repérées dans une liste de prélèvements d'un même fournisseur, triés par date : [ [ rythme, opérations ] ]. */
	public static function series( array $tx ): array {
		$open = array();
		foreach ( $tx as $t ) {
			$best = null;
			foreach ( $open as $i => $s ) {
				$last = end( $s['tx'] );
				$g    = self::gap( $last['date'], $t['date'] );
				$diff = abs( $t['cents'] - $last['cents'] ) / $last['cents'];
				if ( $diff > 0.35 ) {
					continue;
				}
				foreach ( $s['rhythm'] ? array( $s['rhythm'] ) : array_keys( self::RHYTHMS ) as $r ) {
					list( $min, $max ) = self::RHYTHMS[ $r ];
					$missed = 'mois' === $r && $g > $max && $g <= 2 * $max && $g >= 2 * $min; // un mois sauté (carte refusée, facture groupée) ne casse pas la série
					if ( ( ( $g >= $min && $g <= $max ) || ( $s['rhythm'] && $missed ) ) && ( null === $best || $diff < $best[1] ) ) {
						$best = array( $i, $diff, $r );
					}
				}
			}
			if ( $best ) {
				$open[ $best[0] ]['tx'][]   = $t;
				$open[ $best[0] ]['rhythm'] = $best[2];
			} else {
				$open[] = array( 'rhythm' => null, 'tx' => array( $t ) );
			}
		}
		$out = array();
		foreach ( $open as $s ) {
			if ( ! $s['rhythm'] ) {
				continue;
			}
			$n    = count( $s['tx'] );
			$same = 1 === count( array_unique( array_column( $s['tx'], 'cents' ) ) );
			if ( $n >= self::RHYTHMS[ $s['rhythm'] ][3] || ( 2 === $n && $same && 'mois' === $s['rhythm'] ) ) {
				$out[] = array( $s['rhythm'], $s['tx'] );
			}
		}
		return $out;
	}

	/** @return array Dernière hausse : ancien et nouveau montant, date, pourcentage ; null sinon. */
	private static function rise( array $tx ): ?array {
		for ( $i = count( $tx ) - 1; $i > 0; $i-- ) {
			$a = $tx[ $i - 1 ]['cents'];
			$b = $tx[ $i ]['cents'];
			if ( $b >= $a * ( 1 + self::RISE ) && end( $tx )['cents'] >= $a * ( 1 + self::RISE ) ) {
				return array( 'from' => $a, 'to' => $b, 'date' => $tx[ $i ]['date'], 'pct' => ( $b - $a ) / $a );
			}
			if ( $b < $a * ( 1 - self::RISE ) ) {
				return null; // le prix a baissé depuis
			}
		}
		return null;
	}

	public static function all( ?string $today = null ): array {
		$today  = $today ?: AC_DB::today();
		$groups = array();
		$own    = AC_Services::associate_names();
		foreach ( AC_DB::q( "SELECT t.id, t.date, t.amount_cents, t.counterparty, t.label, t.operation_type, (SELECT a.target_type FROM {allocations} a WHERE a.bank_transaction_id=t.id ORDER BY a.id LIMIT 1) kind,
			(SELECT c.name FROM {allocations} a JOIN {expenses} x ON x.id=a.target_id JOIN {categories} c ON c.id=x.category_id WHERE a.bank_transaction_id=t.id AND a.target_type='depense' LIMIT 1) category
			FROM {bank_transactions} t WHERE t.amount_cents<0 AND t.status<>'ignore' AND t.date>=? ORDER BY t.date, t.id", array( gmdate( 'Y-m-d', strtotime( "$today -26 months" ) ) ) ) as $t ) {
			$name = 'qonto_fee' === $t['operation_type'] ? 'Qonto' : ( $t['counterparty'] ?: $t['label'] );
			$key  = AC_Services::norm_name( $name );
			if ( '' === $key || ( $t['kind'] && 'depense' !== $t['kind'] && 'compte' !== $t['kind'] ) || AC_Services::is_tax_office( $name . ' ' . $t['label'] ) ) {
				continue;
			}
			foreach ( $own as $n ) {
				if ( AC_Services::name_similarity( $name, $n ) >= 0.99 ) {
					continue 2;
				}
			}
			$groups[ $key ][] = array( 'id' => (int) $t['id'], 'date' => $t['date'], 'cents' => -(int) $t['amount_cents'], 'name' => $name, 'category' => $t['category'] );
		}
		$out = array();
		foreach ( $groups as $key => $tx ) {
			$found = self::series( $tx );
			foreach ( $found as $n => list( $r, $s ) ) {
				$last   = end( $s );
				$year   = array_filter( $s, function ( $x ) use ( $today ) { return $x['date'] > gmdate( 'Y-m-d', strtotime( "$today -1 year" ) ); } );
				$rise   = self::rise( $s );
				$next   = gmdate( 'Y-m-d', strtotime( $last['date'] . ( 'an' === $r ? ' +1 year' : ( 'trimestre' === $r ? ' +3 months' : ' +1 month' ) ) ) );
				$out[]  = array(
					'key' => "$key:$r:$n", 'name' => $last['name'], 'category' => $last['category'], 'rhythm' => $r, 'amount_cents' => $last['cents'], 'yearly_cents' => $last['cents'] * self::RHYTHMS[ $r ][2],
					'paid_cents' => array_sum( array_column( $year, 'cents' ) ), 'since' => $s[0]['date'], 'last' => $last['date'], 'next' => $next, 'count' => count( $s ),
					'active' => self::gap( $last['date'], $today ) <= self::RHYTHMS[ $r ][1] + 12, 'rise' => $rise && self::gap( $rise['date'], $today ) <= 366 ? $rise : null,
					'history' => array_map( function ( $x ) { return array( 'id' => $x['id'], 'date' => $x['date'], 'cents' => $x['cents'] ); }, array_slice( $s, -13 ) ),
				);
			}
		}
		usort( $out, function ( $a, $b ) { return array( $b['active'], $b['yearly_cents'] ) <=> array( $a['active'], $a['yearly_cents'] ); } );
		return $out;
	}
}
