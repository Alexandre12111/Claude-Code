<?php
/**
 * Moteur TVA : périodes, calcul, rubriques CA3 / CA12, validation, report de crédit.
 *
 * Le calcul part des comptes de TVA du grand livre (445710, 445200, 445620, 445660, 445662),
 * mouvementés uniquement à la date d'exigibilité : chaque montant renvoie à ses pièces.
 * Les numéros de lignes reprennent le formulaire 3310-CA3-SD : vérifier la notice de l'année.
 */
defined( 'ABSPATH' ) || exit;

class AC_Vat {

	const RATE_LINES = array( '20' => array( '08', 'Taux normal 20 %' ), '10' => array( '9B', 'Taux réduit 10 %' ),
		'5.5' => array( '09', 'Taux réduit 5,5 %' ), '2.1' => array( 'P2', 'Taux particulier 2,1 %' ) );

	private static function rate_of( ?string $code ): string {
		$r = preg_replace( '/[^0-9.]/', '', (string) $code );
		return '' === $r ? '0' : $r;
	}

	private static function period_end( int $y, int $m, int $step ): string {
		return ( new DateTime( sprintf( '%04d-%02d-01', $y, $m ) ) )->modify( '+' . $step . ' month -1 day' )->format( 'Y-m-d' );
	}

	public static function periods( int $year ): array {
		$tax = AC_DB::get_setting( 'tax' );
		$per = 'reel_simplifie' === $tax['vat_regime'] ? 'annuelle' : $tax['vat_periodicity'];
		$out = array();
		if ( 'annuelle' === $per ) {
			$fy  = AC_DB::q1( 'SELECT * FROM {fiscal_years} WHERE YEAR(end_date)=?', array( $year ) );
			$s   = $fy ? $fy['start_date'] : "$year-01-01";
			$e   = $fy ? $fy['end_date'] : "$year-12-31";
			$out[] = array( 'start' => $s, 'end' => $e, 'label' => "Exercice $year", 'form' => 'CA12' );
		} else {
			$step = 'mensuelle' === $per ? 1 : 3;
			for ( $m = 1; $m <= 12; $m += $step ) {
				$out[] = array( 'start' => sprintf( '%04d-%02d-01', $year, $m ), 'end' => self::period_end( $year, $m, $step ),
					'label' => 1 === $step ? sprintf( '%02d/%04d', $m, $year ) : 'T' . ( intdiv( $m - 1, 3 ) + 1 ) . " $year", 'form' => 'CA3' );
			}
		}
		foreach ( $out as &$p ) {
			$r = AC_DB::q1( 'SELECT id, status, data FROM {vat_returns} WHERE period_start=? AND period_end=?', array( $p['start'], $p['end'] ) );
			$p['return_id'] = $r ? $r['id'] : null;
			$p['status']    = $r ? $r['status'] : null;
			$p['external']  = $r ? ! empty( json_decode( (string) $r['data'], true )['externe'] ) : false;
		}
		return $out;
	}

	private static function lines( string $start, string $end, array $accounts ): array {
		$in = implode( ',', array_map( function ( $a ) { return "'" . esc_sql( $a ) . "'"; }, $accounts ) );
		return AC_DB::q( "SELECT l.*, e.date, e.journal, e.number, e.label entry_label, e.piece_ref, e.source_type, e.source_id, e.status, e.document_id
			FROM {entry_lines} l JOIN {entries} e ON e.id=l.entry_id WHERE e.date BETWEEN ? AND ? AND IFNULL(e.source_type,'') NOT LIKE ? AND IFNULL(e.source_type,'') NOT LIKE 'a_nouveau%' AND l.account IN ($in)",
			array( $start, $end, 'tva_declaration%' ) );
	}

	/** Dernière écriture connue au moment d'une déclaration : au delà, une écriture de la période n'a pas été déclarée. */
	private static function cut( array $ret ): int {
		$d = json_decode( (string) $ret['data'], true ) ?: array();
		if ( ! empty( $d['max_entry_id'] ) ) {
			return (int) $d['max_entry_id'];
		}
		return $ret['entry_id'] ? (int) $ret['entry_id']
			: AC_DB::ival( 'SELECT COALESCE(MAX(id),0) FROM {entries} WHERE created_at<=?', array( $ret['validated_at'] ?: AC_DB::now() ) );
	}

	/** Écritures recréées après la déclaration (versions antérieures à la 1.5) : déjà déclarées malgré leur numéro interne plus récent. */
	private static function known( array $ret ): array {
		return array_map( 'intval', (array) ( json_decode( (string) $ret['data'], true )['connus'] ?? array() ) );
	}

	/** L'écriture porte de la TVA (ou une vente sans TVA) déjà prise en compte dans une déclaration validée ou déposée. */
	public static function is_declared( array $e ): bool {
		if ( ! AC_DB::ival( "SELECT COUNT(*) FROM {entry_lines} WHERE entry_id=? AND (account LIKE '445%' OR vat_code IN ('E1','E2'))", array( $e['id'] ) ) ) {
			return false;
		}
		foreach ( AC_DB::q( "SELECT * FROM {vat_returns} WHERE period_end>=? AND status IN ('validee','deposee')", array( $e['date'] ) ) as $r ) {
			if ( (int) $e['id'] <= self::cut( $r ) || in_array( (int) $e['id'], self::known( $r ), true ) ) {
				return true;
			}
		}
		return false;
	}

	/**
	 * Mise à jour vers la 1.5 : fige ce que couvrent les déclarations existantes, pour ne jamais redéduire une TVA déjà déclarée.
	 * Déposée ailleurs : tout ce qui est enregistré à ce jour est réputé déclaré (le contenu exact du dépôt n'est pas connu).
	 * Validée ici : seules les écritures recréées depuis (d'après l'historique) sont réputées déclarées.
	 */
	public static function freeze_returns(): void {
		foreach ( AC_DB::q( "SELECT * FROM {vat_returns} WHERE status IN ('validee','deposee')" ) as $r ) {
			$d = json_decode( (string) $r['data'], true ) ?: array();
			if ( ! empty( $d['max_entry_id'] ) ) {
				continue;
			}
			$cut = self::cut( $r );
			if ( ! empty( $d['externe'] ) ) {
				$cut = AC_DB::ival( 'SELECT COALESCE(MAX(id),0) FROM {entries}' );
			} else {
				$src = array();
				foreach ( AC_DB::q( "SELECT `before` FROM {audit_log} WHERE action='suppression_brouillon' AND object_type='ecriture' AND object_id<=? AND ts>=?", array( $cut, $r['validated_at'] ) ) as $a ) {
					$h = json_decode( (string) $a['before'], true )['entete'] ?? array();
					if ( ! empty( $h['source_type'] ) && $h['date'] <= $r['period_end']
						&& ! AC_DB::ival( 'SELECT COUNT(*) FROM {entries} WHERE source_type=? AND source_id=? AND id<=? AND (reversed_by IS NULL OR reversed_by>?)', array( $h['source_type'], $h['source_id'], $cut, $cut ) ) ) {
						$src[ $h['source_type'] . '|' . $h['source_id'] ] = true;
					}
				}
				foreach ( AC_DB::q( 'SELECT id, source_type, source_id FROM {entries} WHERE id>? AND date<=? ORDER BY id', array( $cut, $r['period_end'] ) ) as $e ) {
					$k = $e['source_type'] . '|' . $e['source_id'];
					if ( isset( $src[ $k ] ) ) { // la première recréée remplace l'écriture déclarée ; les suivantes se compensent avec leurs contrepassations
						$d['connus'][] = (int) $e['id'];
						unset( $src[ $k ] );
					}
				}
			}
			$d['max_entry_id'] = $cut;
			AC_DB::update( 'vat_returns', array( 'data' => wp_json_encode( $d ) ), (int) $r['id'] );
		}
	}

	/** Écritures de TVA datées d'une période déjà déclarée mais enregistrées après cette déclaration. */
	private static function late_lines( string $start, array $accounts, ?int $upto = null ): array {
		$prev = self::previous_return( $start );
		if ( ! $prev ) {
			return array();
		}
		$cut   = self::cut( $prev );
		$known = self::known( $prev );
		return array_values( array_filter( self::lines( '1900-01-01', $prev['period_end'], $accounts ), function ( $l ) use ( $cut, $known, $upto ) {
			return $l['entry_id'] > $cut && ! in_array( (int) $l['entry_id'], $known, true ) && ( null === $upto || $l['entry_id'] <= $upto );
		} ) );
	}

	/** Régularisations regroupées par opération (les corrections qui se compensent ne sont pas listées). */
	private static function late_items( array $rows ): array {
		$out = array();
		foreach ( $rows as $r ) {
			$k = $r['source_type'] . '|' . $r['source_id'];
			$out[ $k ] = $out[ $k ] ?? array( 'date' => $r['date'], 'libelle' => $r['entry_label'], 'collectee_cents' => 0, 'deductible_cents' => 0, 'ids' => array() );
			$c = $r['credit_cents'] - $r['debit_cents'];
			$out[ $k ][ in_array( $r['account'], array( '445710', '445200' ), true ) ? 'collectee_cents' : 'deductible_cents' ] += in_array( $r['account'], array( '445710', '445200' ), true ) ? $c : -$c;
			$out[ $k ]['ids'][] = (int) $r['entry_id'];
			$out[ $k ]['ids']   = array_values( array_unique( $out[ $k ]['ids'] ) );
		}
		return array_values( array_filter( $out, function ( $x ) { return $x['collectee_cents'] || $x['deductible_cents']; } ) );
	}

	/** L'utilisateur indique que cette TVA figurait déjà dans une déclaration déposée : elle n'est pas reprise une seconde fois. */
	public static function acknowledge_late( string $start, array $ids ): void {
		$prev = self::previous_return( $start );
		$late = $prev ? array_map( 'intval', array_column( self::late_lines( $start, array( '445710', '445200', '445620', '445660', '445662' ) ), 'entry_id' ) ) : array();
		$ids  = array_values( array_intersect( array_map( 'intval', $ids ), $late ) );
		if ( ! $ids ) {
			throw new AC_Error( 'Aucune régularisation correspondante.' );
		}
		if ( AC_DB::q1( "SELECT id FROM {vat_returns} WHERE period_start=? AND status IN ('validee','deposee')", array( $start ) ) ) {
			throw new AC_Error( 'Cette déclaration est déjà validée : elle ne change plus.' );
		}
		$d           = json_decode( (string) $prev['data'], true ) ?: array();
		$d['connus'] = array_values( array_unique( array_merge( self::known( $prev ), $ids ) ) );
		if ( empty( $d['max_entry_id'] ) ) {
			$d['max_entry_id'] = self::cut( $prev );
		}
		AC_DB::update( 'vat_returns', array( 'data' => wp_json_encode( $d ) ), (int) $prev['id'] );
		AC_DB::audit( 'tva_deja_declaree', 'declaration_tva', (int) $prev['id'], null, array( 'ecritures' => $ids ), 'TVA indiquée comme déjà déclarée' );
	}

	private static function previous_return( string $start ): ?array {
		return AC_DB::q1( "SELECT * FROM {vat_returns} WHERE period_end<? AND status IN ('validee','deposee') ORDER BY period_end DESC LIMIT 1", array( $start ) );
	}

	/** TVA collectée et récupérable des seules opérations de la période (sans report de crédit ni régularisation). */
	public static function totals( string $start, string $end ): array {
		$s = function ( array $acc, int $sign ) use ( $start, $end ) {
			return array_sum( array_map( function ( $r ) use ( $sign ) { return $sign * ( $r['credit_cents'] - $r['debit_cents'] ); },
				self::lines( $start, $end, $acc ) ) );
		};
		return array( 'collectee_cents' => $s( array( '445710', '445200' ), 1 ), 'deductible_cents' => $s( array( '445620', '445660', '445662' ), -1 ) );
	}

	private static function piece( array $r ): ?string {
		$tag = (string) $r['lettrage'];
		if ( preg_match( '/^V(\d+)$/', $tag, $m ) ) {
			$v = AC_DB::val( 'SELECT number FROM {sales_invoices} WHERE id=?', array( (int) $m[1] ) );
			return $v ?: $r['piece_ref'];
		}
		if ( preg_match( '/^D(\d+)$/', $tag, $m ) ) {
			$x = AC_DB::q1( 'SELECT invoice_number, supplier_name FROM {expenses} WHERE id=?', array( (int) $m[1] ) );
			return $x ? ( $x['invoice_number'] ?: $x['supplier_name'] ) : $r['piece_ref'];
		}
		return $r['piece_ref'];
	}

	private static function detail( array $rows, int $sign ): array {
		return array_map( function ( $r ) use ( $sign ) {
			return array( 'date' => $r['date'], 'libelle' => $r['entry_label'], 'piece' => self::piece( $r ), 'source_type' => $r['source_type'],
				'source_id' => $r['source_id'], 'document_id' => $r['document_id'], 'base_cents' => (int) $r['vat_base_cents'],
				'taxe_cents' => $sign * ( $r['credit_cents'] - $r['debit_cents'] ), 'provisoire' => 'brouillon' === $r['status'] );
		}, $rows );
	}

	public static function compute( string $start, string $end ): array {
		$collected = self::lines( $start, $end, array( '445710' ) );
		$autoliq   = self::lines( $start, $end, array( '445200' ) );
		$ded_imm   = self::lines( $start, $end, array( '445620' ) );
		$ded_oth   = self::lines( $start, $end, array( '445660', '445662' ) );
		// Déclaration déjà validée : on réaffiche ce qui a été déclaré. Les écritures ajoutées depuis vont dans la suivante.
		$own  = AC_DB::q1( "SELECT * FROM {vat_returns} WHERE period_start=? AND period_end=? AND status IN ('validee','deposee')", array( $start, $end ) );
		$upto = $own ? self::cut( $own ) : null;
		if ( $own ) {
			$keep = function ( $l ) use ( $upto ) { return $l['entry_id'] <= $upto; };
			foreach ( array( 'collected', 'autoliq', 'ded_imm', 'ded_oth' ) as $v ) {
				$$v = array_values( array_filter( $$v, $keep ) );
			}
		}
		$late_coll = self::late_lines( $start, array( '445710' ), $upto );
		$late_auto = self::late_lines( $start, array( '445200' ), $upto );
		$late_ded  = self::late_lines( $start, array( '445620', '445660', '445662' ), $upto );
		$collected = array_merge( $collected, $late_coll );
		$autoliq   = array_merge( $autoliq, $late_auto );
		$sumt      = function ( array $rows, int $sign ) {
			return array_sum( array_map( function ( $r ) use ( $sign ) { return $sign * ( $r['credit_cents'] - $r['debit_cents'] ); }, $rows ) );
		};
		$late_c    = $sumt( $late_coll, 1 ) + $sumt( $late_auto, 1 );
		$late_d    = $sumt( $late_ded, -1 );
		$bases     = AC_DB::q( "SELECT l.*, e.date, e.label entry_label, e.piece_ref, e.source_type, e.source_id, e.document_id, e.status FROM {entry_lines} l JOIN {entries} e ON e.id=l.entry_id
			WHERE e.date BETWEEN ? AND ? AND l.vat_code IN ('E1','E2') AND IFNULL(e.source_type,'') NOT LIKE ?", array( $start, $end, 'tva_declaration%' ) );
		if ( $own ) {
			$bases = array_values( array_filter( $bases, $keep ) );
		}
		if ( $pr = self::previous_return( $start ) ) { // ventes sans TVA enregistrées après la déclaration de leur mois
			$late_b = AC_DB::q( "SELECT l.*, e.date, e.label entry_label, e.piece_ref, e.source_type, e.source_id, e.document_id, e.status FROM {entry_lines} l JOIN {entries} e ON e.id=l.entry_id
				WHERE e.date<=? AND e.id>? AND e.id<=? AND l.vat_code IN ('E1','E2')", array( $pr['period_end'], self::cut( $pr ), $upto ?? PHP_INT_MAX ) );
			$known  = self::known( $pr );
			$late_b = array_values( array_filter( $late_b, function ( $l ) use ( $known ) { return ! in_array( (int) $l['entry_id'], $known, true ); } ) );
			$bases  = array_merge( $bases, $late_b );
		}
		$L   = array();
		$put = function ( $code, $label, $base = null, $tax = null, $det = array() ) use ( &$L ) {
			$L[ $code ] = array( 'code' => $code, 'libelle' => $label, 'base_cents' => $base, 'taxe_cents' => $tax, 'detail' => $det );
		};
		$sumb = function ( $rows ) {
			return array_sum( array_map( function ( $r ) { return (int) $r['vat_base_cents']; }, $rows ) );
		};
		$filt = function ( $rows, $pfx ) {
			return array_values( array_filter( $rows, function ( $r ) use ( $pfx ) { return 0 === strpos( (string) $r['vat_code'], $pfx ); } ) );
		};
		$put( 'A1', 'Ventes, prestations de services', $sumb( $collected ), null, self::detail( $collected, 1 ) );
		$ue  = $filt( $autoliq, 'AL_UE' );
		$hue = $filt( $autoliq, 'AL_HUE' );
		$put( 'A3', 'Achats de prestations de services intracommunautaires (art. 283-2 CGI)', $sumb( $ue ), null, self::detail( $ue, 1 ) );
		$put( 'B4', "Achats de biens ou prestations auprès d'un assujetti non établi en France (hors UE)", $sumb( $hue ), null, self::detail( $hue, 1 ) );
		$e1 = $filt( $bases, 'E1' );
		$e2 = $filt( $bases, 'E2' );
		$put( 'E1', 'Exportations hors UE', $sumb( $e1 ), null, self::detail( $e1, 1 ) );
		$put( 'E2', 'Autres opérations non imposables (dont prestations intracommunautaires B2B)', $sumb( $e2 ), null, self::detail( $e2, 1 ) );
		$by = array();
		foreach ( array_merge( $collected, $autoliq ) as $r ) {
			$rt = self::rate_of( $r['vat_code'] );
			$by[ $rt ] = $by[ $rt ] ?? array( 'base' => 0, 'tax' => 0, 'rows' => array() );
			$by[ $rt ]['base'] += (int) $r['vat_base_cents'];
			$by[ $rt ]['tax']  += $r['credit_cents'] - $r['debit_cents'];
			$by[ $rt ]['rows'][] = $r;
		}
		uksort( $by, function ( $a, $b ) { return AC_Money::rate_bp( $b ) <=> AC_Money::rate_bp( $a ); } );
		$brute = 0;
		foreach ( $by as $rt => $g ) {
			list( $code, $label ) = self::RATE_LINES[ $rt ] ?? array( "T$rt", "Taux $rt %" );
			$put( $code, $label, $g['base'], $g['tax'], self::detail( $g['rows'], 1 ) );
			$brute += $g['tax'];
		}
		if ( $late_d < 0 ) { // déduction d'une période déclarée annulée depuis : à reverser
			$put( '15', 'TVA antérieurement déduite à reverser', null, -$late_d, self::detail( $late_ded, 1 ) );
			$brute -= $late_d;
		}
		$put( '16', 'Total de la TVA brute due', null, $brute );
		$put( '17', 'Dont TVA sur acquisitions intracommunautaires (biens)', null, 0 );
		$t19 = array_sum( array_map( function ( $r ) { return $r['debit_cents'] - $r['credit_cents']; }, $ded_imm ) );
		$t20 = array_sum( array_map( function ( $r ) { return $r['debit_cents'] - $r['credit_cents']; }, $ded_oth ) );
		$put( '19', 'TVA déductible : biens constituant des immobilisations', null, $t19, self::detail( $ded_imm, -1 ) );
		$put( '20', 'TVA déductible : autres biens et services', null, $t20, self::detail( $ded_oth, -1 ) );
		$adj = AC_DB::q1( 'SELECT data FROM {vat_returns} WHERE period_start=? AND period_end=?', array( $start, $end ) );
		$t21 = $adj ? (int) ( json_decode( $adj['data'], true )['ajustements']['21'] ?? 0 ) : 0;
		$m21 = $t21;
		$t21 += max( 0, $late_d );
		$put( '21', $late_d > 0 ? 'Autre TVA à déduire : factures de périodes déjà déclarées' : 'Autre TVA à déduire (régularisations)', null, $t21, $late_d > 0 ? self::detail( $late_ded, -1 ) : array() );
		$prev = self::previous_return( $start );
		$t22  = $prev ? (int) ( json_decode( $prev['data'], true )['lignes']['27']['taxe_cents'] ?? 0 ) : 0;
		$t26 = $adj ? max( 0, (int) ( json_decode( $adj['data'], true )['ajustements']['26'] ?? 0 ) ) : 0;
		$put( '22', 'Report du crédit apparaissant ligne 27 de la précédente déclaration', null, $t22 );
		$t23 = $t19 + $t20 + $t21 + $t22;
		$put( '23', 'Total TVA déductible', null, $t23 );
		if ( $brute >= $t23 ) {
			$put( '25', 'Crédit de TVA (ligne 23 - ligne 16)', null, 0 );
			$put( 'TD', 'TVA due (ligne 16 - ligne 23)', null, $brute - $t23 );
			$put( '26', 'Remboursement de crédit demandé', null, 0 );
			$put( '27', 'Crédit de TVA à reporter (ligne 25 - ligne 26)', null, 0 );
			$put( '28', 'TVA nette due (ligne TD - ligne X5)', null, $brute - $t23 );
		} else {
			$put( '25', 'Crédit de TVA (ligne 23 - ligne 16)', null, $t23 - $brute );
			$put( 'TD', 'TVA due (ligne 16 - ligne 23)', null, 0 );
			$t26 = min( $t26, $t23 - $brute );
			$put( '26', 'Remboursement de crédit demandé', null, $t26 );
			$put( '27', 'Crédit de TVA à reporter (ligne 25 - ligne 26) : à reporter ligne 22 de la prochaine déclaration', null, $t23 - $brute - $t26 );
			$put( '28', 'TVA nette due (ligne TD - ligne X5)', null, 0 );
		}
		$put( '32', 'Total à payer', null, $L['28']['taxe_cents'] );
		$nonrec = AC_DB::q( "SELECT id, date, supplier_name, label, vat_cents, vat_recovery FROM {expenses} WHERE date BETWEEN ? AND ? AND vat_regime='fr' AND vat_cents>0 AND vat_recovery<100",
			array( $start, $end ) );
		$nr = 0;
		foreach ( $nonrec as $n ) {
			$nr += $n['vat_cents'] - AC_Money::pct_of( $n['vat_cents'], $n['vat_recovery'] );
		}
		$drafts = 0;
		foreach ( array( 'A1', '19', '20' ) as $k ) {
			foreach ( $L[ $k ]['detail'] as $dd ) {
				$drafts += $dd['provisoire'] ? 1 : 0;
			}
		}
		return array( 'start' => $start, 'end' => $end, 'lignes' => $L, 'tva_brute_cents' => $brute, 'tva_deductible_cents' => $t23,
			'a_payer_cents' => $L['28']['taxe_cents'], 'credit_cents' => $L['25']['taxe_cents'], 'non_recuperable_cents' => $nr, 'non_recuperable' => $nonrec,
			'tva_collectee_en_attente_cents' => -AC_Ledger::balance( '445870', $end ), 'tva_deductible_en_attente_cents' => AC_Ledger::balance( '445860', $end ),
			'lignes_provisoires' => $drafts, 'tva_propre_deductible_cents' => $t19 + $t20, 'ajustement_manuel_cents' => $m21,
			'regularisation' => array( 'operations' => $own ? array() : self::late_items( array_merge( $late_coll, $late_auto, $late_ded ) ), 'collectee_cents' => $late_c, 'deductible_cents' => $late_d, 'base_sans_tva_cents' => $sumb( $late_b ?? array() ), 'nombre' => count( array_unique( array_column( array_merge( $late_coll, $late_auto, $late_ded ), 'entry_id' ) ) ),
				'rectificative' => abs( $late_c ) + abs( min( 0, $late_d ) ) > 400000 ) );
	}

	public static function ca12_view( array $data, string $year_end ): array {
		$L        = $data['lignes'];
		$acomptes = AC_Ledger::balance( '445810', $year_end );
		$net      = $data['tva_brute_cents'] - $data['tva_deductible_cents'];
		$base     = max( $net + $L['19']['taxe_cents'], 0 );
		$jul      = AC_Rules::get( 'ca12_acompte_juillet_pct', $year_end );
		$dec      = AC_Rules::get( 'ca12_acompte_decembre_pct', $year_end );
		return array(
			'rubriques' => array(
				array( 'libelle' => 'Opérations imposables (base HT)', 'montant_cents' => $L['A1']['base_cents'] ),
				array( 'libelle' => 'TVA brute due', 'montant_cents' => $data['tva_brute_cents'] ),
				array( 'libelle' => 'TVA déductible sur immobilisations', 'montant_cents' => $L['19']['taxe_cents'] ),
				array( 'libelle' => 'TVA déductible sur autres biens et services', 'montant_cents' => $L['20']['taxe_cents'] ),
				array( 'libelle' => 'Total TVA déductible', 'montant_cents' => $data['tva_deductible_cents'] ),
				array( 'libelle' => "Acomptes versés dans l'année", 'montant_cents' => $acomptes ),
				array( 'libelle' => $net - $acomptes >= 0 ? 'Solde à payer' : 'Crédit de TVA', 'montant_cents' => abs( $net - $acomptes ) ),
			),
			'acomptes_annee_suivante' => $base <= AC_Rules::get( 'ca12_seuil_acomptes_cents', $year_end ) ? array() : array(
				array( 'echeance' => 'juillet', 'pct' => $jul, 'montant_cents' => AC_Money::pct_of( $base, $jul ) ),
				array( 'echeance' => 'décembre', 'pct' => $dec, 'montant_cents' => AC_Money::pct_of( $base, $dec ) ),
			),
			'note' => "Déclaration annuelle CA12 (3517-S-SD) à déposer au plus tard le 2e jour ouvré suivant le 1er mai (exercice civil). Acomptes semestriels de 55 % (juillet) et 40 % (décembre) de la TVA due de l'année précédente, si celle ci dépasse 1 000 €.",
		);
	}

	/**
	 * Déclaration déposée en dehors du logiciel (par exemple par l'ancien cabinet) : on enregistre ses montants clés
	 * pour que la déclaration suivante reprenne le crédit à reporter (ligne 22) et pour le suivi des échéances.
	 * Aucune écriture comptable n'est créée.
	 */
	public static function record_external( string $start, string $end, array $v ): array {
		$cur = AC_DB::q1( 'SELECT * FROM {vat_returns} WHERE period_start=? AND period_end=?', array( $start, $end ) );
		if ( $cur && 'preparee' !== $cur['status'] && empty( json_decode( $cur['data'], true )['externe'] ) ) {
			throw new AC_Error( 'Cette période a déjà une déclaration validée dans le logiciel.' );
		}
		$c = function ( $k ) use ( $v ) {
			return isset( $v[ $k ] ) && '' !== $v[ $k ] && null !== $v[ $k ] ? AC_Money::to_cents( (string) $v[ $k ] ) : 0;
		};
		$lines = array();
		foreach ( array( '16' => 'Total de la TVA brute due', '20' => 'TVA déductible : autres biens et services', '22' => 'Report du crédit de la précédente déclaration',
			'23' => 'Total TVA déductible', '25' => 'Crédit de TVA', '27' => 'Crédit de TVA à reporter', '28' => 'TVA nette due', '32' => 'Total à payer' ) as $k => $l ) {
			$lines[ $k ] = array( 'code' => (string) $k, 'libelle' => $l, 'base_cents' => null, 'taxe_cents' => $c( $k ) );
		}
		$data = array( 'externe' => true, 'note' => (string) ( $v['note'] ?? 'Déclaration déposée hors du logiciel' ), 'lignes' => $lines,
			'a_payer_cents' => $c( '32' ), 'credit_cents' => $c( '27' ),
			'max_entry_id' => $cur && 'preparee' !== $cur['status'] ? self::cut( $cur ) : AC_DB::ival( 'SELECT COALESCE(MAX(id),0) FROM {entries}' ) );
		$row  = array( 'form' => 'CA3', 'status' => 'deposee', 'data' => wp_json_encode( $data ), 'entry_id' => null, 'validated_at' => AC_DB::now(), 'filed_at' => AC_DB::now() );
		if ( $cur ) {
			AC_DB::update( 'vat_returns', $row, (int) $cur['id'] );
			$id = (int) $cur['id'];
		} else {
			$id = AC_DB::insert( 'vat_returns', $row + array( 'period_start' => $start, 'period_end' => $end, 'created_at' => AC_DB::now() ) );
		}
		AC_DB::audit( 'declaration_externe', 'tva', $id, $cur, $data, 'Déclaration de TVA déposée hors du logiciel' );
		return array( 'id' => $id );
	}

	public static function delete_external( int $id ): void {
		$cur = AC_DB::q1( 'SELECT * FROM {vat_returns} WHERE id=?', array( $id ) );
		if ( ! $cur || empty( json_decode( $cur['data'], true )['externe'] ) ) {
			throw new AC_Error( 'Seule une déclaration saisie comme « déposée ailleurs » peut être retirée.' );
		}
		AC_DB::exec( 'DELETE FROM {vat_returns} WHERE id=?', array( $id ) );
		AC_DB::audit( 'suppression', 'tva', $id, $cur, null, 'Déclaration externe retirée' );
	}

	private static function strip( array $L ): array {
		$out = array();
		foreach ( $L as $k => $v ) {
			unset( $v['detail'] );
			$out[ $k ] = $v;
		}
		return $out;
	}

	/** « Préparer ma déclaration » : contrôles + calcul + enregistrement. */
	public static function prepare( string $start, string $end ): array {
		$data   = self::compute( $start, $end );
		$issues = AC_Checks::period_checks( $start, $end );
		$block  = count( array_filter( $issues, function ( $i ) { return 'bloquant' === $i['niveau']; } ) );
		$form   = 'reel_simplifie' === AC_DB::get_setting( 'tax' )['vat_regime'] ? 'CA12' : 'CA3';
		$payload = array( 'lignes' => self::strip( $data['lignes'] ), 'a_payer_cents' => $data['a_payer_cents'], 'credit_cents' => $data['credit_cents'],
			'anomalies' => $issues, 'definitive' => ! $block && ! $data['lignes_provisoires'] );
		if ( 'CA12' === $form ) {
			$payload['ca12'] = self::ca12_view( $data, $end );
		}
		$existing = AC_DB::q1( 'SELECT * FROM {vat_returns} WHERE period_start=? AND period_end=?', array( $start, $end ) );
		if ( $existing && 'preparee' !== $existing['status'] ) {
			return array( 'return' => $existing, 'data' => $data, 'issues' => $issues, 'form' => $form, 'locked' => true, 'remboursement' => self::refund_option( $data ) );
		}
		if ( $existing ) {
			$payload['ajustements'] = json_decode( $existing['data'], true )['ajustements'] ?? array();
			AC_DB::exec( 'UPDATE {vat_returns} SET data=?, form=?, created_at=? WHERE id=?', array( wp_json_encode( $payload, JSON_UNESCAPED_UNICODE ), $form, AC_DB::now(), $existing['id'] ) );
			$rid = $existing['id'];
		} else {
			$rid = AC_DB::insert( 'vat_returns', array( 'period_start' => $start, 'period_end' => $end, 'form' => $form,
				'data' => wp_json_encode( $payload, JSON_UNESCAPED_UNICODE ), 'created_at' => AC_DB::now() ) );
		}
		return array( 'return' => AC_DB::q1( 'SELECT * FROM {vat_returns} WHERE id=?', array( $rid ) ), 'data' => $data, 'issues' => $issues, 'form' => $form, 'remboursement' => self::refund_option( $data ),
			'statut' => $payload['definitive'] ? 'définitive' : 'provisoire (contrôles à terminer)' );
	}

	/** Valide : écritures de la période validées, TVA soldée vers 445510 ou 445670. */
	public static function validate( int $id, bool $force = false ): array {
		$r = AC_DB::q1( 'SELECT * FROM {vat_returns} WHERE id=?', array( $id ) );
		if ( 'preparee' !== $r['status'] ) {
			throw new AC_Error( 'Déclaration déjà validée.' );
		}
		$res   = self::prepare( $r['period_start'], $r['period_end'] );
		$block = count( array_filter( $res['issues'], function ( $i ) { return 'bloquant' === $i['niveau']; } ) );
		if ( $block && ! $force ) {
			throw new AC_Error( "$block anomalie(s) bloquante(s) à corriger avant validation." );
		}
		$data = $res['data'];
		$L    = $data['lignes'];
		return AC_DB::tx( function () use ( $r, $id, $data, $L, $block ) {
			foreach ( AC_DB::q( "SELECT id FROM {entries} WHERE status='brouillon' AND date BETWEEN ? AND ? ORDER BY date, id", array( $r['period_start'], $r['period_end'] ) ) as $e ) {
				AC_Ledger::validate_entry( $e['id'] );
			}
			foreach ( array_unique( array_column( self::late_lines( $r['period_start'], array( '445710', '445200', '445620', '445660', '445662' ) ), 'entry_id' ) ) as $eid ) {
				AC_Ledger::validate_entry( (int) $eid ); // régularisations incluses dans cette déclaration
			}
			$net   = function ( $acc, $sign ) use ( $r ) {
				return array_sum( array_map( function ( $x ) use ( $sign ) { return $sign * ( $x['credit_cents'] - $x['debit_cents'] ); },
					array_merge( self::lines( $r['period_start'], $r['period_end'], array( $acc ) ), self::late_lines( $r['period_start'], array( $acc ) ) ) ) );
			};
			$lines = array( ac_d( '445710', $net( '445710', 1 ) ), ac_d( '445200', $net( '445200', 1 ) ) );
			foreach ( array( '445620', '445660', '445662' ) as $acc ) {
				$lines[] = ac_c( $acc, $net( $acc, -1 ) );
			}
			if ( $L['22']['taxe_cents'] ) {
				$lines[] = ac_c( '445670', $L['22']['taxe_cents'], array( 'label' => 'Imputation du crédit antérieur' ) );
			}
			if ( $data['ajustement_manuel_cents'] ) { // les régularisations automatiques sont déjà dans les comptes de TVA soldés ci dessus
				$lines[] = ac_c( '445800', $data['ajustement_manuel_cents'], array( 'label' => 'Régularisation' ) );
			}
			if ( $data['a_payer_cents'] ) {
				$lines[] = ac_c( '445510', $data['a_payer_cents'], array( 'label' => 'TVA à décaisser' ) );
			}
			if ( $data['credit_cents'] ) {
				$lines[] = ac_d( '445670', $data['credit_cents'], array( 'label' => 'Crédit de TVA à reporter' ) );
			}
			$eid = AC_Ledger::create_entry( 'OD', $r['period_end'], "Déclaration de TVA {$r['period_start']} au {$r['period_end']}", $lines, array(
				'piece_ref' => 'TVA' . substr( $r['period_end'], 0, 7 ), 'source_type' => 'tva_declaration', 'source_id' => $id, 'status' => 'valide' ) );
			$stored = json_decode( $r['data'], true );
			$stored = array_merge( $stored, array( 'lignes' => self::strip( $L ), 'a_payer_cents' => $data['a_payer_cents'], 'credit_cents' => $data['credit_cents'],
				'validation_forcee' => (bool) $block, 'max_entry_id' => AC_DB::ival( 'SELECT COALESCE(MAX(id),0) FROM {entries}' ) ) );
			AC_DB::exec( "UPDATE {vat_returns} SET status='validee', entry_id=?, validated_at=?, data=? WHERE id=?", array( $eid, AC_DB::now(), wp_json_encode( $stored, JSON_UNESCAPED_UNICODE ), $id ) );
			AC_DB::audit( 'validation', 'declaration_tva', $id, null, array( 'a_payer' => $data['a_payer_cents'], 'credit' => $data['credit_cents'] ),
				$block ? 'Validation forcée malgré anomalies' : null );
			return array( 'ok' => true, 'entry_id' => $eid, 'a_payer' => AC_Money::fmt( $data['a_payer_cents'] ), 'credit' => AC_Money::fmt( $data['credit_cents'] ) );
		} );
	}

	/**
	 * Remboursement possible du crédit : 150 € au moins sur la déclaration de décembre (demande annuelle), 760 € au moins les autres mois.
	 * Le montant demandé est en euros entiers, sans dépasser le crédit.
	 */
	public static function refund_option( array $data ): array {
		$tax = AC_DB::get_setting( 'tax' );
		$dec = '12' === substr( $data['end'], 5, 2 );
		$min = $dec ? 15000 : 76000;
		$max = intdiv( max( 0, (int) $data['credit_cents'] ), 100 ) * 100;
		return array( 'possible' => 'reel_normal' === $tax['vat_regime'] && $max >= $min, 'annuel' => $dec, 'minimum_cents' => $min, 'maximum_cents' => $max,
			'demande_cents' => (int) $data['lignes']['26']['taxe_cents'] );
	}

	/** Demande (ou retire) le remboursement du crédit sur une déclaration pas encore validée : ligne 26. */
	public static function set_refund( int $id, bool $ask ): void {
		$r = AC_DB::q1( 'SELECT * FROM {vat_returns} WHERE id=?', array( $id ) );
		if ( ! $r ) {
			throw new AC_Error( 'Déclaration introuvable.' );
		}
		$o = self::refund_option( self::compute( $r['period_start'], $r['period_end'] ) );
		if ( $ask && ! $o['possible'] ) {
			throw new AC_Error( 'Remboursement possible à partir de ' . AC_Money::fmt( $o['minimum_cents'] ) . ' de crédit pour cette déclaration.' );
		}
		self::set_adjustment( $id, '26', $ask ? $o['maximum_cents'] : 0 );
	}

	public static function mark_filed( int $id, ?string $date = null ): void {
		$at = $date ? "$date 12:00:00" : AC_DB::now();
		AC_DB::exec( "UPDATE {vat_returns} SET status='deposee', filed_at=? WHERE id=? AND status='validee'", array( $at, $id ) );
		AC_DB::audit( 'depot', 'declaration_tva', $id, null, array( 'deposee_le' => $at ) );
	}

	public static function set_adjustment( int $id, string $line, int $cents ): void {
		$r = AC_DB::q1( 'SELECT * FROM {vat_returns} WHERE id=?', array( $id ) );
		if ( 'preparee' !== $r['status'] ) {
			throw new AC_Error( 'Déclaration validée : ajustement impossible.' );
		}
		$d = json_decode( $r['data'], true );
		$d['ajustements'][ $line ] = $cents;
		AC_DB::exec( 'UPDATE {vat_returns} SET data=? WHERE id=?', array( wp_json_encode( $d, JSON_UNESCAPED_UNICODE ), $id ) );
		AC_DB::audit( 'ajustement', 'declaration_tva', $id, null, array( $line => $cents ) );
	}

	public static function current_estimate(): array {
		$today = AC_DB::today();
		$ps    = self::periods( (int) substr( $today, 0, 4 ) );
		$cur   = $ps[0] ?? null;
		foreach ( $ps as $p ) {
			if ( $p['start'] <= $today && $today <= $p['end'] ) {
				$cur = $p;
			}
		}
		if ( ! $cur ) {
			return array();
		}
		$d = self::compute( $cur['start'], $cur['end'] );
		return array( 'periode' => $cur['label'], 'start' => $cur['start'], 'end' => $cur['end'], 'a_payer_cents' => $d['a_payer_cents'], 'credit_cents' => $d['credit_cents'] );
	}
}
