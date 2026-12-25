<?php
/**
 * Parcours guidé de clôture : quinze étapes dans l'ordre, chacune contrôlée sur les données quand c'est possible,
 * confirmée par l'utilisateur sinon. Rien n'est déclaré, payé ou clôturé sans son action.
 */
defined( 'ABSPATH' ) || exit;

class AC_Parcours {

	const OPT = 'closing_path';

	/** Étapes confirmées à la main (les autres se déduisent des données). */
	const CONFIRM = array( 'operations', 'justificatifs', 'banque', 'kilometres', 'inventaire', 'immobilisations', 'comptes', 'archive' );

	/** Étapes partagées avec le calendrier des échéances : cocher ici coche là bas, et inversement. */
	const CALENDAR = array( 'liasse' => 'liasse', 'is' => 'is-solde', 'affectation' => 'approbation', 'greffe' => 'greffe' );

	const PHASES = array( 'preparer' => 'Préparer les comptes', 'cloturer' => 'Clôturer', 'declarer' => 'Déclarer aux impôts', 'approuver' => 'Approuver et déposer' );

	const STEPS = array(
		'societe'         => array( 'preparer', 'Vérifier les informations de la société' ),
		'operations'      => array( 'preparer', 'Ranger toutes les opérations' ),
		'justificatifs'   => array( 'preparer', 'Compléter les justificatifs' ),
		'banque'          => array( 'preparer', 'Comparer avec le solde de la banque' ),
		'tva'             => array( 'preparer', 'Déclarer la TVA de tous les mois' ),
		'kilometres'      => array( 'preparer', 'Ajouter les derniers kilomètres et achats personnels' ),
		'inventaire'      => array( 'preparer', "Répondre aux questions d'inventaire" ),
		'immobilisations' => array( 'preparer', 'Contrôler le matériel et les amortissements' ),
		'comptes'         => array( 'cloturer', "Relire le résultat, l'impôt et le bilan" ),
		'cloture'         => array( 'cloturer', "Clôturer l'exercice" ),
		'liasse'          => array( 'declarer', 'Envoyer la liasse fiscale (2065 et 2033)' ),
		'is'              => array( 'declarer', "Déposer le relevé de solde de l'impôt (2572)" ),
		'affectation'     => array( 'approuver', 'Approuver les comptes et affecter le résultat' ),
		'greffe'          => array( 'approuver', 'Déposer les comptes au greffe' ),
		'archive'         => array( 'approuver', "Archiver et préparer l'exercice suivant" ),
	);

	/** Anomalies de la période rangées par étape. */
	const JUSTIF = array( 'justificatif_manquant', 'pdf_facture' );
	const BANQUE = array( 'ecart_rapprochement' );

	const KINDS = array( 'fnp', 'fae', 'cca', 'pca' );

	// ------------------------------------------------------------ mémoire du parcours
	private static function all(): array {
		return (array) get_option( AC_DB::opt( self::OPT ), array() );
	}

	private static function state( int $fy ): array {
		return array_merge( array( 'ok' => array(), 'answers' => array() ), (array) ( self::all()[ $fy ] ?? array() ) );
	}

	private static function save( int $fy, array $s ): void {
		$a        = self::all();
		$a[ $fy ] = $s;
		update_option( AC_DB::opt( self::OPT ), $a, false );
	}

	private static function fy( int $id ): array {
		$fy = AC_DB::q1( 'SELECT * FROM {fiscal_years} WHERE id=?', array( $id ) );
		if ( ! $fy ) {
			throw new AC_Error( 'Exercice introuvable.' );
		}
		return $fy;
	}

	/** L'exercice à traiter : terminé et pas clôturé, puis clôturé avec des démarches en attente, sinon l'exercice en cours. */
	public static function current(): array {
		$today = AC_DB::today();
		$open  = AC_DB::q1( "SELECT * FROM {fiscal_years} WHERE status<>'closed' AND end_date<? ORDER BY end_date LIMIT 1", array( $today ) );
		if ( $open ) {
			return $open;
		}
		$closed = AC_DB::q1( "SELECT * FROM {fiscal_years} WHERE status='closed' AND end_date>=? ORDER BY end_date DESC LIMIT 1", array( gmdate( 'Y-m-d', strtotime( "$today -13 months" ) ) ) );
		if ( $closed ) {
			$done = (array) get_option( AC_DB::opt( 'calendar_done' ), array() );
			foreach ( self::CALENDAR as $k ) {
				if ( ! isset( $done[ "$k:{$closed['id']}" ] ) ) {
					return $closed;
				}
			}
		}
		return AC_Closing::fiscal_year();
	}

	// ------------------------------------------------------------ contrôles par étape
	/** Périodes de TVA de l'exercice et leur état. */
	private static function vat( array $fy ): array {
		$tax = AC_DB::get_setting( 'tax' );
		if ( 'reel_normal' !== $tax['vat_regime'] ) {
			return array( 'suivi' => false, 'regime' => $tax['vat_regime'], 'periodes' => array() );
		}
		$today = AC_DB::today();
		$out   = array();
		foreach ( AC_Calendar::items( $fy['start_date'], gmdate( 'Y-m-d', strtotime( $fy['end_date'] . ' +20 days' ) ) ) as $it ) {
			if ( 0 !== strpos( $it['key'], 'tva:' ) ) {
				continue;
			}
			$m   = substr( $it['key'], 4 );
			$end = gmdate( 'Y-m-t', strtotime( "$m-01" ) );
			if ( $end < $fy['start_date'] || $end > $fy['end_date'] ) {
				continue;
			}
			$out[] = array( 'mois' => $m, 'fait' => (bool) $it['done'], 'fini' => $end < $today, 'echeance' => $it['due'], 'cle' => $it['key'] );
		}
		return array( 'suivi' => true, 'regime' => $tax['vat_regime'], 'periodes' => $out );
	}

	/** Kilomètres et achats payés personnellement de l'exercice. */
	private static function personal( array $fy ): array {
		$p = array( $fy['start_date'], $fy['end_date'] );
		$k = AC_DB::q1( 'SELECT COUNT(*) n, COALESCE(SUM(km_x10*IF(round_trip,2,1)),0) km, COALESCE(SUM(amount_cents),0) cents, MAX(date) last FROM {mileage} WHERE date BETWEEN ? AND ?', $p );
		$x = AC_DB::q1( "SELECT COUNT(*) n, COALESCE(SUM(ttc_cents),0) cents FROM {expenses} WHERE payment_method='perso' AND date BETWEEN ? AND ? AND id NOT IN (SELECT expense_id FROM {mileage} WHERE expense_id IS NOT NULL)", $p );
		return array( 'trajets' => (int) $k['n'], 'km' => (int) round( $k['km'] / 10 ), 'km_cents' => (int) $k['cents'], 'dernier' => $k['last'], 'achats' => (int) $x['n'], 'achats_cents' => (int) $x['cents'],
			'mois_vides' => self::quiet_months( $fy ) );
	}

	/** Mois écoulés de l'exercice sans aucun trajet, seulement si d'autres mois en ont. */
	private static function quiet_months( array $fy ): array {
		$have = array_column( AC_DB::q( "SELECT DISTINCT DATE_FORMAT(date,'%Y-%m') m FROM {mileage} WHERE date BETWEEN ? AND ?", array( $fy['start_date'], $fy['end_date'] ) ), 'm' );
		$out  = array();
		if ( $have ) {
			for ( $t = strtotime( substr( min( $have ), 0, 7 ) . '-01' ); gmdate( 'Y-m-d', $t ) <= min( $fy['end_date'], AC_DB::today() ); $t = strtotime( gmdate( 'Y-m-d', $t ) . ' +1 month' ) ) {
				if ( ! in_array( gmdate( 'Y-m', $t ), $have, true ) ) {
					$out[] = gmdate( 'Y-m', $t );
				}
			}
		}
		return $out;
	}

	private static function charge_of( int $expense_id ): ?array {
		return AC_DB::q1( "SELECT l.account, SUM(l.debit_cents-l.credit_cents) cents FROM {entry_lines} l JOIN {entries} e ON e.id=l.entry_id
			WHERE e.source_type='depense' AND e.source_id=? AND e.reversed_by IS NULL AND l.account LIKE '6%' GROUP BY l.account ORDER BY cents DESC LIMIT 1", array( $expense_id ) );
	}

	/** Pistes à examiner pour les questions d'inventaire : jamais enregistrées toutes seules. */
	private static function leads( array $fy ): array {
		$out  = array( 'cca' => array(), 'fnp' => array(), 'fae' => array() );
		$used = array_filter( array_column( self::entries( $fy ), 'expense_id' ) );
		// Dépense d'un type souvent annuel, payée une seule fois à ce fournisseur : peut couvrir une partie de l'exercice suivant.
		foreach ( AC_DB::q( "SELECT x.id, x.date, x.supplier_name, x.label, x.ht_cents FROM {expenses} x JOIN {categories} c ON c.id=x.category_id
			WHERE x.date BETWEEN ? AND ? AND x.ht_cents>=5000 AND c.code IN ('assurances','logiciels','hebergement','loyer','communication')
			AND (SELECT COUNT(*) FROM {expenses} y WHERE IFNULL(y.supplier_name,'')=IFNULL(x.supplier_name,'') AND y.date BETWEEN ? AND ?)=1 ORDER BY x.ht_cents DESC LIMIT 12",
			array( $fy['start_date'], $fy['end_date'], $fy['start_date'], $fy['end_date'] ) ) as $x ) {
			$ch = self::charge_of( (int) $x['id'] );
			if ( ! $ch || (int) $ch['cents'] <= 0 || in_array( (int) $x['id'], $used, true ) ) {
				continue;
			}
			$end           = gmdate( 'Y-m-d', strtotime( $x['date'] . ' +1 year -1 day' ) );
			$out['cca'][] = array( 'expense_id' => (int) $x['id'], 'nom' => $x['supplier_name'] ?: $x['label'], 'date' => $x['date'], 'compte' => $ch['account'], 'total_cents' => (int) $ch['cents'],
				'du' => $x['date'], 'au' => $end, 'part_cents' => self::share( (int) $ch['cents'], $x['date'], $end, $fy['end_date'] ) );
		}
		$w = array( $fy['end_date'], gmdate( 'Y-m-d', strtotime( $fy['end_date'] . ' +60 days' ) ) );
		foreach ( AC_DB::q( "SELECT x.id, x.date, x.supplier_name, x.label, x.ht_cents, x.vat_rate, x.vat_regime, c.account FROM {expenses} x JOIN {categories} c ON c.id=x.category_id
			WHERE x.date>? AND x.date<=? AND x.ht_cents>=5000 AND c.rule<>'personnel' AND c.is_asset=0 ORDER BY x.date LIMIT 20", $w ) as $x ) {
			if ( ! in_array( (int) $x['id'], $used, true ) ) {
				$out['fnp'][] = array( 'expense_id' => (int) $x['id'], 'nom' => $x['supplier_name'] ?: $x['label'], 'date' => $x['date'], 'compte' => $x['account'], 'total_cents' => (int) $x['ht_cents'],
					'taux' => 'fr' === $x['vat_regime'] && '20' === $x['vat_rate'] ? '20' : '0' );
			}
		}
		foreach ( AC_DB::q( "SELECT s.id, s.number, s.issue_date, s.ht_cents, s.vat_cents, p.name FROM {sales_invoices} s JOIN {parties} p ON p.id=s.client_id
			WHERE s.issue_date>? AND s.issue_date<=? AND s.kind='facture' AND s.status<>'annulee' ORDER BY s.issue_date LIMIT 20", $w ) as $s ) {
			$out['fae'][] = array( 'nom' => "{$s['name']}, facture {$s['number']}", 'date' => $s['issue_date'], 'total_cents' => (int) $s['ht_cents'], 'taux' => (int) $s['vat_cents'] ? '20' : '0' );
		}
		return $out;
	}

	/** Part d'un montant qui dépasse la fin de l'exercice, au prorata des jours. */
	public static function share( int $cents, string $from, string $to, string $end ): int {
		$day   = function ( $a, $b ) { return (int) round( ( strtotime( $b ) - strtotime( $a ) ) / 86400 ); };
		$total = $day( $from, $to ) + 1;
		$after = max( 0, min( $total, $day( $end, $to ) ) );
		return $total > 0 ? intdiv( $cents * $after * 2 + $total, $total * 2 ) : 0;
	}

	// ------------------------------------------------------------ écritures d'inventaire
	/** Écritures d'inventaire créées depuis le parcours. */
	private static function entries( array $fy ): array {
		$out = array();
		foreach ( AC_DB::q( "SELECT e.id, e.label, e.source_type, e.status, e.piece_ref, SUM(l.debit_cents) cents FROM {entries} e JOIN {entry_lines} l ON l.entry_id=e.id
			WHERE e.source_type LIKE 'inventaire_%' AND e.date=? AND e.reversed_by IS NULL AND e.label NOT LIKE 'Contrepassation%' GROUP BY e.id ORDER BY e.id", array( $fy['end_date'] ) ) as $e ) {
			$out[] = array( 'id' => (int) $e['id'], 'type' => substr( $e['source_type'], 11 ), 'label' => $e['label'], 'cents' => (int) $e['cents'],
				'expense_id' => preg_match( '/^INVD(\d+)$/', (string) $e['piece_ref'], $m ) ? (int) $m[1] : null );
		}
		return $out;
	}

	public static function add_entry( int $fy_id, array $d ): array {
		$fy    = self::fy( $fy_id );
		$kind  = (string) ( $d['type'] ?? '' );
		$cents = (int) ( $d['cents'] ?? 0 );
		$rate  = '20' === (string) ( $d['taux'] ?? '0' ) ? '20' : '0';
		$name  = trim( (string) ( $d['nom'] ?? '' ) );
		if ( 'closed' === $fy['status'] ) {
			throw new AC_Error( 'Cet exercice est clôturé : ses comptes ne changent plus.' );
		}
		if ( ! in_array( $kind, self::KINDS, true ) ) {
			throw new AC_Error( "Type d'écriture inconnu." );
		}
		if ( $cents <= 0 ) {
			throw new AC_Error( 'Indiquez un montant hors taxes supérieur à zéro.' );
		}
		if ( '' === $name ) {
			throw new AC_Error( 'Indiquez de quoi il s\'agit : fournisseur, client ou prestation.' );
		}
		$expense = (int) ( $d['expense_id'] ?? 0 );
		$charge  = preg_replace( '/\D/', '', (string) ( $d['compte'] ?? '' ) );
		if ( in_array( $kind, array( 'cca', 'fnp' ), true ) && ( ! $charge || '6' !== $charge[0] ) ) {
			throw new AC_Error( 'Choisissez la nature de la dépense.' );
		}
		$vat = AC_Money::vat_from_ht( $cents, $rate );
		$l   = array( 'label' => $name );
		if ( 'cca' === $kind ) {
			$lines = array( ac_d( '486000', $cents, $l ), ac_c( $charge, $cents, $l ) );
			$label = "Charge constatée d'avance : $name";
		} elseif ( 'pca' === $kind ) {
			$lines = array( ac_d( '706000', $cents, $l ), ac_c( '487000', $cents, $l ) );
			$label = "Produit constaté d'avance : $name";
		} elseif ( 'fnp' === $kind ) {
			$lines = array( ac_d( $charge, $cents, $l ), ac_d( '445860', $vat, $l ), ac_c( '408000', $cents + $vat, $l ) );
			$label = "Facture à recevoir : $name";
		} else {
			$lines = array( ac_d( '418100', $cents + $vat, $l ), ac_c( '706000', $cents, $l ), ac_c( '445870', $vat, $l ) );
			$label = "Facture à établir : $name";
		}
		AC_DB::tx( function () use ( $fy, $kind, $label, $lines, $expense ) {
			$id = AC_Ledger::create_entry( 'OD', $fy['end_date'], $label, $lines, array( 'piece_ref' => $expense ? "INVD$expense" : 'INV', 'source_type' => "inventaire_$kind" ) );
			AC_DB::update( 'entries', array( 'source_id' => $id ), $id );
			AC_DB::audit( 'creation', 'inventaire', $id, null, array( 'type' => $kind, 'libelle' => $label ) );
		} );
		$s                      = self::state( $fy_id );
		$s['answers'][ $kind ] = 'fait';
		self::save( $fy_id, $s );
		return self::path( $fy_id );
	}

	public static function remove_entry( int $fy_id, int $id ): array {
		$fy = self::fy( $fy_id );
		$e  = AC_DB::q1( "SELECT * FROM {entries} WHERE id=? AND date=? AND source_type LIKE 'inventaire_%'", array( $id, $fy['end_date'] ) );
		if ( 'closed' === $fy['status'] || ! $e ) {
			throw new AC_Error( "Cette écriture d'inventaire ne peut plus être retirée." );
		}
		AC_DB::tx( function () use ( $e, $fy ) { AC_Ledger::clear_source( $e['source_type'], (int) $e['source_id'], "Écriture d'inventaire retirée", $fy['end_date'] ); } );
		$kind = substr( $e['source_type'], 11 );
		if ( ! array_filter( self::entries( $fy ), function ( $x ) use ( $kind ) { return $x['type'] === $kind; } ) ) {
			$s = self::state( $fy_id );
			unset( $s['answers'][ $kind ] );
			self::save( $fy_id, $s );
		}
		return self::path( $fy_id );
	}

	/** À la clôture : chaque écriture d'inventaire est inversée au premier jour de l'exercice suivant. */
	public static function reverse_inventory( array $fy, array $next ): int {
		$n = 0;
		foreach ( self::entries( $fy ) as $e ) {
			$type = 'extourne_' . $e['type'];
			if ( AC_Ledger::source_entries( $type, $e['id'] ) ) {
				continue;
			}
			$lines = array();
			foreach ( AC_DB::q( 'SELECT account, label, debit_cents, credit_cents FROM {entry_lines} WHERE entry_id=? ORDER BY id', array( $e['id'] ) ) as $l ) {
				$lines[] = new AC_Line( $l['account'], (int) $l['credit_cents'], (int) $l['debit_cents'], array( 'label' => $l['label'] ) );
			}
			AC_Ledger::create_entry( 'OD', $next['start_date'], 'Extourne : ' . $e['label'], $lines, array( 'piece_ref' => 'EXT', 'source_type' => $type, 'source_id' => $e['id'] ) );
			$n++;
		}
		return $n;
	}

	// ------------------------------------------------------------ actions
	public static function confirm( int $fy_id, string $step, bool $done, ?string $date = null ): array {
		$fy = self::fy( $fy_id );
		if ( isset( self::CALENDAR[ $step ] ) ) {
			if ( $done && 'closed' !== $fy['status'] ) {
				throw new AC_Error( "Clôturez d'abord l'exercice : les montants à déclarer sont figés à ce moment là." );
			}
			$date = $date ?: AC_DB::today();
			if ( ! preg_match( '/^\d{4}-\d\d-\d\d$/', $date ) || $date <= $fy['end_date'] || $date > AC_DB::today() ) {
				throw new AC_Error( "La date doit être comprise entre la fin de l'exercice et aujourd'hui." );
			}
			AC_Calendar::set_done( self::CALENDAR[ $step ] . ":$fy_id", $done, $date );
		} elseif ( in_array( $step, self::CONFIRM, true ) ) {
			$s = self::state( $fy_id );
			if ( $done ) {
				$cur = null;
				foreach ( self::path( $fy_id )['etapes'] as $e ) {
					$cur = $e['id'] === $step ? $e : $cur;
				}
				if ( ! $cur || ! $cur['confirmable'] ) {
					throw new AC_Error( $cur ? $cur['resume'] : 'Étape inconnue.' );
				}
				$s['ok'][ $step ] = array( 'date' => AC_DB::today(), 'n' => (int) $cur['a_verifier'] );
			} else {
				unset( $s['ok'][ $step ] );
			}
			self::save( $fy_id, $s );
		} else {
			throw new AC_Error( 'Cette étape se valide toute seule.' );
		}
		AC_DB::audit( $done ? 'etape_faite' : 'etape_rouverte', 'cloture', $fy_id, null, array( 'etape' => $step, 'date' => $date ) );
		return self::path( $fy_id );
	}

	public static function answer( int $fy_id, string $id, ?string $v ): array {
		$fy = self::fy( $fy_id );
		if ( 'closed' === $fy['status'] ) {
			throw new AC_Error( 'Cet exercice est clôturé.' );
		}
		if ( ! in_array( $id, array_column( AC_Closing::QUESTIONS, 'id' ), true ) || ! in_array( $v, array( 'non', 'oui', 'fait', null ), true ) ) {
			throw new AC_Error( 'Réponse inconnue.' );
		}
		if ( 'non' === $v && array_filter( self::entries( $fy ), function ( $e ) use ( $id ) { return $e['type'] === $id; } ) ) {
			throw new AC_Error( "Retirez d'abord les écritures enregistrées pour cette question." );
		}
		$s = self::state( $fy_id );
		if ( null === $v ) {
			unset( $s['answers'][ $id ] );
		} else {
			$s['answers'][ $id ] = $v;
		}
		unset( $s['ok']['inventaire'] );
		$all = true;
		foreach ( AC_Closing::QUESTIONS as $q ) {
			$all = $all && in_array( $s['answers'][ $q['id'] ] ?? '', array( 'non', 'fait' ), true );
		}
		if ( $all ) {
			$s['ok']['inventaire'] = array( 'date' => AC_DB::today(), 'n' => 0 );
		}
		self::save( $fy_id, $s );
		return self::path( $fy_id );
	}

	/** Report dans les réglages de ce dont l'exercice suivant a besoin : impôt payé (acomptes) et déficit restant. */
	public static function carry( int $fy_id ): array {
		$fy = self::fy( $fy_id );
		$r  = self::next_values( $fy );
		if ( ! $r ) {
			throw new AC_Error( "Clôturez d'abord l'exercice." );
		}
		AC_DB::set_setting( 'tax', array_merge( AC_DB::get_setting( 'tax' ), array( 'previous_is_cents' => $r['is_cents'], 'loss_carryforward_cents' => $r['deficit_cents'] ) ) );
		return self::path( $fy_id );
	}

	private static function next_values( array $fy ): ?array {
		$sum = json_decode( (string) $fy['summary'], true );
		if ( 'closed' !== $fy['status'] || ! isset( $sum['deficit_restant_cents'] ) ) {
			return null; // exercice clôturé avec une version antérieure : à renseigner à la main dans les réglages
		}
		$t = AC_DB::get_setting( 'tax' );
		$r = array( 'is_cents' => (int) $sum['is_cents'], 'deficit_cents' => (int) $sum['deficit_restant_cents'] );
		$r['fait'] = (int) $t['previous_is_cents'] === $r['is_cents'] && (int) $t['loss_carryforward_cents'] === $r['deficit_cents'];
		return $r;
	}

	// ------------------------------------------------------------ le parcours
	public static function path( $fy_id = null, bool $brief = false ): array {
		$fy     = $fy_id ? self::fy( (int) $fy_id ) : self::current();
		$id     = (int) $fy['id'];
		$today  = AC_DB::today();
		$year   = substr( $fy['end_date'], 0, 4 );
		$over   = $today > $fy['end_date'];
		$closed = 'closed' === $fy['status'];
		$st     = self::state( $id );
		$fr     = array( 'AC_Checks', 'd' );
		$eur    = array( 'AC_Money', 'fmt' );
		$n      = function ( int $x, string $one, string $many ) { return $x . ' ' . ( $x > 1 ? $many : $one ); };
		$cal    = array();
		foreach ( AC_Calendar::items( $fy['end_date'], gmdate( 'Y-m-d', strtotime( $fy['end_date'] . ' +15 months' ) ) ) as $it ) {
			$cal[ $it['key'] ] = $it;
		}
		$steps = array();
		$add   = function ( string $k, string $etat, string $resume, array $o = array() ) use ( &$steps ) {
			$steps[ $k ] = array_merge( array( 'id' => $k, 'phase' => self::STEPS[ $k ][0], 'titre' => self::STEPS[ $k ][1], 'etat' => $etat, 'resume' => $resume, 'confirmable' => false,
				'a_verifier' => 0, 'fait_le' => null, 'echeance' => null, 'detail' => array() ), $o );
		};
		// Une confirmation donnée avant la fin de l'exercice compte, mais doit être refaite une fois l'année finie.
		$ask = function ( string $k, string $todo, string $done, array $o = array() ) use ( $add, $st, $fy, $over, $closed ) {
			$ok = $st['ok'][ $k ] ?? null;
			if ( $closed && 'archive' !== $k ) {
				$add( $k, 'fait', $done, $o + array( 'fait_le' => $ok['date'] ?? null ) );
			} elseif ( $ok && $over && $ok['date'] <= $fy['end_date'] ) {
				$add( $k, 'a_revoir', "Confirmé avant la fin de l'exercice : un dernier regard suffit.", $o + array( 'confirmable' => true ) );
			} elseif ( $ok ) {
				$add( $k, 'fait', $done . ( $over ? '' : " À revoir après la fin de l'exercice." ), $o + array( 'fait_le' => $ok['date'], 'confirmable' => true ) );
			} else {
				$add( $k, 'a_faire', $todo, $o + array( 'confirmable' => true ) );
			}
		};

		// 1. Société
		$co      = AC_DB::get_setting( 'company' );
		$tax     = AC_DB::get_setting( 'tax' );
		$missing = AC_Closing::missing();
		$add( 'societe', $missing && ! $closed ? 'a_corriger' : 'fait', $missing && ! $closed ? $n( count( $missing ), 'information à compléter', 'informations à compléter' ) : 'Informations complètes.', array( 'detail' => array(
			'manques' => $missing, 'nom' => $co['name'], 'siren' => $co['siren'], 'capital_cents' => (int) $co['capital_cents'], 'capital_libere' => ! empty( $co['capital_fully_paid'] ),
			'personnes_physiques' => ! empty( $co['held_by_natural_persons_75'] ), 'regime_tva' => $tax['vat_regime'], 'periodicite' => $tax['vat_periodicity'], 'regime_is' => $tax['is_regime'],
			'is_precedent_cents' => (int) $tax['previous_is_cents'], 'deficit_cents' => (int) $tax['loss_carryforward_cents'] ) ) );

		// 2, 3, 4. Contrôles de la période
		$groups = array( 'operations' => array(), 'justificatifs' => array(), 'banque' => array() );
		foreach ( $closed ? array() : AC_Checks::period_checks( $fy['start_date'], $fy['end_date'] ) as $i ) {
			$groups[ in_array( $i['type'], self::JUSTIF, true ) ? 'justificatifs' : ( in_array( $i['type'], self::BANQUE, true ) ? 'banque' : 'operations' ) ][] = $i;
		}
		$rec = AC_Checks::bank_reconciliation( $fy['end_date'] );
		foreach ( $groups as $k => $l ) {
			$bad   = count( array_filter( $l, function ( $i ) { return 'bloquant' === $i['niveau']; } ) );
			$check = count( array_filter( $l, function ( $i ) { return 'a_verifier' === $i['niveau']; } ) );
			$o     = array( 'a_verifier' => $check, 'detail' => array( 'points' => $l ) );
			if ( 'banque' === $k ) {
				$o['detail'] += array( 'rapprochement' => $rec );
			}
			$clean = array( 'operations' => 'Tout est rangé.', 'justificatifs' => 'Aucun justificatif ne manque.', 'banque' => 'La comptabilité tombe juste avec la banque.' )[ $k ];
			$ok    = $st['ok'][ $k ] ?? null;
			if ( $closed ) {
				$add( $k, 'fait', $clean, $o );
			} elseif ( $bad ) {
				$add( $k, 'a_corriger', $n( $bad, 'point à corriger', 'points à corriger' ) . ( $check ? ', ' . $n( $check, 'à vérifier', 'à vérifier' ) : '' ) . '.', $o );
			} elseif ( 'banque' === $k && null === $rec['solde_banque_cents'] ) {
				$ask( $k, 'Aucun solde de banque connu : comparez avec votre relevé.', 'Comparé avec le relevé.', $o );
			} elseif ( $check && ! ( $ok && $ok['n'] >= $check && ( ! $over || $ok['date'] > $fy['end_date'] ) ) ) {
				$add( $k, 'a_verifier', $n( $check, 'point à vérifier', 'points à vérifier' ) . ' : corrigez ou confirmez que tout est normal.', $o + array( 'confirmable' => true ) );
			} else {
				$add( $k, 'fait', ( $check ? $n( $check, 'point vérifié et accepté.', 'points vérifiés et acceptés.' ) : $clean ) . ( $over ? '' : ' Contrôle refait en continu.' ), $o + array( 'fait_le' => $check ? $ok['date'] : null, 'confirmable' => (bool) $check ) );
			}
		}

		// 5. TVA
		$vat  = self::vat( $fy );
		$late = count( array_filter( $vat['periodes'], function ( $p ) { return ! $p['fait'] && $p['fini']; } ) );
		$left = count( array_filter( $vat['periodes'], function ( $p ) { return ! $p['fait'] && ! $p['fini']; } ) );
		if ( ! $vat['suivi'] ) {
			$add( 'tva', 'sans_objet', 'franchise' === $vat['regime'] ? 'Franchise en base : aucune déclaration de TVA.' : 'Régime simplifié : la déclaration annuelle CA12 se dépose en mai.', array( 'detail' => $vat ) );
		} elseif ( $closed || ( ! $late && ! $left ) ) {
			$add( 'tva', 'fait', 'Toutes les déclarations sont faites.', array( 'detail' => $vat ) );
		} elseif ( $late ) {
			$add( 'tva', 'a_faire', $n( $late, 'déclaration à déposer', 'déclarations à déposer' ) . ( $left ? ', ' . $n( $left, 'autre à venir', 'autres à venir' ) : '' ) . '.', array( 'detail' => $vat ) );
		} else {
			$add( 'tva', 'attente', 'À jour. ' . $n( $left, 'période restante, à déclarer quand elle sera finie.', 'périodes restantes, à déclarer quand elles seront finies.' ), array( 'detail' => $vat ) );
		}

		// 6, 7, 8. Ce que seul l'utilisateur sait
		$per = self::personal( $fy );
		$ask( 'kilometres', 'Avez vous tout saisi : trajets, tickets payés avec votre carte personnelle ?', $n( $per['trajets'], 'trajet', 'trajets' ) . ' et ' . $n( $per['achats'], 'achat personnel', 'achats personnels' ) . ' enregistrés.', array( 'detail' => $per ) );
		$ans  = $st['answers'];
		$inv  = self::entries( $fy );
		$miss = 0;
		$wait = 0;
		foreach ( AC_Closing::QUESTIONS as $q ) {
			$miss += isset( $ans[ $q['id'] ] ) ? 0 : 1;
			$wait += 'oui' === ( $ans[ $q['id'] ] ?? '' ) ? 1 : 0;
		}
		$o = array( 'detail' => array( 'reponses' => $ans, 'ecritures' => $inv, 'pistes' => $brief || $closed ? array() : self::leads( $fy ), 'questions' => AC_Closing::QUESTIONS ) );
		if ( ! $closed && ( $miss || $wait ) ) {
			$add( 'inventaire', 'a_faire', ( $miss ? $n( $miss, 'question sans réponse', 'questions sans réponse' ) : $n( $wait, 'écriture à enregistrer', 'écritures à enregistrer' ) ) . '.', $o );
		} else {
			$ask( 'inventaire', 'Relisez vos réponses et confirmez.', $inv ? $n( count( $inv ), 'écriture enregistrée.', 'écritures enregistrées.' ) : 'Rien à régulariser.', $o );
		}
		$assets = array();
		foreach ( AC_DB::q( 'SELECT * FROM {fixed_assets} WHERE in_service_date<=? AND (disposal_date IS NULL OR disposal_date>=?) ORDER BY in_service_date', array( $fy['end_date'], $fy['start_date'] ) ) as $a ) {
			$dep      = AC_Services::depreciation_for_year( $a, $fy['start_date'], $fy['end_date'] );
			$assets[] = array( 'nom' => $a['label'], 'service' => $a['in_service_date'], 'cout_cents' => (int) $a['cost_cents'], 'dotation_cents' => (int) $dep['dotation_cents'], 'vnc_cents' => (int) $dep['vnc_fin_cents'], 'sorti' => $a['disposal_date'] );
		}
		$ask( 'immobilisations', $assets ? 'Tout ce matériel est il toujours utilisé ?' : 'Aucun matériel enregistré : est ce bien le cas ?',
			$assets ? $n( count( $assets ), 'bien amorti.', 'biens amortis.' ) : 'Aucun matériel à amortir.', array( 'detail' => array( 'biens' => $assets ) ) );

		// 9, 10. Relire puis clôturer
		$before = array_filter( $steps, function ( $s ) { return ! in_array( $s['etat'], array( 'fait', 'sans_objet' ), true ); } );
		$sum    = json_decode( (string) $fy['summary'], true ) ?: array();
		if ( $over || $closed ) {
			$ask( 'comptes', 'Regardez les chiffres une dernière fois avant de les figer.', 'Comptes relus.' );
		} else {
			$add( 'comptes', 'attente', 'Chiffres provisoires jusqu\'au ' . $fr( $fy['end_date'] ) . '.' );
		}
		$prev = AC_DB::q1( "SELECT * FROM {fiscal_years} WHERE end_date<? AND status<>'closed' ORDER BY end_date LIMIT 1", array( $fy['start_date'] ) );
		$left = array_values( array_map( function ( $s ) { return array( 'id' => $s['id'], 'titre' => $s['titre'], 'resume' => $s['resume'] ); },
			array_filter( $steps, function ( $s ) { return ! in_array( $s['etat'], array( 'fait', 'sans_objet' ), true ); } ) ) );
		$o    = array( 'detail' => array( 'restent' => $left, 'possible' => $over && ! $closed && ! $prev, 'resultat_cents' => $sum['resultat_cents'] ?? null, 'is_cents' => $sum['is_cents'] ?? null ) );
		if ( $closed ) {
			$add( 'cloture', 'fait', 'Exercice clôturé, comptes figés.', $o + array( 'fait_le' => substr( (string) $fy['closed_at'], 0, 10 ) ) );
		} elseif ( ! $over ) {
			$add( 'cloture', 'attente', 'Possible à partir du ' . $fr( gmdate( 'Y-m-d', strtotime( $fy['end_date'] . ' +1 day' ) ) ) . '.', $o );
		} elseif ( $prev ) {
			$add( 'cloture', 'attente', "Clôturez d'abord l'exercice " . substr( $prev['end_date'], 0, 4 ) . '.', $o );
		} else {
			$add( 'cloture', $left ? 'attente' : 'a_faire', $left ? $n( count( $left ), 'étape à terminer avant.', 'étapes à terminer avant.' ) : 'Tout est prêt.', $o );
		}

		// 11 à 14. Démarches, partagées avec le calendrier
		$texts = array(
			'liasse'      => array( 'Recopiez les montants du guide, case par case, dans votre espace professionnel impots.gouv.', 'Liasse envoyée.' ),
			'is'          => array( "À déposer même si aucun impôt n'est dû.", 'Relevé de solde déposé.' ),
			'affectation' => array( "Signez la décision de l'associé unique et enregistrez l'affectation.", 'Comptes approuvés.' ),
			'greffe'      => array( 'En ligne, sur le guichet unique des entreprises (INPI).', 'Comptes déposés.' ),
		);
		$aff   = $closed ? AC_Ledger::source_entries( 'affectation', $id ) : array();
		foreach ( self::CALENDAR as $k => $key ) {
			$it = $cal[ "$key:$id" ] ?? array( 'due' => null, 'days' => null, 'done' => false, 'done_at' => null );
			$o  = array( 'echeance' => $it['due'], 'jours' => $it['days'], 'fait_le' => $it['done_at'], 'confirmable' => $closed );
			if ( 'affectation' === $k ) {
				$o['detail']['ecriture'] = (bool) $aff;
				if ( $closed && ! $aff ) {
					$o['confirmable'] = false;
				}
			}
			$ok = $it['done'] && ( 'affectation' !== $k || $aff );
			$add( $k, ! $closed ? 'attente' : ( $ok ? 'fait' : 'a_faire' ), ! $closed ? 'Après la clôture.' : $texts[ $k ][ $ok ? 1 : 0 ], $o );
		}
		if ( $closed ) {
			$next = self::next_values( $fy );
			$ask( 'archive', 'Gardez une copie complète hors de votre hébergement.', 'Dossier archivé.', array( 'detail' => array( 'reports' => $next, 'dernier_export' => get_option( AC_DB::opt( 'last_full_export' ), null ) ) ) );
		} else {
			$add( 'archive', 'attente', 'Après la clôture.' );
		}

		$done = 0;
		$cur  = null;
		foreach ( $steps as $s ) {
			$done += in_array( $s['etat'], array( 'fait', 'sans_objet' ), true ) ? 1 : 0;
			$cur   = $cur ?: ( in_array( $s['etat'], array( 'a_faire', 'a_verifier', 'a_corriger', 'a_revoir' ), true ) ? $s : null );
		}
		$out = array(
			'exercice' => array( 'id' => $id, 'annee' => $year, 'debut' => $fy['start_date'], 'fin' => $fy['end_date'], 'cloture' => $closed, 'termine' => $over,
				'jours_restants' => $over ? 0 : (int) round( ( strtotime( $fy['end_date'] ) - strtotime( $today ) ) / 86400 ) + 1 ),
			'faites' => $done, 'total' => count( $steps ),
			'suivante' => $cur ? array( 'id' => $cur['id'], 'titre' => $cur['titre'], 'resume' => $cur['resume'], 'echeance' => $cur['echeance'] ) : null,
		);
		if ( ! $brief ) {
			$out['phases'] = self::PHASES;
			$out['etapes'] = array_values( $steps );
		}
		return $out;
	}
}
