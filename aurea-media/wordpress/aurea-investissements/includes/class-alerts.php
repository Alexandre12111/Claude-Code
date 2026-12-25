<?php
/** Ce qui mérite une notification ou la pastille de l'icône. */
defined( 'ABSPATH' ) || exit;

class IV_Alerts {

	const TYPES = array(
		'cours'     => array( 'Forte variation', "Quand une de vos lignes bouge beaucoup en une séance (seuil dans les calculs, plus bas)" ),
		'programme' => array( 'Échéance à confirmer', 'Mensualité d\'emprunt ou versement programmé' ),
		'dividende' => array( 'Dividendes du mois', 'Au début des mois où vos actions versent habituellement' ),
		'annee'     => array( 'Votre année en images', 'Une fois par an, fin décembre' ),
	);

	private static function days( string $a, string $b ): int {
		return (int) round( ( strtotime( $b ) - strtotime( $a ) ) / 86400 );
	}

	/** Échéances et programmes du dernier mois, pas encore traités (mêmes règles que Calc.pending, sur une période courte). */
	public static function pending( ?string $today = null ): array {
		$today = $today ?: current_time( 'Y-m-d' );
		$from  = gmdate( 'Y-m-d', strtotime( "$today -31 days" ) );
		$d     = IV_Store::all();
		$out   = array();
		foreach ( $d['loans'] as $l ) {
			if ( ! $l['propose'] || ! $l['payment_cents'] ) {
				continue;
			}
			$mine = array_filter( $d['repays'], function ( $r ) use ( $l ) { return $r['loan_id'] === $l['id']; } );
			$left = $l['balance_cents'] - array_sum( array_map( function ( $r ) use ( $l ) { return $r['date'] > $l['balance_date'] ? $r['amount_cents'] - $r['interest_cents'] - $r['insurance_cents'] : 0; }, $mine ) );
			foreach ( array( substr( $from, 0, 7 ), substr( $today, 0, 7 ) ) as $m ) {
				$date = "$m-" . sprintf( '%02d', $l['day'] );
				if ( $left > 0 && $date > $l['balance_date'] && $date >= $from && $date <= $today && ! in_array( $m, explode( ',', $l['skips'] ), true ) && ! array_filter( $mine, function ( $r ) use ( $m ) { return ! $r['extra'] && substr( $r['date'], 0, 7 ) === $m; } ) ) {
					$out[ "emprunt:{$l['id']}:$m" ] = array( 'name' => $l['name'], 'date' => $date );
				}
			}
		}
		$names = array_column( $d['assets'], 'name', 'id' );
		$loans = array_column( $d['loans'], 'name', 'id' );
		foreach ( $d['plans'] as $p ) {
			for ( $k = 0; $k < 1200; $k++ ) {
				$t    = (int) substr( $p['start'], 0, 4 ) * 12 + (int) substr( $p['start'], 5, 2 ) - 1 + $k * $p['every'];
				$m    = sprintf( '%04d-%02d', intdiv( $t, 12 ), $t % 12 + 1 );
				$date = min( "$m-" . substr( $p['start'], 8 ), gmdate( 'Y-m-t', strtotime( "$m-01" ) ) );
				if ( $date > $today || ( $p['until'] && $date > $p['until'] ) ) {
					break;
				}
				if ( $date >= $from && ! in_array( $date, explode( ',', $p['skips'] ), true ) && ! self::settled( $d, $p, $date ) ) {
					$out[ "plan:{$p['id']}:$date" ] = array( 'name' => $p['loan_id'] ? ( $loans[ $p['loan_id'] ] ?? '' ) : ( $names[ $p['asset_id'] ] ?? '' ), 'date' => $date );
				}
				if ( ! $p['every'] ) {
					break;
				}
			}
		}
		return $out;
	}

	private static function settled( array $d, array $p, string $date ): bool {
		foreach ( $p['loan_id'] ? $d['repays'] : $d['ops'] as $o ) {
			if ( ( $p['loan_id'] ? $o['loan_id'] !== $p['loan_id'] : $o['asset_id'] !== $p['asset_id'] || ! in_array( $o['type'], array( 'achat', 'versement' ), true ) ) ) {
				continue;
			}
			if ( $o['plan_ref'] ) {
				list( $id, $day ) = explode( ':', $o['plan_ref'] );
				if ( (int) $id === $p['id'] && ( ! $p['every'] || abs( self::days( $day, $date ) ) < 15 ) ) {
					return true;
				}
			} elseif ( ! $p['loan_id'] && ( ! $p['account_id'] || $o['account_id'] === $p['account_id'] ) && substr( $o['date'], 0, 7 ) === substr( $date, 0, 7 ) && abs( self::days( $o['date'], $date ) ) <= 10 && abs( $o['amount_cents'] - $p['amount_cents'] ) <= $p['amount_cents'] * 0.3 ) {
				return true;
			}
		}
		return false;
	}

	public static function count(): int {
		return count( self::pending() );
	}

	/** Quantité détenue aujourd'hui, par support coté. */
	private static function held(): array {
		$q = array();
		foreach ( IV_Store::rows( 'SELECT asset_id, account_id, type, qty FROM ' . IV_Store::t( 'ops' ) . " WHERE type IN ('initial','achat','vente','split') ORDER BY date, FIELD(type,'initial','achat','split','vente'), id" ) as $o ) {
			$k       = $o['asset_id'] . ':' . $o['account_id'];
			$q[ $k ] = 'split' === $o['type'] ? ( $q[ $k ] ?? 0 ) * $o['qty'] : ( $q[ $k ] ?? 0 ) + ( 'vente' === $o['type'] ? -1 : 1 ) * $o['qty'];
		}
		$out = array();
		foreach ( $q as $k => $n ) {
			$out[ (int) $k ] = ( $out[ (int) $k ] ?? 0 ) + $n;
		}
		return array_filter( $out, function ( $n ) { return $n > 1e-9; } );
	}

	public static function all(): array {
		$out   = array();
		$today = current_time( 'Y-m-d' );
		$s     = IV_Store::settings();
		$held  = self::held();
		foreach ( self::pending() as $k => $p ) {
			$out[] = array( 'key' => $k, 'type' => 'programme', 'title' => 'Échéance à confirmer', 'body' => $p['name'] . ', ' . wp_date( 'j F', strtotime( $p['date'] ) ) . '.', 'hash' => '#/versements' );
		}
		$assets = array_filter( IV_Store::all()['assets'], function ( $a ) use ( $held ) { return ! $a['watch'] && isset( $held[ $a['id'] ] ); } );
		foreach ( $assets as $a ) {
			if ( 'cote' !== $a['mode'] || ! $a['price'] || ! $a['prev_price'] || ! $a['price_date'] || self::days( $a['price_date'], $today ) > 1 ) {
				continue;
			}
			$v = $a['price'] / $a['prev_price'] - 1;
			if ( abs( $v ) * 100 >= $s['alert_pct'] ) { // le cours d'un titre est public : votre montant, lui, n'est jamais écrit
				$out[] = array( 'key' => "cours:{$a['id']}:{$a['price_date']}", 'type' => 'cours', 'title' => $a['name'] . ( $v > 0 ? ' en forte hausse' : ' en forte baisse' ), 'body' => ( $v > 0 ? '+' : '' ) . number_format( $v * 100, 1, ',', ' ' ) . ' % depuis la séance précédente.', 'hash' => '#/support?id=' . $a['id'] );
			}
		}
		$m    = (int) substr( $today, 5, 2 );
		$paid = array_column( IV_Store::rows( 'SELECT DISTINCT asset_id FROM ' . IV_Store::t( 'ops' ) . " WHERE type='dividende' AND date>=%s", array( substr( $today, 0, 7 ) . '-01' ) ), 'asset_id' );
		$l    = array();
		foreach ( IV_Reference::all( $assets, (array) $s['refs'] ) as $id => $r ) {
			if ( ! empty( ( (array) $r['divs'] )[ $m ] ) && ! in_array( (string) $id, array_map( 'strval', $paid ), true ) ) {
				$l[] = array_column( $assets, 'name', 'id' )[ $id ];
			}
		}
		if ( $l ) {
			$out[] = array( 'key' => 'dividende:' . substr( $today, 0, 7 ), 'type' => 'dividende', 'title' => count( $l ) > 1 ? 'Dividendes attendus ce mois ci' : 'Dividende attendu ce mois ci', 'body' => implode( ', ', array_slice( $l, 0, 4 ) ) . ( count( $l ) > 4 ? '…' : '.' ), 'hash' => '#/analyse?v=dividendes' );
		}
		$y = substr( $today, 5 ) >= '12-26' ? substr( $today, 0, 4 ) : ( '01' === substr( $today, 5, 2 ) ? (string) ( (int) $today - 1 ) : '' );
		if ( $y && IV_Store::rows( 'SELECT id FROM ' . IV_Store::t( 'ops' ) . ' WHERE date BETWEEN %s AND %s LIMIT 1', array( "$y-01-01", "$y-12-31" ) ) ) {
			$out[] = array( 'key' => "annee:$y", 'type' => 'annee', 'title' => "Votre année $y en images est prête", 'body' => 'Un petit film de vos investissements.', 'hash' => '#/?film=1' );
		}
		return $out;
	}
}
