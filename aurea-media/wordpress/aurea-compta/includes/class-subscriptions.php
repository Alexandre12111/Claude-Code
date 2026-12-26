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

	/** Paiements par fournisseur sur 26 mois, hors impôts, salaires, apports et virements à soi même. */
	private static function groups( string $today ): array {
		$groups = array();
		$own    = AC_Services::associate_names();
		foreach ( AC_DB::q( "SELECT t.id, t.date, t.amount_cents, t.counterparty, t.label, t.operation_type, (SELECT a.target_type FROM {allocations} a WHERE a.bank_transaction_id=t.id ORDER BY a.id LIMIT 1) kind,
			x.ttc_cents, x.vat_cents, x.vat_regime, x.vat_recovery, c.name category, c.code category_code, c.rule category_rule
			FROM {bank_transactions} t
			LEFT JOIN {expenses} x ON x.id=(SELECT a.target_id FROM {allocations} a WHERE a.bank_transaction_id=t.id AND a.target_type='depense' ORDER BY a.id LIMIT 1)
			LEFT JOIN {categories} c ON c.id=x.category_id
			WHERE t.amount_cents<0 AND t.status<>'ignore' AND t.date>=? ORDER BY t.date, t.id", array( gmdate( 'Y-m-d', strtotime( "$today -26 months" ) ) ) ) as $t ) {
			$name = 'qonto_fee' === $t['operation_type'] ? 'Qonto' : ( $t['counterparty'] ?: $t['label'] );
			$key  = AC_Services::norm_name( $name );
			if ( '' === $key || 'personnel' === $t['category_rule'] || ( $t['kind'] && 'depense' !== $t['kind'] && 'compte' !== $t['kind'] ) || AC_Services::is_tax_office( $name . ' ' . $t['label'] ) ) {
				continue;
			}
			foreach ( $own as $n ) {
				if ( AC_Services::name_similarity( $name, $n ) >= 0.99 ) {
					continue 2;
				}
			}
			$cents = -(int) $t['amount_cents'];
			$cost  = null; // part réellement supportée : la TVA récupérée ne coûte rien
			if ( (int) $t['ttc_cents'] > 0 ) {
				$back = 'fr' === $t['vat_regime'] ? AC_Money::pct_of( (int) $t['vat_cents'], (int) $t['vat_recovery'] ) : 0;
				$cost = (int) round( $cents * ( (int) $t['ttc_cents'] - $back ) / (int) $t['ttc_cents'] );
			}
			$groups[ $key ][] = array( 'id' => (int) $t['id'], 'date' => $t['date'], 'cents' => $cents, 'cost' => $cost, 'name' => $name, 'category' => $t['category'], 'code' => $t['category_code'] );
		}
		return $groups;
	}

	/** Fiche d'un coût à partir de ses paiements. $variable : montant moyen de l'année au lieu du dernier. */
	private static function item( string $key, string $r, array $s, string $today, bool $variable = false ): array {
		$last   = end( $s );
		$year   = array_values( array_filter( $s, function ( $x ) use ( $today ) { return $x['date'] > gmdate( 'Y-m-d', strtotime( "$today -1 year" ) ); } ) );
		$rise   = $variable ? null : self::rise( $s );
		$mean   = $variable && count( $year ) > 1 ? array_slice( $year, -self::RHYTHMS[ $r ][2] ) : array( $last );
		$amount = (int) round( array_sum( array_column( $mean, 'cents' ) ) / count( $mean ) );
		$known  = array_values( array_filter( $mean, function ( $x ) { return null !== $x['cost']; } ) );
		$ratio  = $known ? array_sum( array_column( $known, 'cost' ) ) / array_sum( array_column( $known, 'cents' ) ) : null;
		return array(
			'key' => $key, 'name' => $last['name'], 'supplier' => $last['name'], 'category' => $last['category'], 'rhythm' => $r, 'amount_cents' => $amount, 'yearly_cents' => $amount * self::RHYTHMS[ $r ][2],
			'cost_cents' => null === $ratio ? null : (int) round( $amount * $ratio ), 'variable' => $variable,
			'paid_cents' => array_sum( array_column( $year, 'cents' ) ), 'since' => $s[0]['date'], 'last' => $last['date'], 'next' => self::after( $last['date'], $r ), 'count' => count( $s ),
			'active' => self::gap( $last['date'], $today ) <= self::RHYTHMS[ $r ][1] + 12, 'rise' => $rise && self::gap( $rise['date'], $today ) <= 366 ? $rise : null,
			'history' => array_map( function ( $x ) { return array( 'id' => $x['id'], 'date' => $x['date'], 'cents' => $x['cents'] ); }, array_slice( $s, -13 ) ),
			'type' => null, 'pid' => null, 'free' => false, 'suggest' => self::suggest( $last['name'], (string) $last['code'] ), 'tx' => $last['id'], 'all' => $s,
		);
	}

	private static function after( string $date, string $r ): string {
		return gmdate( 'Y-m-d', strtotime( $date . ( 'an' === $r ? ' +1 year' : ( 'trimestre' === $r ? ' +3 months' : ' +1 month' ) ) ) );
	}

	/** Type proposé, jamais appliqué seul : la société peut elle fonctionner sans ? */
	private static function suggest( string $name, string $code ): string {
		if ( in_array( $code, array( 'banque', 'loyer', 'assurances', 'honoraires', 'hebergement', 'impots' ), true ) ) {
			return 'necessaire';
		}
		return preg_match( '/DOMICIL|QONTO|ASSUR|HISCOX|COMPTAB|DOUGS|PENNYLANE|INDY|ENGIE|\bEDF\b|TOTAL ?ENERGIES|\bORANGE\b|\bSFR\b|BOUYGUES|\bFREE\b|IONOS|\bOVH|GANDI|HOSTINGER|O2SWITCH|INFOMANIAK|GREFFE|KANDBAZ|LEGALPLACE|DIGIDOM/', AC_Services::norm_name( $name ) ) ? 'necessaire' : 'abonnement';
	}

	// ------------------------------------------------------------ pointage

	const TYPES = array( 'necessaire', 'abonnement', 'ignore' );

	/** Coûts pointés : [ id, type, name, tx (un paiement de la série), key (fournisseur), cents, rhythm, variable, manual ] ou, sans banque, [ free, cents, vat, start, end ]. */
	private static function marks(): array {
		return array_values( array_filter( (array) get_option( AC_DB::opt( 'recurring' ), array() ), 'is_array' ) );
	}

	private static function near( int $a, int $b ): bool {
		return abs( $a - $b ) <= 0.35 * max( 1, $b );
	}

	/** Séries repérées, coûts pointés et coûts saisis, avec le détail interne des paiements (« all »). */
	private static function build( string $today ): array {
		$groups = self::groups( $today );
		$out    = array();
		foreach ( $groups as $key => $tx ) {
			foreach ( self::series( $tx ) as $n => list( $r, $s ) ) {
				$out[] = array( 'group' => $key ) + self::item( "$key:$r:$n", $r, $s, $today );
			}
		}
		$marks = self::marks();
		$taken = array(); // séries déjà pointées
		$used  = array(); // paiements déjà comptés
		$link  = array();
		// 1. la série qui contient le paiement pointé ; 2. à défaut, celle du même fournisseur au montant le plus proche (paiement importé à nouveau).
		foreach ( array( 'tx', 'key' ) as $pass ) {
			foreach ( $marks as $m => $p ) {
				if ( isset( $link[ $m ] ) ) {
					continue;
				}
				$best = null;
				foreach ( $out as $i => $x ) {
					if ( isset( $taken[ $i ] ) ) {
						continue;
					}
					if ( 'tx' === $pass ) {
						$ok = ! empty( $p['tx'] ) && in_array( (int) $p['tx'], array_column( $x['all'], 'id' ), true );
					} else {
						$ok = $x['group'] === ( $p['key'] ?? '' ) && self::near( $x['amount_cents'], (int) $p['cents'] );
					}
					if ( $ok && ( null === $best || abs( $x['amount_cents'] - $p['cents'] ) < abs( $out[ $best ]['amount_cents'] - $p['cents'] ) ) ) {
						$best = $i;
					}
				}
				if ( null !== $best && empty( $p['variable'] ) ) {
					$taken[ $best ] = true;
					$link[ $m ]     = $best;
				}
			}
		}
		foreach ( $link as $m => $i ) {
			$p         = $marks[ $m ];
			$out[ $i ] = array_merge( $out[ $i ], array( 'type' => $p['type'], 'pid' => $p['id'], 'name' => $p['name'] ?: $out[ $i ]['name'] ) );
			foreach ( $out[ $i ]['all'] as $x ) {
				$used[ $x['id'] ] = true;
			}
		}
		foreach ( $marks as $m => $p ) {
			if ( isset( $link[ $m ] ) ) {
				continue;
			}
			if ( ! empty( $p['free'] ) ) {
				$out[] = self::free( $p, $today );
				continue;
			}
			$s = array_values( array_filter( $groups[ $p['key'] ] ?? array(), function ( $x ) use ( $p, $used ) {
				return ! isset( $used[ $x['id'] ] ) && ( ! empty( $p['variable'] ) || $x['id'] === (int) $p['tx'] || self::near( $x['cents'], (int) $p['cents'] ) );
			} ) );
			if ( ! $s ) {
				continue; // plus aucun paiement connu : rien à compter
			}
			foreach ( $s as $x ) {
				$used[ $x['id'] ] = true;
			}
			$out[] = array_merge( array( 'group' => $p['key'] ), self::item( 'p:' . $p['id'], $p['rhythm'], $s, $today, ! empty( $p['variable'] ) ), array( 'type' => $p['type'], 'pid' => $p['id'], 'name' => $p['name'] ?: end( $s )['name'], 'manual' => true ) );
		}
		// Un fournisseur au montant variable pointé en entier ne doit pas réapparaître dans une série repérée.
		$out = array_values( array_filter( $out, function ( $x ) use ( $used ) {
			return $x['pid'] || ! array_filter( $x['all'], function ( $t ) use ( $used ) { return isset( $used[ $t['id'] ] ); } );
		} ) );
		usort( $out, function ( $a, $b ) { return array( $b['active'], $b['yearly_cents'] ) <=> array( $a['active'], $a['yearly_cents'] ); } );
		return $out;
	}

	/** Coût saisi à la main, réglé hors du compte de la société ou pas encore prélevé. */
	private static function free( array $p, string $today ): array {
		$n    = (int) $p['cents'];
		$done = array();
		for ( $i = 0; $i < 400; $i++ ) {
			$date = gmdate( 'Y-m-d', strtotime( substr( $p['start'], 0, 7 ) . '-01 +' . $i * ( 12 / self::RHYTHMS[ $p['rhythm'] ][2] ) . ' month' ) );
			$date = substr( $date, 0, 8 ) . str_pad( (string) min( (int) substr( $p['start'], 8 ), (int) gmdate( 't', strtotime( $date ) ) ), 2, '0', STR_PAD_LEFT );
			if ( $date > $today || ( ! empty( $p['end'] ) && $date > $p['end'] ) ) {
				break;
			}
			$done[] = array( 'id' => 0, 'date' => $date, 'cents' => $n );
		}
		$year = array_filter( $done, function ( $x ) use ( $today ) { return $x['date'] > gmdate( 'Y-m-d', strtotime( "$today -1 year" ) ); } );
		return array(
			'group' => '', 'key' => 'p:' . $p['id'], 'name' => $p['name'], 'supplier' => $p['name'], 'category' => null, 'rhythm' => $p['rhythm'], 'amount_cents' => $n, 'yearly_cents' => $n * self::RHYTHMS[ $p['rhythm'] ][2],
			'cost_cents' => $n - (int) ( $p['vat'] ?? 0 ), 'variable' => false, 'paid_cents' => array_sum( array_column( $year, 'cents' ) ), 'since' => $p['start'], 'last' => $done ? end( $done )['date'] : null, 'next' => $done ? $date : $p['start'],
			'count' => count( $done ), 'active' => empty( $p['end'] ) || $p['end'] >= $today, 'rise' => null, 'history' => array(), 'type' => $p['type'], 'pid' => $p['id'], 'free' => true, 'vat_cents' => (int) ( $p['vat'] ?? 0 ), 'end' => $p['end'] ?? null, 'suggest' => $p['type'], 'tx' => 0, 'all' => $done,
		);
	}

	private static function clean( array $l ): array {
		return array_map( function ( $x ) { unset( $x['all'], $x['group'] ); return $x; }, $l );
	}

	/** Séries repérées et coûts pointés, sans ceux que l'utilisateur ne veut pas compter. */
	public static function all( ?string $today = null ): array {
		return self::clean( array_values( array_filter( self::build( $today ?: AC_DB::today() ), function ( $x ) { return 'ignore' !== $x['type']; } ) ) );
	}

	/** Page « Coûts récurrents » : fiches, totaux par type et douze derniers mois réellement payés. */
	public static function board( ?string $today = null ): array {
		$today = $today ?: AC_DB::today();
		$l     = self::build( $today );
		$tot   = array();
		foreach ( array( 'necessaire', 'abonnement' ) as $t ) {
			$on        = array_filter( $l, function ( $x ) use ( $t ) { return $x['active'] && $t === $x['type']; } );
			$tot[ $t ] = array( 'count' => count( $on ), 'year_cents' => array_sum( array_column( $on, 'yearly_cents' ) ), 'cost_cents' => array_sum( array_map( function ( $x ) { return ( $x['cost_cents'] ?? $x['amount_cents'] ) * self::RHYTHMS[ $x['rhythm'] ][2]; }, $on ) ) );
		}
		$months = array();
		for ( $i = 11; $i >= 0; $i-- ) {
			$months[ gmdate( 'Y-m', strtotime( substr( $today, 0, 7 ) . "-01 -$i month" ) ) ] = array( 'necessaire' => 0, 'abonnement' => 0 );
		}
		foreach ( $l as $x ) {
			if ( isset( $tot[ $x['type'] ] ) ) {
				foreach ( $x['all'] as $p ) {
					if ( isset( $months[ substr( $p['date'], 0, 7 ) ] ) ) {
						$months[ substr( $p['date'], 0, 7 ) ][ $x['type'] ] += $p['cents'];
					}
				}
			}
		}
		$todo = array_filter( $l, function ( $x ) { return $x['active'] && ! $x['type']; } );
		return array( 'items' => self::clean( $l ), 'today' => $today, 'totals' => $tot, 'todo' => array( 'count' => count( $todo ), 'year_cents' => array_sum( array_column( $todo, 'yearly_cents' ) ) ),
			'unknown_vat' => count( array_filter( $l, function ( $x ) use ( $tot ) { return $x['active'] && isset( $tot[ $x['type'] ] ) && null === $x['cost_cents']; } ) ),
			'months' => array_map( function ( $m, $v ) { return array( 'month' => $m ) + $v; }, array_keys( $months ), $months ) );
	}

	/** Fournisseurs payés qui ne sont dans aucun coût récurrent : pour en pointer un que la détection n'a pas vu. */
	public static function candidates( ?string $today = null ): array {
		$today = $today ?: AC_DB::today();
		$used  = array();
		foreach ( self::build( $today ) as $x ) {
			foreach ( $x['all'] as $p ) {
				$used[ $p['id'] ] = true;
			}
		}
		$out = array();
		foreach ( self::groups( $today ) as $s ) {
			$s = array_values( array_filter( $s, function ( $x ) use ( $used ) { return ! isset( $used[ $x['id'] ] ); } ) );
			if ( $s ) {
				$x     = end( $s );
				$out[] = array( 'tx' => $x['id'], 'name' => $x['name'], 'cents' => $x['cents'], 'date' => $x['date'], 'count' => count( $s ), 'suggest' => self::suggest( $x['name'], (string) $x['code'] ) );
			}
		}
		usort( $out, function ( $a, $b ) { return strcmp( $b['date'], $a['date'] ); } );
		return array_slice( $out, 0, 300 );
	}

	/** Pointe un ou plusieurs coûts, modifie ou retire un pointage. Rien n'est changé dans les opérations ni dans les écritures. */
	public static function save( array $l ): array {
		$marks = array();
		foreach ( self::marks() as $m ) {
			$marks[ $m['id'] ] = $m;
		}
		$before = $marks;
		$ids    = array();
		foreach ( $l as $d ) {
			$id  = (int) ( $d['pid'] ?? 0 );
			$old = $id ? ( $marks[ $id ] ?? null ) : null;
			if ( $id && ! $old ) {
				throw new AC_Error( 'Ce coût n\'existe plus. Actualisez la page.' );
			}
			if ( ! empty( $d['remove'] ) ) {
				unset( $marks[ $id ] );
				continue;
			}
			$type = (string) ( $d['type'] ?? $old['type'] ?? '' );
			$name = mb_substr( trim( sanitize_text_field( (string) ( $d['name'] ?? $old['name'] ?? '' ) ) ), 0, 80 );
			$r    = (string) ( $d['rhythm'] ?? $old['rhythm'] ?? 'mois' );
			if ( ! in_array( $type, self::TYPES, true ) || ! isset( self::RHYTHMS[ $r ] ) ) {
				throw new AC_Error( 'Choisissez un type et un rythme.' );
			}
			$m = array( 'type' => $type, 'name' => $name, 'rhythm' => $r );
			if ( $old ? ! empty( $old['free'] ) : ! empty( $d['free'] ) ) {
				$cents = (int) ( $d['cents'] ?? $old['cents'] ?? 0 );
				$vat   = (int) ( $d['vat'] ?? $old['vat'] ?? 0 );
				$start = (string) ( $d['start'] ?? $old['start'] ?? AC_DB::today() );
				$end   = (string) ( $d['end'] ?? $old['end'] ?? '' );
				if ( '' === $name || $cents <= 0 || $cents > 100000000 || $vat < 0 || $vat >= $cents ) {
					throw new AC_Error( 'Indiquez un nom, un montant et une TVA inférieure au montant.' );
				}
				foreach ( array_filter( array( $start, $end ) ) as $x ) {
					if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $x ) || ! checkdate( (int) substr( $x, 5, 2 ), (int) substr( $x, 8 ), (int) substr( $x, 0, 4 ) ) || $x < '2000-01-01' ) {
						throw new AC_Error( 'Date illisible.' );
					}
				}
				if ( '' === $start || ( $end && $end < $start ) ) {
					throw new AC_Error( 'La fin doit venir après le début.' );
				}
				$m += array( 'free' => true, 'cents' => $cents, 'vat' => $vat, 'start' => $start, 'end' => $end ?: null );
			} elseif ( $old ) {
				$m += $old;
				if ( isset( $d['variable'] ) ) {
					$m['variable'] = (bool) $d['variable'];
				}
			} else {
				$tx = AC_DB::q1( 'SELECT id, amount_cents, counterparty, label, operation_type FROM {bank_transactions} WHERE id=? AND amount_cents<0', array( (int) ( $d['tx'] ?? 0 ) ) );
				if ( ! $tx ) {
					throw new AC_Error( 'Opération introuvable.' );
				}
				foreach ( $marks as $k => $x ) {
					if ( (int) ( $x['tx'] ?? 0 ) === (int) $tx['id'] ) {
						$id = $k; // déjà pointé sur un autre appareil : on le met à jour
					}
				}
				$m += array( 'tx' => (int) $tx['id'], 'key' => AC_Services::norm_name( 'qonto_fee' === $tx['operation_type'] ? 'Qonto' : ( $tx['counterparty'] ?: $tx['label'] ) ), 'cents' => -(int) $tx['amount_cents'], 'variable' => ! empty( $d['variable'] ) );
			}
			$id           = $id ?: ( $marks ? max( array_keys( $marks ) ) : 0 ) + 1;
			$marks[ $id ] = array( 'id' => $id ) + $m;
			$ids[]        = $id;
		}
		if ( count( $marks ) > 300 ) {
			throw new AC_Error( 'Trop de coûts pointés.' );
		}
		update_option( AC_DB::opt( 'recurring' ), array_values( $marks ), false );
		AC_DB::audit( 'modification', 'couts_recurrents', null, array_values( array_diff_key( $before, $marks ) ), array_values( array_filter( $marks, function ( $m ) use ( $before ) { return ( $before[ $m['id'] ] ?? null ) !== $m; } ) ) );
		return $ids;
	}

	/** Une fois par jour : le paiement repère de chaque coût suit la série, qui ne garde que 26 mois. */
	public static function refresh(): void {
		$last = array();
		foreach ( self::build( AC_DB::today() ) as $x ) {
			if ( $x['pid'] && $x['tx'] ) {
				$last[ $x['pid'] ] = array( 'tx' => $x['tx'], 'cents' => end( $x['all'] )['cents'] );
			}
		}
		$marks = self::marks();
		$new   = array_map( function ( $m ) use ( $last ) { return isset( $last[ $m['id'] ] ) && empty( $m['free'] ) ? array_merge( $m, $last[ $m['id'] ] ) : $m; }, $marks );
		if ( $new !== $marks ) {
			update_option( AC_DB::opt( 'recurring' ), $new, false );
		}
	}
}
