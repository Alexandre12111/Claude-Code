<?php
/** Ce qui mérite une notification ou la pastille de l'icône. */
defined( 'ABSPATH' ) || exit;

class RV_Alerts {

	const TYPES = array(
		'confirmer' => array( 'Revenu à confirmer', 'À partir du 25 du mois, pour vos revenus récurrents' ),
		'annee'     => array( 'Votre année en images', 'Une fois par an, fin décembre' ),
	);

	/** Revenus récurrents attendus et pas encore saisis (même règle que Calc.pending) : [ source, mois ]. Le mois en cours compte à partir du 25. */
	public static function pending( ?string $today = null ): array {
		$today = $today ?: current_time( 'Y-m-d' );
		$now   = substr( $today, 0, 7 );
		$out   = array();
		foreach ( RV_Store::rows( 'SELECT * FROM ' . RV_Store::t( 'sources' ) . " WHERE recurring_since IS NOT NULL AND recurring_since<>''" ) as $s ) {
			$have = array_column( RV_Store::rows( 'SELECT DISTINCT month FROM ' . RV_Store::t( 'entries' ) . ' WHERE source_id=%d ORDER BY month', array( (int) $s['id'] ) ), 'month' );
			if ( ! $have ) {
				continue;
			}
			$skip = array_merge( $have, explode( ',', (string) $s['skips'] ) );
			$from = max( self::shift( $s['recurring_since'], 1 ), self::shift( $now, -11 ), self::shift( $have[0], 1 ) );
			for ( $m = $from; $m <= $now; $m = self::shift( $m, 1 ) ) {
				if ( ! in_array( $m, $skip, true ) && ( $m < $now || (int) substr( $today, 8 ) >= 25 ) ) {
					$out[] = array( 'source' => $s, 'month' => $m );
				}
			}
		}
		return $out;
	}

	private static function shift( string $m, int $n ): string {
		$t = (int) substr( $m, 0, 4 ) * 12 + (int) substr( $m, 5, 2 ) - 1 + $n;
		return sprintf( '%04d-%02d', intdiv( $t, 12 ), $t % 12 + 1 );
	}

	public static function count(): int {
		return count( self::pending() );
	}

	public static function all(): array {
		$out = array();
		foreach ( self::pending() as $p ) {
			$out[] = array( 'key' => "confirmer:{$p['source']['id']}:{$p['month']}", 'type' => 'confirmer', 'title' => 'Revenu à confirmer',
				'body' => $p['source']['name'] . ', ' . wp_date( 'F Y', strtotime( $p['month'] . '-15' ) ) . '.', 'hash' => '#/' );
		}
		$y = self::film_year();
		if ( $y ) {
			$out[] = array( 'key' => "annee:$y", 'type' => 'annee', 'title' => "Votre année $y en images est prête", 'body' => 'Un petit film de vos douze mois.', 'hash' => '#/?film=1' );
		}
		return $out;
	}

	/** Année à raconter : la sienne à partir du 26 décembre, la précédente en janvier. Zéro sinon, ou sans données. */
	private static function film_year(): int {
		$t = current_time( 'Y-m-d' );
		$y = substr( $t, 5 ) >= '12-26' ? (int) substr( $t, 0, 4 ) : ( '01' === substr( $t, 5, 2 ) ? (int) substr( $t, 0, 4 ) - 1 : 0 );
		return $y && (int) ( RV_Store::rows( 'SELECT COUNT(DISTINCT month) n FROM ' . RV_Store::t( 'entries' ) . ' WHERE month LIKE %s', array( "$y-%" ) )[0]['n'] ?? 0 ) >= 6 ? $y : 0;
	}
}
