<?php
/** Ce qui mérite une notification ou la pastille de l'icône. */
defined( 'ABSPATH' ) || exit;

class AC_Alerts {

	const TYPES = array(
		'echeance'   => array( 'Échéances fiscales', 'TVA, impôt, CFE : sept jours avant, puis le jour même' ),
		'operations' => array( 'Opérations à catégoriser', "Quand de nouvelles opérations bancaires attendent" ),
		'abonnement' => array( "Hausse de prix d'un abonnement", 'Quand un prélèvement régulier augmente' ),
	);

	/** Échéances non faites, en retard de moins de deux mois ou à moins de huit jours. */
	private static function due(): array {
		$t = AC_DB::today();
		return array_values( array_filter( AC_Calendar::items( gmdate( 'Y-m-d', strtotime( "$t -60 days" ) ), gmdate( 'Y-m-d', strtotime( "$t +7 days" ) ) ), function ( $i ) { return ! $i['done']; } ) );
	}

	private static function waiting(): int {
		return AC_DB::ival( "SELECT COUNT(*) FROM {bank_transactions} WHERE status IN ('a_traiter','propose')" );
	}

	public static function count(): int {
		return self::waiting() + count( self::due() );
	}

	public static function all(): array {
		$out = array();
		foreach ( self::due() as $i ) {
			$soon  = $i['days'] > 0;
			$when  = $i['days'] < 0 ? 'En retard, à faire dès que possible.' : ( $soon ? ( 1 === (int) $i['days'] ? 'À faire demain au plus tard.' : 'À faire avant le ' . wp_date( 'j F', strtotime( $i['due'] ) ) . '.' ) : "C'est aujourd'hui." );
			$out[] = array( 'key' => 'echeance:' . $i['key'] . ( $soon ? ':avant' : ':jour' ), 'type' => 'echeance', 'title' => $i['title'], 'body' => $when, 'hash' => $i['link'] && 0 === strpos( $i['link'], '#' ) ? $i['link'] : '#/echeances' );
		}
		$n = self::waiting();
		if ( $n ) {
			$out[] = array( 'key' => 'operations:' . AC_DB::ival( "SELECT MAX(id) FROM {bank_transactions} WHERE status IN ('a_traiter','propose')" ), 'type' => 'operations',
				'title' => $n > 1 ? "$n opérations à catégoriser" : 'Une opération à catégoriser', 'body' => 'Quelques secondes suffisent avec le tri à la chaîne.', 'hash' => '#/operations?tri=1' );
		}
		$t = AC_DB::today();
		foreach ( AC_Subscriptions::all() as $s ) {
			if ( $s['active'] && $s['rise'] && $s['rise']['date'] >= gmdate( 'Y-m-d', strtotime( "$t -20 days" ) ) ) {
				$out[] = array( 'key' => "abonnement:{$s['key']}:{$s['rise']['date']}", 'type' => 'abonnement', 'title' => "{$s['name']} a augmenté", 'body' => 'Dernier prélèvement : ' . number_format( $s['rise']['pct'] * 100, 0, ',', ' ' ) . ' % de plus que le précédent.', 'hash' => '#/operations?tab=abonnements' );
			}
		}
		return $out;
	}
}
