<?php
/**
 * Tests de scénario sur données fictives, dans des tables séparées (préfixe « actest_ ») :
 * jamais mélangées avec les données réelles.
 *
 * Lancement : WP_LOAD=/chemin/vers/wp-load.php php tests/run.php
 */
define( 'AC_TABLE_PREFIX', 'actest_' );
// AC_MOCK=1 : intégrations Qonto et IA testées contre des serveurs simulés (tests/mock-server.php sur le port 8099).
if ( getenv( 'AC_MOCK' ) ) {
	define( 'AC_QONTO_BASE_URL', 'http://127.0.0.1:8099' );
	define( 'AC_ANTHROPIC_BASE_URL', 'http://127.0.0.1:8099' );
}
$_SERVER['HTTP_HOST']   = $_SERVER['HTTP_HOST'] ?? 'localhost';
$_SERVER['REQUEST_URI'] = '/';
require getenv( 'WP_LOAD' ) ?: dirname( __DIR__, 4 ) . '/wp-load.php';
if ( ! defined( 'AC_VERSION' ) ) {
	require dirname( __DIR__ ) . '/aurea-compta.php';
}
wp_set_current_user( 1 );

$GLOBALS['ac_fail'] = 0;
$GLOBALS['ac_pass'] = 0;
function ok( $cond, $msg ) {
	if ( ! $cond ) {
		throw new Exception( "Échec : $msg" );
	}
}
function eq( $a, $b, $msg ) {
	if ( $a !== $b ) {
		throw new Exception( "Échec : $msg (obtenu " . var_export( $a, true ) . ', attendu ' . var_export( $b, true ) . ')' );
	}
}
function raises( callable $fn, $msg ) {
	try {
		$fn();
	} catch ( AC_Error $e ) {
		return;
	}
	throw new Exception( "Échec : exception attendue : $msg" );
}
function setup() {
	AC_DB::drop_all();
	foreach ( array( 's_company', 's_tax', 's_confirmed', 's_bank_statement', 's_invoicing', 's_ai', 's_qonto', 's_vehicle', 's_reminders', 'secrets', 'schema', 'calendar_done', 'calendar_reminded', 'not_duplicates', 'duplicate_ok_suppliers', 'closing_path', 'recurring', 'demarches' ) as $o ) {
		delete_option( AC_DB::opt( $o ) );
	}
	AC_DB::install();
	AC_DB::exec( 'DELETE FROM {fiscal_years}' );
	AC_DB::insert( 'fiscal_years', array( 'start_date' => '2026-01-01', 'end_date' => '2026-12-31' ) );
	update_option( AC_DB::opt( 's_company' ), array_merge( AC_DB::get_setting( 'company' ), array( 'siren' => '123456789', 'associate_name' => 'Alexandre Coury', 'capital_cents' => 100000 ) ), false );
	update_option( AC_DB::opt( 's_tax' ), array_merge( AC_DB::get_setting( 'tax' ), array( 'vat_regime' => 'reel_normal', 'vat_periodicity' => 'mensuelle' ) ), false );
	update_option( AC_DB::opt( 's_confirmed' ), array( 'company' => true, 'tax' => true ), false );
}
function test( $name, callable $fn ) {
	setup();
	try {
		$fn();
		$r = AC_Ledger::check_integrity();
		ok( $r['ok'], 'intégrité du grand livre ' . wp_json_encode( $r ) );
		$GLOBALS['ac_pass']++;
		echo "  ok  $name\n";
	} catch ( Throwable $e ) {
		$GLOBALS['ac_fail']++;
		echo "ÉCHEC $name\n      " . $e->getMessage() . "\n      " . basename( $e->getFile() ) . ':' . $e->getLine() . "\n";
	}
}
function tx( $ext, $d, $amount, $who, $op = 'card' ) {
	AC_Services::import_transactions( array( array( 'external_id' => $ext, 'date' => $d, 'amount_cents' => $amount, 'label' => $who, 'counterparty' => $who, 'operation_type' => $op ) ), 'qonto' );
	return AC_DB::q1( 'SELECT * FROM {bank_transactions} WHERE external_id=?', array( $ext ) );
}
function doc( $name ) {
	return AC_Services::store_document( $name, "%PDF-1.4 justificatif de test $name" );
}
function throws( callable $f, $has, $msg ) {
	try {
		$f();
	} catch ( AC_Error $e ) {
		return ok( false !== strpos( $e->getMessage(), $has ), $msg );
	}
	ok( false, $msg );
}
function cat( $code ) {
	return AC_DB::q1( 'SELECT id FROM {categories} WHERE code=?', array( $code ) )['id'];
}
function bal( $acc, $to = null, $from = null ) {
	return AC_Ledger::balance( $acc, $to, $from );
}
function lines_of( $type, $id ) {
	$out = array();
	foreach ( AC_Ledger::source_entries( $type, $id ) as $e ) {
		foreach ( AC_DB::q( 'SELECT account, debit_cents, credit_cents FROM {entry_lines} WHERE entry_id=? ORDER BY account', array( $e['id'] ) ) as $l ) {
			$out[] = $l['account'] . ':' . $l['debit_cents'] . ':' . $l['credit_cents'];
		}
	}
	sort( $out );
	return $out;
}

echo "Aurea Compta : tests\n";

test( 'Arrondis sans erreur', function () {
	eq( AC_Money::to_cents( '0,1' ) + AC_Money::to_cents( '0.2' ), 30, '0,1 + 0,2' );
	eq( AC_Money::to_cents( '1 234,56' ), 123456, 'espaces' );
	eq( AC_Money::to_cents( '-0,005' ), -1, 'demi éloigné de zéro' );
	for ( $ttc = 1; $ttc < 5000; $ttc++ ) {
		list( $ht, $v ) = AC_Money::split_ttc( $ttc, '20' );
		ok( $ht + $v === $ttc, "HT + TVA = TTC pour $ttc" );
	}
	eq( AC_Money::vat_from_ht( 333, '5.5' ), 18, 'TVA 5,5 %' );
	eq( AC_Money::fmt( -123456 ), '-1 234,56 €', 'format' );
} );

test( 'Facture client avec TVA exigible à l\'encaissement', function () {
	$r = AC_Services::save_sales_invoice( array( 'client_name' => 'Client Alpha', 'issue_date' => '2026-01-10', 'due_date' => '2026-02-10',
		'lines' => array( array( 'description' => 'Site vitrine', 'quantity' => '1', 'unit_price_cents' => 100000, 'vat_rate' => '20' ) ) ) );
	eq( $r['number'], 'F2026-0001', 'numéro' );
	eq( lines_of( 'vente', $r['id'] ), array( '411000:120000:0', '445870:0:20000', '706000:0:100000' ), 'écriture' );
	eq( AC_Vat::compute( '2026-01-01', '2026-01-31' )['tva_brute_cents'], 0, 'pas de TVA avant encaissement' );
} );

test( 'Numérotation des factures unique et continue', function () {
	AC_Services::save_sales_invoice( array( 'client_name' => 'A', 'issue_date' => '2026-01-10', 'number' => 'F2026-0001', 'lines' => array( array( 'unit_price_cents' => 1000 ) ) ) );
	raises( function () {
		AC_Services::save_sales_invoice( array( 'client_name' => 'A', 'issue_date' => '2026-01-11', 'number' => 'F2026-0001', 'lines' => array( array( 'unit_price_cents' => 1000 ) ) ) );
	}, 'numéro en double' );
	$w = AC_Services::save_sales_invoice( array( 'client_name' => 'A', 'issue_date' => '2026-01-12', 'number' => 'F2026-0005', 'lines' => array( array( 'unit_price_cents' => 1000 ) ) ) )['warnings'];
	ok( $w && false !== strpos( $w[0], 'séquence' ), 'rupture de séquence signalée' );
} );

test( 'Facture fournisseur avec TVA et paiement Qonto', function () {
	$t = tx( 't1', '2026-01-15', -12000, 'Logiciel Pro SAS' );
	$r = AC_Services::classify_transaction( $t['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'logiciels' ), 'vat_rate' => '20', 'vat_cents' => 2000, 'document_id' => doc( 'l.pdf' ) ) );
	$x = AC_DB::q1( 'SELECT * FROM {expenses} WHERE id=?', array( $r['id'] ) );
	eq( array( $x['ht_cents'], $x['vat_cents'], $x['ttc_cents'] ), array( 10000, 2000, 12000 ), 'montants' );
	eq( bal( '651' ), 10000, 'charge' );
	eq( bal( '445660' ), 2000, 'TVA déductible au paiement' );
	eq( bal( '445860' ), 0, 'plus rien en attente' );
	eq( bal( '401' ), 0, 'fournisseur soldé' );
	eq( bal( '512' ), -12000, 'banque' );
	eq( AC_DB::val( 'SELECT status FROM {bank_transactions} WHERE id=?', array( $t['id'] ) ), 'rapproche', 'opération rapprochée' );
} );

test( 'Dépense sans TVA récupérable', function () {
	$t = tx( 't2', '2026-02-03', -5500, 'SNCF Voyageurs' );
	$r = AC_Services::classify_transaction( $t['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'deplacements' ), 'vat_rate' => '10', 'vat_cents' => 500 ) );
	AC_Services::save_expense( array( 'vat_recovery' => 0 ), $r['id'] );
	eq( bal( '625100' ), 5500, 'charge TTC' );
	eq( bal( '4456' ), 0, 'aucune TVA déductible' );
} );

test( 'Cadeau au delà du seuil de 73 €', function () {
	$r = AC_Services::save_expense( array( 'date' => '2026-03-01', 'supplier_name' => 'Cave', 'label' => 'Coffret', 'ttc_cents' => 12000, 'vat_rate' => '20',
		'category_id' => cat( 'cadeaux' ), 'payment_method' => 'a_payer' ) );
	eq( AC_DB::q1( 'SELECT vat_recovery FROM {expenses} WHERE id=?', array( $r['id'] ) )['vat_recovery'], 0, 'TVA non récupérable' );
	eq( bal( '623400' ), 12000, 'charge TTC' );
} );

test( 'Note de frais payée personnellement puis remboursée', function () {
	AC_Services::save_expense( array( 'date' => '2026-01-20', 'supplier_name' => 'Figma', 'label' => 'Abonnement', 'ttc_cents' => 3000, 'vat_rate' => '20',
		'category_id' => cat( 'logiciels' ), 'payment_method' => 'perso', 'document_id' => doc( 'ndf.pdf' ) ) );
	eq( bal( '455' ), -3000, 'la société doit 30 €' );
	eq( bal( '445660' ), 500, 'TVA déductible' );
	$s = AC_Services::associate_summary();
	eq( array( $s['avances_frais_cents'], $s['du_par_la_societe_cents'] ), array( 3000, 3000 ), 'synthèse' );
	$t = tx( 't3', '2026-02-10', -3000, 'Alexandre Coury', 'transfer' );
	eq( json_decode( $t['suggestion'], true )['type'], 'associe', 'proposition remboursement' );
	AC_Services::apply_suggestion( $t['id'] );
	$s = AC_Services::associate_summary();
	eq( array( $s['remboursements_cents'], $s['solde_cents'] ), array( 3000, 0 ), 'remboursé' );
	eq( bal( '651' ), 2500, 'charge comptée une seule fois' );
} );

test( 'Apport et remboursement en compte courant', function () {
	$t = tx( 'a1', '2026-01-05', 500000, 'Alexandre Coury', 'income' );
	AC_Services::apply_suggestion( $t['id'] );
	$t2 = tx( 'a2', '2026-06-05', -150000, 'Alexandre Coury', 'transfer' );
	AC_Services::classify_transaction( $t2['id'], array( 'type' => 'associe' ) );
	$s = AC_Services::associate_summary();
	eq( array( $s['apports_cents'], $s['remboursements_cents'], $s['solde_cents'] ), array( 500000, 150000, 350000 ), 'compte courant' );
	$inc = AC_Reports::income_statement( '2026-01-01', '2026-12-31' );
	eq( array( $inc['total_produits'], $inc['total_charges'] ), array( 0, 0 ), 'ni produit ni charge' );
} );

test( 'Apport saisi puis rapproché du virement', function () {
	$r = AC_Services::add_associate_movement( array( 'type' => 'apport', 'date' => '2026-03-01', 'amount_cents' => 20000 ) );
	ok( ! $r['matched'], 'pas encore de virement' );
	eq( AC_Services::associate_summary()['solde_cents'], 0, 'rien en comptabilité avant le virement' );
	$t = tx( 'a3', '2026-03-02', 20000, 'Virement perso', 'transfer' );
	AC_Services::link_movement( $r['id'], $t['id'] );
	eq( AC_Services::associate_summary()['apports_cents'], 20000, 'apport comptabilisé' );
} );

test( 'Capital distinct du compte courant', function () {
	$t = tx( 'c1', '2026-01-02', 100000, 'Dépôt de capital', 'transfer' );
	AC_Services::classify_transaction( $t['id'], array( 'type' => 'capital' ) );
	eq( bal( '1013' ), -100000, 'capital' );
	eq( bal( '455' ), 0, 'pas de compte courant' );
} );

test( 'Facture payée partiellement puis avoir', function () {
	$inv = AC_Services::save_sales_invoice( array( 'client_name' => 'Client Beta', 'issue_date' => '2026-01-10',
		'lines' => array( array( 'description' => 'Refonte', 'unit_price_cents' => 100000, 'vat_rate' => '20' ) ) ) );
	$t1 = tx( 'p1', '2026-02-05', 60000, 'Client Beta', 'transfer' );
	eq( json_decode( $t1['suggestion'], true )['invoice_id'], $inv['id'], 'facture proposée' );
	AC_Services::classify_transaction( $t1['id'], array( 'type' => 'vente', 'invoice_id' => $inv['id'] ) );
	$i  = AC_DB::q1( 'SELECT * FROM {sales_invoices} WHERE id=?', array( $inv['id'] ) );
	$st = AC_Services::invoice_status( $i );
	eq( array( $st['payment_status'], $st['remaining_cents'] ), array( 'partielle', 60000 ), 'paiement partiel' );
	$feb = AC_Vat::compute( '2026-02-01', '2026-02-28' );
	eq( array( $feb['tva_brute_cents'], $feb['lignes']['A1']['base_cents'] ), array( 10000, 50000 ), 'TVA au prorata de l\'encaissement' );
	$av = AC_Services::save_sales_invoice( array( 'kind' => 'avoir', 'credited_invoice_id' => $inv['id'], 'issue_date' => '2026-02-20',
		'lines' => array( array( 'description' => 'Remise', 'unit_price_cents' => 20000, 'vat_rate' => '20' ) ) ) );
	eq( $av['number'], 'AV2026-0001', 'numéro d\'avoir' );
	eq( AC_Services::invoice_status( $i )['remaining_cents'], 36000, 'reste dû après avoir' );
	$t2 = tx( 'p2', '2026-03-03', 36000, 'Client Beta', 'transfer' );
	AC_Services::classify_transaction( $t2['id'], array( 'type' => 'vente', 'invoice_id' => $inv['id'] ) );
	eq( AC_Services::invoice_status( $i )['payment_status'], 'payee', 'payée' );
	eq( AC_Vat::compute( '2026-01-01', '2026-12-31' )['tva_brute_cents'], 16000, 'TVA nette de l\'avoir' );
	eq( array( bal( '445870' ), bal( '411' ), bal( '706' ) ), array( 0, 0, -80000 ), 'comptes soldés' );
} );

test( 'Vente de biens : TVA à la facturation', function () {
	AC_Services::save_sales_invoice( array( 'client_name' => 'Gamma', 'issue_date' => '2026-04-02', 'nature' => 'biens',
		'lines' => array( array( 'unit_price_cents' => 50000, 'vat_rate' => '20', 'account' => '707000' ) ) ) );
	eq( AC_Vat::compute( '2026-04-01', '2026-04-30' )['tva_brute_cents'], 10000, 'TVA exigible' );
} );

test( 'Autoliquidation fournisseur UE', function () {
	$t = tx( 'u1', '2026-05-03', -5000, 'Google Ireland Ltd' );
	AC_Services::classify_transaction( $t['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'communication' ), 'vat_regime' => 'autoliquidation_ue', 'vat_rate' => '20', 'document_id' => doc( 'g.pdf' ) ) );
	$m = AC_Vat::compute( '2026-05-01', '2026-05-31' );
	eq( array( $m['lignes']['A3']['base_cents'], $m['tva_brute_cents'], $m['lignes']['20']['taxe_cents'], $m['a_payer_cents'] ), array( 5000, 1000, 1000, 0 ), 'déclaration' );
	eq( bal( '623100' ), 5000, 'charge HT' );
} );

test( 'Immobilisation amortissable', function () {
	$t = tx( 'i1', '2026-04-01', -180000, 'Apple Store' );
	AC_Services::classify_transaction( $t['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'immobilisation' ), 'vat_rate' => '20', 'nature' => 'biens',
		'label' => 'MacBook Pro', 'document_id' => doc( 'mac.pdf' ) ) );
	$fa = AC_DB::q1( 'SELECT * FROM {fixed_assets}' );
	eq( array( $fa['cost_cents'], $fa['duration_years'] ), array( 150000, 3 ), 'fiche' );
	eq( array( bal( '2183' ), bal( '445620' ) ), array( 150000, 30000 ), 'immobilisation et TVA' );
	$fy    = AC_Closing::fiscal_year();
	$sched = AC_Services::post_depreciation( $fy['id'] );
	$dot   = $sched[0]['dotation_cents'];
	eq( $dot, (int) round( 150000 * 275 / 1096 ), 'prorata temporis' );
	eq( array( bal( '6811' ), bal( '28183' ) ), array( $dot, -$dot ), 'écriture' );
	$total = 0;
	for ( $y = 2026; $y <= 2029; $y++ ) {
		$total += AC_Services::depreciation_for_year( $fa, "$y-01-01", "$y-12-31" )['dotation_cents'];
	}
	eq( $total, 150000, 'amortissement total' );
	eq( AC_Vat::compute( '2026-04-01', '2026-04-30' )['lignes']['19']['taxe_cents'], 30000, 'ligne 19' );
} );

test( 'Écriture validée protégée et correction tracée', function () {
	$r = AC_Services::save_expense( array( 'date' => '2026-01-20', 'supplier_name' => 'X', 'label' => 'Y', 'ttc_cents' => 1200, 'vat_rate' => '20',
		'category_id' => cat( 'fournitures' ), 'payment_method' => 'a_payer' ) );
	$e = AC_Ledger::source_entries( 'depense', $r['id'] )[0];
	AC_Ledger::validate_entry( $e['id'] );
	AC_Services::save_expense( array( 'ttc_cents' => 2400 ), $r['id'], 'Montant corrigé' );
	$rev = AC_DB::q1( 'SELECT * FROM {entries} WHERE reversal_of=?', array( $e['id'] ) );
	ok( $rev && 'valide' === $rev['status'], 'contrepassation validée' );
	eq( bal( '606400' ), 2000, 'nouvelle charge' );
	ok( (bool) AC_DB::q1( "SELECT id FROM {audit_log} WHERE action='contrepassation'" ), 'historique' );
	// Modification directe en base : détectée
	AC_DB::exec( 'UPDATE {entry_lines} SET debit_cents=debit_cents+1 WHERE entry_id=? AND debit_cents>0 LIMIT 1', array( $e['id'] ) );
	AC_DB::exec( 'UPDATE {entry_lines} SET credit_cents=credit_cents+1 WHERE entry_id=? AND credit_cents>0 LIMIT 1', array( $e['id'] ) );
	$i = AC_Ledger::check_integrity();
	ok( ! $i['ok'] && $i['tampered'], 'falsification détectée' );
	AC_DB::exec( 'UPDATE {entry_lines} SET debit_cents=debit_cents-1 WHERE entry_id=? AND debit_cents>0 LIMIT 1', array( $e['id'] ) );
	AC_DB::exec( 'UPDATE {entry_lines} SET credit_cents=credit_cents-1 WHERE entry_id=? AND credit_cents>0 LIMIT 1', array( $e['id'] ) );
} );

test( 'Import idempotent et doublons entre sources', function () {
	$it = array( 'external_id' => 'qonto:abc', 'date' => '2026-01-03', 'amount_cents' => -999, 'label' => 'Frais', 'counterparty' => 'Qonto', 'operation_type' => 'qonto_fee' );
	eq( AC_Services::import_transactions( array( $it ), 'qonto' )['imported'], 1, 'import' );
	eq( AC_Services::import_transactions( array( $it ), 'qonto' )['duplicates'], 1, 'même identifiant' );
	eq( AC_Services::import_transactions( array( array_merge( $it, array( 'external_id' => 'csv:1' ) ) ), 'csv' )['duplicates'], 1, 'même opération par CSV' );
	eq( json_decode( AC_DB::val( 'SELECT suggestion FROM {bank_transactions}' ), true )['type'], 'depense_nouvelle', 'frais bancaires proposés' );
} );

test( 'Import CSV Qonto', function () {
	if ( ! class_exists( 'AC_Qonto' ) ) {
		return;
	}
	$items = AC_Qonto::parse_csv( "Date de l'opération (UTC);Montant total (TTC);Nom de la contrepartie;Libellé;Statut\n15/01/2026 10:00;-120,00;Logiciel Pro;Abonnement;Exécuté\n16/01/2026;1 200,50;Client;Facture F1;Exécuté\n" );
	eq( array( $items[0]['date'], $items[0]['amount_cents'], $items[1]['date'], $items[1]['amount_cents'] ), array( '2026-01-15', -12000, '2026-01-16', 120050 ), 'lecture' );
} );


test( 'Catégorisation en lot des abonnements récurrents et règle automatique', function () {
	$ids = array();
	foreach ( array( '01-05', '02-05', '03-05' ) as $i => $d ) {
		AC_Services::import_transactions( array( array( 'external_id' => "ionos$i", 'date' => "2026-$d", 'amount_cents' => -1200, 'label' => 'IONOS SE', 'counterparty' => 'IONOS SE',
			'operation_type' => 'direct_debit', 'vat_cents' => 150, 'vat_rate' => '10' ) ), 'qonto' );
		$ids[] = AC_DB::val( 'SELECT id FROM {bank_transactions} WHERE external_id=?', array( "ionos$i" ) );
	}
	$g = AC_Services::transaction_groups();
	eq( array( $g[0]['name'], $g[0]['count'] ), array( 'IONOS SE', 3 ), 'regroupement' );
	$r = AC_Services::bulk_classify( $ids, array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'hebergement' ), 'vat_rate' => '20', 'vat_regime' => 'fr', 'compute_vat' => true, 'validate' => true ), true );
	eq( $r['done'], 3, 'trois opérations' );
	eq( AC_DB::ival( "SELECT COUNT(*) FROM {expenses} WHERE vat_cents=200 AND ht_cents=1000 AND status='valide'" ), 3, 'TVA 20 % recalculée, dépenses validées' );
	eq( bal( '626' ), 3000, 'charges' );
	// Le mois suivant : appliqué automatiquement à l'import
	AC_Services::import_transactions( array( array( 'external_id' => 'ionos9', 'date' => '2026-04-05', 'amount_cents' => -1200, 'label' => 'IONOS SE', 'counterparty' => 'IONOS SE', 'operation_type' => 'direct_debit' ) ), 'qonto' );
	eq( AC_DB::val( "SELECT status FROM {bank_transactions} WHERE external_id='ionos9'" ), 'rapproche', 'règle automatique' );
	eq( bal( '626' ), 4000, 'quatrième mois' );
	// Recatégoriser ne crée pas de doublon
	AC_Services::classify_transaction( (int) AC_DB::val( "SELECT id FROM {bank_transactions} WHERE external_id='ionos9'" ), array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'logiciels' ), 'vat_rate' => '20' ) );
	eq( AC_DB::ival( 'SELECT COUNT(*) FROM {expenses}' ), 4, 'pas de doublon' );
	eq( array( bal( '626' ), bal( '651' ) ), array( 3000, 1000 ), 'reclassement' );
} );

test( 'Remboursement d\'un abonnement par le fournisseur', function () {
	$t = tx( 'rb1', '2026-03-10', -2400, 'IONOS SE' );
	AC_Services::classify_transaction( $t['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'hebergement' ), 'vat_rate' => '20', 'document_id' => doc( 'io.pdf' ) ) );
	$c = tx( 'rb2', '2026-03-20', 2400, 'IONOS SE', 'transfer' );
	eq( json_decode( $c['suggestion'], true )['type'], 'remboursement_fournisseur', 'proposition de remboursement' );
	AC_Services::apply_suggestion( $c['id'] );
	eq( array( bal( '626' ), bal( '4456' ), bal( '401' ), bal( '471' ) ), array( 0, 0, 0, 0 ), 'charge et TVA annulées' );
	eq( AC_Vat::compute( '2026-03-01', '2026-03-31' )['lignes']['20']['taxe_cents'], 0, 'TVA déductible nette' );
} );

test( 'Encaissement par carte avec commission de la plateforme', function () {
	$inv = AC_Services::save_sales_invoice( array( 'client_name' => 'Client Carte', 'issue_date' => '2026-05-02', 'lines' => array( array( 'unit_price_cents' => 15000, 'vat_rate' => '20' ) ) ) );
	$t   = tx( 'sumup', '2026-05-04', 17640, 'SUMUP PAYMENTS', 'transfer' );
	$sug = json_decode( $t['suggestion'], true );
	eq( array( $sug['type'], $sug['invoice_id'], $sug['commission_cents'] ), array( 'vente', $inv['id'], 360 ), 'commission détectée' );
	AC_Services::classify_transaction( $t['id'], array_merge( $sug, array( 'provider' => 'SumUp' ) ) );
	$i = AC_DB::q1( 'SELECT * FROM {sales_invoices} WHERE id=?', array( $inv['id'] ) );
	eq( AC_Services::invoice_status( $i )['payment_status'], 'payee', 'facture soldée' );
	eq( array( bal( '627' ), bal( '411' ), bal( '512' ) ), array( 360, 0, 17640 ), 'commission en frais bancaires' );
	eq( AC_Vat::compute( '2026-05-01', '2026-05-31' )['tva_brute_cents'], 3000, 'TVA collectée sur 180 €' );
} );

test( 'Justificatif ajouté à l\'opération puis repris par la dépense', function () {
	$t = tx( 'jd1', '2026-06-01', -6000, 'Canva' );
	AC_Services::attach_to_transaction( $t['id'], doc( 'canva.pdf' ) );
	$r = AC_Services::classify_transaction( $t['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'logiciels' ), 'vat_rate' => '20' ) );
	ok( (bool) AC_DB::val( 'SELECT document_id FROM {expenses} WHERE id=?', array( $r['id'] ) ), 'justificatif repris' );
} );

test( 'Frais kilométriques au barème (Forza 350)', function () {
	update_option( AC_DB::opt( 's_vehicle' ), array( 'name' => 'Honda Forza 350', 'type' => 'moto', 'cv' => '3-5' ), false );
	eq( AC_Mileage::bareme( 'moto', '3-5', 35000, '2026-06-01' ), 144500, 'barème 3 500 km' );
	$a = AC_Mileage::add( array( 'date' => '2026-02-01', 'from_place' => 'Meudon', 'to_place' => 'Paris 8', 'km' => '1000', 'round_trip' => true, 'purpose' => 'Rendez vous client' ) );
	eq( $a['amount_cents'], 93600, '2 000 km à 0,468' );
	$b = AC_Mileage::add( array( 'date' => '2026-03-01', 'from_place' => 'Meudon', 'to_place' => 'Lyon', 'km' => '1500', 'purpose' => 'Salon' ) );
	eq( $b['amount_cents'], 144500 - 93600, 'deuxième trajet au cumul' );
	eq( bal( '455' ), -144500, 'dû au dirigeant' );
	eq( bal( '6251' ), 144500, 'charge' );
	AC_Mileage::delete( $a['id'] );
	eq( (int) AC_DB::val( 'SELECT amount_cents FROM {mileage} WHERE id=?', array( $b['id'] ) ), 70200, 'recalcul après suppression' );
	eq( bal( '455' ), -70200, 'compte courant recalculé' );
	ok( strlen( AC_Mileage::pdf( 2026 ) ) > 800, 'état PDF' );
} );

test( 'Reprise d\'un dossier Dougs (données fictives)', function () {
	update_option( AC_DB::opt( 's_vehicle' ), array( 'name' => 'Honda Forza 350', 'type' => 'moto', 'cv' => '3-5' ), false );
	tx( 'r1', '2026-03-02', -120, 'IONOS SARL' );
	tx( 'r2', '2026-04-02', -120, 'IONOS SARL' );
	tx( 'r3', '2026-04-02', -120, 'IONOS SARL' );
	tx( 'r4', '2026-04-03', 17633, 'Stichting Mollie Payments' );
	tx( 'r5', '2026-04-05', 15000, 'M ALEXANDRE COURY' );
	tx( 'r6', '2026-04-06', -14200, 'SERVICE DES IMPOTS' );
	tx( 'r7', '2026-04-07', -2500, 'RESTAURANT TEST' );
	$done = tx( 'r8', '2026-04-08', -999, 'Deja Traitee' );
	AC_Services::classify_transaction( $done['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'logiciels' ), 'vat_rate' => '20' ) );
	$dep = function ( $ref, $date, $amt, $label, $cat, $rate, $vat, $remember = false ) {
		return array( 'ref' => $ref, 'date' => $date, 'amount_cents' => $amt, 'label' => $label, 'memo' => '', 'action' => array( 'type' => 'depense_nouvelle', 'category' => $cat,
			'vat_regime' => $rate ? 'fr' : 'sans_tva', 'vat_rate' => $rate, 'vat_cents' => $vat, 'remember' => $remember ) );
	};
	$data = array( 'format' => 'aurea-compta-reprise', 'version' => 1, 'source' => 'Dougs', 'operations' => array(
		$dep( 'd1', '2026-03-02', -120, 'IONOS SARL', 'hebergement', '20', 20, true ),
		$dep( 'd2', '2026-04-02', -120, 'IONOS SARL', 'hebergement', '20', 20, true ),
		$dep( 'd3', '2026-04-02', -120, 'IONOS SARL', 'hebergement', '20', 20, true ),
		array( 'ref' => 'd4', 'date' => '2026-04-03', 'amount_cents' => 17633, 'label' => 'Stichting Mollie Payments', 'memo' => 'Paiement client',
			'action' => array( 'type' => 'vente', 'gross_cents' => 18000, 'vat_cents' => 3000, 'vat_rate' => '20', 'vat_regime' => 'fr', 'commission_cents' => 367,
				'provider' => 'Mollie', 'client' => 'Client Test', 'description' => 'Abonnement site' ) ),
		array( 'ref' => 'd5', 'date' => '2026-04-05', 'amount_cents' => 15000, 'label' => 'M ALEXANDRE COURY', 'action' => array( 'type' => 'associe' ) ),
		array( 'ref' => 'd6', 'date' => '2026-04-06', 'amount_cents' => -14200, 'label' => 'SERVICE DES IMPOTS', 'action' => array( 'type' => 'verifier', 'reason' => 'TVA ou CFE ?' ) ),
		$dep( 'd7', '2026-04-07', -2500, 'RESTAURANT TEST', 'repas', '10', 227 ),
		$dep( 'd8', '2026-04-08', -999, 'Deja Traitee', 'logiciels', '20', 167 ),
		$dep( 'd9', '2026-05-01', -4242, 'Absente', 'logiciels', '20', 707 ),
	), 'trips' => array( array( 'ref' => 'k1', 'date' => '2026-02-10', 'km' => 13.9, 'purpose' => 'Verre avec un apporteur' ) ) );
	$dry = AC_Reprise::run( $data, 0, true );
	eq( array( $dry['classees'], $dry['deja_traitees'], count( $dry['a_verifier'] ), count( $dry['introuvables'] ) ), array( 6, 1, 1, 1 ), 'contrôle à blanc' );
	eq( (int) AC_DB::val( 'SELECT COUNT(*) FROM {expenses}' ), 1, 'rien écrit à blanc' );
	$r = AC_Reprise::run( $data, 0, false, true, 0.0 ); // budget nul : une opération par passage
	$n = 1;
	while ( null !== $r['next_offset'] && $n < 50 ) {
		$r = AC_Reprise::run( $data, $r['next_offset'], false, true, 0.0 );
		$n++;
	}
	ok( $n > 3, 'traitement par lots' );
	eq( (int) AC_DB::val( "SELECT COUNT(*) FROM {bank_transactions} WHERE status='rapproche'" ), 7, 'opérations rapprochées' );
	eq( (int) AC_DB::val( "SELECT COUNT(*) FROM {bank_transactions} WHERE external_id IN ('r1','r2','r3') AND status='rapproche'" ), 3, 'trois Ionos distincts' );
	eq( bal( '626' ), 300, 'hébergement HT' );
	eq( bal( '706' ), -15000, 'vente HT' );
	eq( bal( '627' ), 367, 'commission en frais bancaires' );
	eq( bal( '6256' ), 2273, 'restaurant HT au taux de 10 %' );
	eq( bal( '455' ), -15000 - 651, 'apport et trajet au compte courant' );
	eq( (int) AC_DB::val( 'SELECT amount_cents FROM {mileage}' ), 651, 'trajet au barème' );
	$st = AC_DB::q1( "SELECT status, comment FROM {bank_transactions} WHERE external_id='r6'" );
	ok( 'rapproche' !== $st['status'] && false !== strpos( $st['comment'], 'TVA ou CFE' ), 'opération à vérifier annotée' );
	$dr = AC_DB::q( "SELECT e.source_type, e.source_id, e.label FROM {entries} e WHERE status<>'valide' AND source_type IN ('banque','vente','depense') AND label NOT LIKE '%IMPOTS%' AND label NOT LIKE 'Deja%'" ); eq( count( $dr ), 0, 'écritures validées ' . wp_json_encode( $dr ) );
	$rule = AC_Services::supplier_rule( 'IONOS SARL' );
	ok( $rule && (int) $rule['auto'] === 1 && '20' === $rule['vat_rate'], 'règle automatique Ionos' );
	$again = AC_Reprise::run( $data, 0, false );
	eq( array( $again['classees'], $again['trajets'] ), array( 0, 0 ), 'relance sans doublon' );
	// Fichier de reprise amélioré : la TVA d'une dépense déjà reprise et validée est corrigée.
	$data['operations'][6]['action'] = array_merge( $data['operations'][6]['action'], array( 'vat_rate' => '10', 'vat_cents' => 300 ) );
	$fix = AC_Reprise::run( $data, 0, false );
	eq( $fix['corrigees'], 1, 'TVA corrigée' );
	eq( bal( '6256' ), 2200, 'restaurant HT corrigé' );
	eq( AC_DB::ival( "SELECT COUNT(*) FROM {entries} WHERE status<>'valide' AND label LIKE '%RESTAURANT%'" ), 0, 'écritures corrigées validées' );
	eq( AC_Reprise::run( $data, 0, true )['corrigees'], 0, 'plus rien à corriger' );
	// Opération classée à la main autrement que dans l'ancien outil : signalée, puis réalignée sur demande.
	$r6 = AC_DB::q1( "SELECT * FROM {bank_transactions} WHERE external_id='r6'" );
	AC_Services::classify_transaction( (int) $r6['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'impots' ), 'vat_regime' => 'sans_tva', 'validate' => true ) );
	eq( bal( '6351' ), 14200, 'paiement au SIE compté en charge' );
	$data['operations'][5]['action'] = array( 'type' => 'tva' );
	$chk = AC_Reprise::run( $data, 0, true );
	eq( count( $chk['differences'] ), 1, 'différence signalée' );
	eq( $chk['differences'][0]['dougs'], 'Paiement de TVA', 'classement attendu' );
	$al = AC_Reprise::run( $data, 0, false, true, 20, array( 'd6' ) );
	eq( $al['alignees'], 1, 'réalignée' );
	eq( bal( '6351' ), 0, 'plus de charge' );
	eq( bal( '4455' ), 14200, 'versement de TVA' );
	eq( count( AC_Reprise::run( $data, 0, true )['differences'] ), 0, 'plus de différence' );
	$t = tx( 'r9', '2026-06-02', -120, 'IONOS SARL' );
	eq( AC_DB::val( 'SELECT status FROM {bank_transactions} WHERE id=?', array( $t['id'] ) ), 'rapproche', 'prochain Ionos classé automatiquement' );
} );

test( 'Justificatifs : pièce ajoutée après coup, alias, perte, relevé, validation groupée', function () {
	// Pièce ajoutée dans Qonto après la première synchronisation : l'opération connue est mise à jour.
	$t = tx( 'j1', '2026-03-03', -2400, 'Fournisseur Web' );
	AC_Services::classify_transaction( $t['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'logiciels' ), 'vat_rate' => '20', 'compute_vat' => true ) );
	AC_Services::import_transactions( array( array( 'external_id' => 'j1', 'date' => '2026-03-03', 'amount_cents' => -2400, 'label' => 'Fournisseur Web',
		'counterparty' => 'Fournisseur Web', 'attachment_ids' => array( 'att-late' ) ) ), 'qonto' );
	$pend = array_map( function ( $x ) { return $x[1]; }, AC_Qonto::pending_attachments() );
	ok( in_array( 'att-late', $pend, true ), 'pièce tardive détectée' );
	// Justificatif téléchargé après la catégorisation : rattaché à la dépense.
	$doc = AC_Services::store_document( 'late.pdf', '%PDF-1.4 late' );
	AC_DB::exec( "UPDATE {documents} SET bank_transaction_id=?, external_id='qonto-att:att-late' WHERE id=?", array( $t['id'], $doc ) );
	eq( AC_Services::relink_documents(), 1, 'rattachement' );
	$x = AC_DB::q1( "SELECT x.* FROM {expenses} x JOIN {allocations} a ON a.target_id=x.id AND a.target_type='depense' WHERE a.bank_transaction_id=?", array( $t['id'] ) );
	eq( (int) $x['document_id'], $doc, 'dépense justifiée' );
	// Même fichier sur une autre opération : l'alias renvoie à la pièce réelle.
	$t2 = tx( 'j2', '2026-03-04', -2400, 'Fournisseur Web' );
	AC_DB::insert( 'documents', array( 'path' => "alias:$doc", 'sha256' => 'x1', 'kind' => 'alias', 'source' => 'qonto', 'external_id' => 'qonto-att:att-2',
		'bank_transaction_id' => $t2['id'], 'uploaded_at' => AC_DB::now() ) );
	eq( AC_Services::tx_document_id( (int) $t2['id'] ), $doc, 'alias résolu' );
	// Commission de paiement sans TVA : le relevé suffit, pas de justificatif manquant.
	$inv = AC_Services::save_sales_invoice( array( 'client_name' => 'Client Carte', 'issue_date' => '2026-03-05', 'lines' => array( array( 'description' => 'Site', 'unit_price_cents' => 15000, 'vat_rate' => '20' ) ) ) );
	$p   = tx( 'j3', '2026-03-06', 17640, 'SumUp' );
	AC_Services::classify_transaction( $p['id'], array( 'type' => 'vente', 'invoice_id' => $inv['id'], 'commission_cents' => 360, 'provider' => 'SumUp' ) );
	// Justificatif perdu : la TVA n'est plus récupérée, la dépense ne compte plus comme manquante.
	$l = tx( 'j4', '2026-03-07', -1200, 'Papeterie' );
	AC_Services::classify_transaction( $l['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'fournitures' ), 'vat_rate' => '20', 'compute_vat' => true ) );
	$lx      = AC_DB::q1( "SELECT x.id FROM {expenses} x JOIN {allocations} a ON a.target_id=x.id AND a.target_type='depense' WHERE a.bank_transaction_id=?", array( $l['id'] ) );
	$missing = function () {
		return AC_DB::ival( 'SELECT COUNT(*) FROM {expenses} x LEFT JOIN {categories} c ON c.id=x.category_id WHERE ' . AC_Services::MISSING_DOC_SQL );
	};
	eq( $missing(), 1, 'seule la papeterie manque (commission justifiée par le relevé)' );
	$ded = bal( '44566' );
	AC_Services::mark_document_lost( (int) $lx['id'], 'Ticket égaré' );
	eq( $missing(), 0, 'plus de justificatif manquant' );
	eq( bal( '44566' ), $ded - 200, 'TVA non récupérée sans facture' );
	$found = AC_Services::store_document( 'retrouve.pdf', '%PDF-1.4 retrouve' );
	AC_Services::save_expense( array( 'document_id' => $found ), (int) $lx['id'] );
	eq( bal( '44566' ), $ded, 'TVA de nouveau récupérable une fois la facture retrouvée' );
	eq( AC_DB::val( 'SELECT doc_status FROM {expenses} WHERE id=?', array( $lx['id'] ) ), null, 'statut effacé' );
	// Validation groupée.
	$n = AC_DB::ival( "SELECT COUNT(*) FROM {expenses} WHERE status='a_valider'" );
	ok( $n >= 2, 'dépenses à valider' );
	$res = AC_Api::r_validate_expenses( new WP_REST_Request( 'POST', '/aurea/v1/expenses/validate' ) );
	eq( $res['validated'], $n, 'toutes validées' );
	eq( AC_DB::ival( "SELECT COUNT(*) FROM {expenses} WHERE status='a_valider'" ), 0, 'plus rien à valider' );
	// TVA de l'exercice.
	$req = new WP_REST_Request( 'GET', '/aurea/v1/vat/exercise' );
	$req->set_param( 'date', '2026-03-15' );
	$ex = AC_Api::r_vat_exercise( $req );
	eq( $ex['deductible_cents'], array_sum( array_column( $ex['mois'], 'deductible_cents' ) ), 'cumul = somme des mois' );
	ok( $ex['deductible_cents'] === 600 && $ex['collectee_cents'] === 3000, 'cumuls ' . wp_json_encode( array( $ex['deductible_cents'], $ex['collectee_cents'], $ex['en_attente_cents'] ) ) );
} );

test( 'Règle automatique : prochain abonnement validé d\'office', function () {
	$a = tx( 'v1', '2026-02-01', -1200, 'IONOS SARL' );
	AC_Services::bulk_classify( array( $a['id'] ), array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'hebergement' ), 'vat_regime' => 'fr', 'vat_rate' => '20', 'compute_vat' => true ), true );
	$b = tx( 'v2', '2026-03-01', -1200, 'IONOS SARL' );
	$x = AC_DB::q1( "SELECT x.status FROM {expenses} x JOIN {allocations} a ON a.target_id=x.id AND a.target_type='depense' WHERE a.bank_transaction_id=?", array( $b['id'] ) );
	eq( $x['status'], 'valide', 'dépense validée automatiquement' );
} );

test( 'Remboursement reçu : en déduction des charges, jamais en plus', function () {
	$a = tx( 'm1', '2026-09-08', -20500, 'Stichting Mollie Payments' );
	$b = tx( 'm2', '2026-10-28', 18000, 'Stichting Mollie Payments' );
	AC_Services::classify_transaction( $a['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'banque' ), 'vat_regime' => 'sans_tva', 'validate' => true ) );
	AC_Services::classify_transaction( $b['id'], array( 'type' => 'remboursement_fournisseur', 'category_id' => cat( 'banque' ), 'vat_regime' => 'sans_tva', 'validate' => true ) );
	$inc = AC_Reports::income_statement( '2026-01-01', '2026-12-31' );
	eq( $inc['total_charges'], 2500, 'charges nettes : 205 − 180' );
	eq( $inc['resultat_net'], -2500, 'résultat' );
	eq( bal( '627' ), 2500, 'frais bancaires nets' );
	eq( AC_DB::ival( 'SELECT SUM(ttc_cents) FROM {expenses}' ), 2500, 'total de la liste des dépenses' );
} );

test( 'Reclasser une opération dont la dépense est validée (paiement au SIE en TVA)', function () {
	$t = tx( 'sie', '2026-03-30', -14200, 'SERVICE DES IMPOTS DES ENTREPRISES' );
	AC_Services::classify_transaction( $t['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'impots' ), 'vat_regime' => 'sans_tva', 'validate' => true ) );
	eq( bal( '6351' ), 14200, 'compté en charge' );
	$tp = AC_Api::r_vat_tax_payments( new WP_REST_Request( 'GET', '/x' ) );
	eq( array( count( $tp ), $tp[0]['is_vat'] ), array( 1, false ), 'paiement au SIE repéré comme non classé en TVA' );
	AC_Services::classify_transaction( $t['id'], array( 'type' => 'tva' ) );
	eq( AC_Api::r_vat_tax_payments( new WP_REST_Request( 'GET', '/x' ) )[0]['is_vat'], true, 'classé en TVA' );
	eq( bal( '6351' ), 0, 'charge annulée par contre passation' );
	eq( bal( '4455' ), 14200, 'versement de TVA' );
	ok( AC_DB::ival( "SELECT COUNT(*) FROM {entries} WHERE reversed_by IS NOT NULL" ) >= 1, 'écritures validées contre passées, pas effacées' );
	$g = tx( 'giani', '2026-01-22', -3000, 'Giani' );
	AC_Services::classify_transaction( $g['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'logiciels' ), 'vat_regime' => 'sans_tva', 'validate' => true ) );
	AC_Services::classify_transaction( $g['id'], array( 'type' => 'compte', 'account' => '445660' ) );
	eq( bal( '6510' ), 0, 'plus de charge' );
	eq( bal( '44566' ), 3000, 'TVA déductible' );
} );

test( 'Échéances, rappels par e-mail et déclaration européenne de services', function () {
	// Jours ouvrés (week ends et jours fériés français)
	eq( AC_Calendar::business_day_after( '2027-05-01', 2 ), '2027-05-04', 'liasse : 2e jour ouvré après le 1er mai 2027' );
	eq( AC_Calendar::nth_business_day( '2026-12', 10 ), '2026-12-14', '10e jour ouvré de décembre 2026' );
	ok( ! AC_Calendar::is_business_day( '2026-05-14' ), 'Ascension 2026 fériée' );
	ok( ! AC_Calendar::is_business_day( '2026-05-25' ), 'lundi de Pentecôte 2026 férié' );
	// DES : client professionnel bulgare facturé sans TVA
	$inv = AC_Services::save_sales_invoice( array( 'client_name' => 'Creation Company', 'issue_date' => '2026-06-23', 'vat_regime' => 'exonere',
		'lines' => array( array( 'description' => 'Abonnement site', 'unit_price_cents' => 15049, 'vat_rate' => '0' ) ) ) );
	eq( count( AC_Calendar::des_month( '2026-06' )['lines'] ), 0, 'pays inconnu : pas encore en DES' );
	$cid = (int) AC_DB::val( 'SELECT client_id FROM {sales_invoices} WHERE id=?', array( $inv['id'] ) );
	$req = new WP_REST_Request( 'PUT', '/x' );
	$req->set_header( 'Content-Type', 'application/json' );
	$req->set_body( wp_json_encode( array( 'country' => 'BG' ) ) );
	AC_Api::r_update_party( $req, $cid );
	$m = AC_Calendar::des_month( '2026-06' );
	eq( array( count( $m['lines'] ), $m['lines'][0]['montant_euros'], $m['due'] ), array( 1, 150, '2026-07-11' ), 'ligne DES arrondie à l\'euro, échéance au 10e jour ouvrable' );
	ok( false !== strpos( implode( ' ', $m['issues'] ), 'numéro de TVA' ), 'numéro de TVA manquant signalé' );
	AC_DB::exec( "UPDATE {parties} SET vat_number='BG123456789' WHERE id=?", array( $cid ) );
	ok( false !== strpos( AC_Calendar::des_csv( '2026-06' ), 'BG123456789;BG;Creation Company;150' ), 'export CSV' );
	eq( AC_Calendar::des_months(), array( '2026-06' ), 'mois à déclarer' );
	// Échéances
	update_option( AC_DB::opt( 's_company' ), array_merge( AC_DB::get_setting( 'company' ), array( 'creation_date' => '2025-10-15' ) ), false );
	$items = AC_Calendar::items( '2026-06-01', '2027-08-31' );
	$keys  = array_column( $items, 'due', 'key' );
	eq( $keys['tva:2026-10'] ?? null, '2026-11-15', 'TVA d\'octobre' );
	eq( $keys['des:2026-06'] ?? null, '2026-07-11', 'DES de juin ' . implode( ',', array_keys( $keys ) ) );
	eq( $keys['cfe:2026'] ?? null, '2026-12-15', 'CFE 2026' );
	$fy = AC_DB::val( 'SELECT id FROM {fiscal_years}' );
	eq( array( $keys[ "liasse:$fy" ] ?? null, $keys[ "is-solde:$fy" ] ?? null, $keys[ "approbation:$fy" ] ?? null, $keys[ "greffe:$fy" ] ?? null ),
		array( '2027-05-04', '2027-05-15', '2027-06-30', '2027-08-31' ), 'liasse, solde d\'IS, approbation, greffe' );
	AC_Calendar::set_done( 'des:2026-06', true );
	$done = array_column( AC_Calendar::items( '2026-06-01', '2026-08-31' ), 'done', 'key' );
	ok( $done['des:2026-06'], 'échéance marquée comme faite' );
	// Rappels : un seul e-mail par étape, puis plus rien
	$mails = array();
	$cap   = function ( $r, $atts ) use ( &$mails ) { $mails[] = $atts; return true; };
	add_filter( 'pre_wp_mail', $cap, 10, 2 );
	$r1 = AC_Calendar::send_reminders();
	$r2 = AC_Calendar::send_reminders();
	remove_filter( 'pre_wp_mail', $cap, 10 );
	ok( $r1['sent'] >= 1 && 1 === count( $mails ), 'rappel envoyé' );
	ok( false !== strpos( $mails[0]['message'], 'TVA' ), 'contenu du rappel' );
	eq( $r2['sent'], 0, 'pas de doublon' );
} );

test( 'Ticket à plusieurs taux et doublons écartés', function () {
	// Restaurant : 50 € HT à 10 % + 10 € HT de vin à 20 % = 7 € de TVA (11,67 %)
	$t = tx( 'resto', '2026-04-10', -6700, 'LE CLAUZEL' );
	AC_Services::classify_transaction( $t['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'repas' ), 'vat_regime' => 'fr', 'vat_rate' => 'multi', 'vat_cents' => 700, 'validate' => true ) );
	$x = AC_DB::q1( "SELECT x.* FROM {expenses} x JOIN {allocations} a ON a.target_id=x.id AND a.target_type='depense' WHERE a.bank_transaction_id=?", array( $t['id'] ) );
	eq( array( $x['vat_rate'], (int) $x['ht_cents'], (int) $x['vat_cents'] ), array( 'multi', 6000, 700 ), 'montants du ticket' );
	eq( bal( '44566' ), 700, 'TVA récupérée' );
	$issues = array_filter( AC_Checks::period_checks( '2026-04-01', '2026-04-30' ), function ( $i ) { return false !== strpos( $i['message'], 'TVA incohérente' ); } );
	eq( count( $issues ), 0, 'pas de blocage pour un ticket à plusieurs taux' );
	raises( function () use ( $x ) { AC_Services::save_expense( array( 'vat_rate' => 'multi', 'ht_cents' => null, 'vat_cents' => null, 'ttc_cents' => 6700 ), null ); }, 'montant de TVA exigé' );
	// Ticket saisi avec un seul taux par erreur : reconnu à la migration
	$u = tx( 'resto2', '2026-04-12', -6700, 'SUSHI TEST' );
	AC_Services::classify_transaction( $u['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'repas' ), 'vat_regime' => 'fr', 'vat_rate' => '10', 'vat_cents' => 700, 'validate' => true ) );
	$issues = array_filter( AC_Checks::period_checks( '2026-04-01', '2026-04-30' ), function ( $i ) { return false !== strpos( $i['message'], 'TVA incohérente' ); } );
	eq( count( $issues ), 1, 'incohérence signalée avec un taux unique' );
	AC_DB::migrate();
	$issues = array_filter( AC_Checks::period_checks( '2026-04-01', '2026-04-30' ), function ( $i ) { return false !== strpos( $i['message'], 'TVA incohérente' ); } );
	eq( count( $issues ), 0, 'ticket reconnu à plusieurs taux' );
	// Doublons : abonnements identiques de plusieurs clients chez le même hébergeur
	foreach ( array( 'i1', 'i2', 'i3' ) as $k ) {
		$a = tx( $k, '2026-04-20', -120, 'IONOS SARL' );
		AC_Services::classify_transaction( $a['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'hebergement' ), 'vat_rate' => '20', 'compute_vat' => true ) );
	}
	$dups = function () { return array_values( array_filter( AC_Checks::period_checks( '2026-04-01', '2026-04-30' ), function ( $i ) { return 'doublon' === $i['type'] && false !== strpos( $i['message'], 'IONOS' ); } ) ); };
	$d = $dups();
	eq( count( $d ), 3, 'trois paires signalées' );
	ok( 2 === count( $d[0]['actions'] ), 'actions proposées' );
	$req = new WP_REST_Request( 'POST', '/x' );
	$req->set_header( 'Content-Type', 'application/json' );
	$req->set_body( wp_json_encode( $d[0]['actions'][0]['body'] ) );
	AC_Api::r_not_duplicate( $req );
	eq( count( $dups() ), 2, 'une paire écartée' );
	$req->set_body( wp_json_encode( $d[0]['actions'][1]['body'] ) );
	AC_Api::r_not_duplicate( $req );
	eq( count( $dups() ), 0, 'fournisseur exclu du contrôle' );
} );

function build_year() {
	$t = tx( 'y0', '2026-01-02', 100000, 'Dépôt de capital', 'transfer' );
	AC_Services::classify_transaction( $t['id'], array( 'type' => 'capital' ) );
	$a = tx( 'y1', '2026-01-05', 500000, 'Alexandre Coury', 'income' );
	AC_Services::apply_suggestion( $a['id'] );
	AC_Services::save_sales_invoice( array( 'client_name' => 'Client Alpha', 'issue_date' => '2026-01-10', 'due_date' => '2026-02-10',
		'lines' => array( array( 'description' => 'Site', 'unit_price_cents' => 300000, 'vat_rate' => '20' ) ), 'document_id' => doc( 'F1.pdf' ) ) );
	$p = tx( 'y2', '2026-01-25', 360000, 'Client Alpha', 'transfer' );
	AC_Services::apply_suggestion( $p['id'] );
	$s = tx( 'y3', '2026-01-15', -12000, 'Logiciel Pro' );
	AC_Services::classify_transaction( $s['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'logiciels' ), 'vat_rate' => '20', 'vat_cents' => 2000, 'document_id' => doc( 'logi.pdf' ) ) );
	AC_Services::save_expense( array( 'date' => '2026-01-20', 'supplier_name' => 'Figma', 'label' => 'Abonnement', 'ttc_cents' => 3000, 'vat_rate' => '20',
		'category_id' => cat( 'logiciels' ), 'payment_method' => 'perso', 'document_id' => doc( 'figma.pdf' ) ) );
	$f = tx( 'y4', '2026-01-31', -900, 'Qonto', 'qonto_fee' );
	AC_Services::apply_suggestion( $f['id'] );
	$fee = AC_DB::q1( 'SELECT id FROM {expenses} WHERE ttc_cents=900' );
	AC_Services::save_expense( array( 'document_id' => doc( 'qonto.pdf' ) ), $fee['id'] );
}

test( 'Guide de liasse : cases 2033-A et 2033-B cohérentes', function () {
	build_year();
	$fy = AC_Closing::fiscal_year();
	$g  = AC_Liasse::guide( $fy );
	foreach ( $g['controles'] as $c ) {
		if ( 'SIREN renseigné' !== $c['label'] ) {
			ok( $c['ok'], 'contrôle : ' . $c['label'] . ' ' . $c['detail'] );
		}
	}
	$v = array();
	foreach ( $g['forms'] as $f ) {
		foreach ( $f['lines'] as $l ) {
			if ( $l['code'] ) {
				$v[ $f['id'] . ':' . $l['code'] ] = $l['value'];
			}
		}
	}
	eq( $v['2033B:218'], 3000, 'chiffre d\'affaires (services)' );
	eq( $v['2033B:310'], $v['2033A:136'], 'résultat identique' );
	eq( $v['2033A:180'], $v['2033A:110'] - $v['2033A:112'], 'bilan équilibré' );
	ok( isset( $v['2033A:084'] ) && $v['2033A:084'] > 0, 'disponibilités' );
	ok( strlen( AC_Exports::statements( $fy )['guide-liasse.pdf'] ) > 1000, 'guide PDF' );
} );

test( 'Déclaration déposée par l\'ancien cabinet : crédit reporté sur la suivante', function () {
	// Octobre déposé par Dougs : 36 € déductible, 239 € de report, 275 € de crédit à reporter
	AC_Vat::record_external( '2026-10-01', '2026-10-31', array( '20' => '36', '22' => '239', '23' => '275', '25' => '275', '27' => '275', '32' => '0' ) );
	// Novembre : 30,80 € de TVA déductible, aucune vente
	$t = tx( 'nov', '2026-11-12', -18480, 'Fournisseur Novembre' );
	AC_Services::classify_transaction( $t['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'logiciels' ), 'vat_rate' => '20', 'compute_vat' => true ) );
	$n = AC_Vat::compute( '2026-11-01', '2026-11-30' );
	eq( $n['lignes']['22']['taxe_cents'], 27500, 'ligne 22 reprise de la déclaration externe' );
	eq( $n['lignes']['20']['taxe_cents'], 3080, 'ligne 20' );
	eq( array( $n['lignes']['23']['taxe_cents'], $n['lignes']['25']['taxe_cents'], $n['lignes']['27']['taxe_cents'], $n['lignes']['TD']['taxe_cents'], $n['lignes']['32']['taxe_cents'] ),
		array( 30580, 30580, 30580, 0, 0 ), 'lignes 23, 25, 27, TD et 32' );
	$p = array_values( array_filter( AC_Vat::periods( 2026 ), function ( $x ) { return '2026-10-01' === $x['start']; } ) )[0];
	ok( 'deposee' === $p['status'] && $p['external'], 'octobre affiché comme déposé ailleurs' );
	$done = array_column( AC_Calendar::items( '2026-11-01', '2026-11-30' ), 'done', 'key' );
	ok( $done['tva:2026-10'], 'échéance d\'octobre cochée' );
	raises( function () { AC_Vat::delete_external( 999999 ); }, 'suppression refusée hors déclaration externe' );
} );

test( 'Déclaration de TVA mensuelle et report de crédit', function () {
	build_year();
	$jan = AC_Vat::prepare( '2026-01-01', '2026-01-31' );
	$L   = $jan['data']['lignes'];
	eq( array( $L['08']['base_cents'], $L['08']['taxe_cents'] ), array( 300000, 60000 ), 'ligne 08' );
	eq( $L['20']['taxe_cents'], 2000 + 500 + 150, 'ligne 20' );
	eq( $jan['data']['a_payer_cents'], 60000 - 2650, 'à payer' );
	eq( $L['08']['detail'][0]['piece'], 'F2026-0001', 'pièce retrouvée' );
	AC_Vat::validate( $jan['return']['id'], true );
	eq( array( bal( '44571', '2026-01-31' ), bal( '44551', '2026-01-31' ) ), array( 0, -( 60000 - 2650 ) ), 'TVA soldée' );
	$t = tx( 'v1', '2026-02-15', -( 60000 - 2650 ), 'DGFIP TVA', 'direct_debit' );
	AC_Services::classify_transaction( $t['id'], array( 'type' => 'tva' ) );
	eq( bal( '44551' ), 0, 'TVA payée' );
	AC_Services::save_expense( array( 'date' => '2026-02-10', 'supplier_name' => 'Bureau', 'label' => 'Fournitures', 'ttc_cents' => 2400, 'vat_rate' => '20',
		'category_id' => cat( 'fournitures' ), 'payment_method' => 'perso', 'document_id' => doc( 'b.pdf' ) ) );
	$feb = AC_Vat::prepare( '2026-02-01', '2026-02-28' );
	eq( $feb['data']['credit_cents'], 400, 'crédit de février' );
	AC_Vat::validate( $feb['return']['id'], true );
	$mar = AC_Vat::compute( '2026-03-01', '2026-03-31' );
	eq( array( $mar['lignes']['22']['taxe_cents'], $mar['credit_cents'] ), array( 400, 400 ), 'report du crédit' );
	if ( class_exists( 'AC_Exports' ) ) {
		$names = AC_Exports::zip_names( AC_Exports::vat_dossier( '2026-01-01', '2026-01-31' ) );
		ok( in_array( 'tva/recapitulatif-tva.pdf', $names, true ) && in_array( 'tva/tva-detail.xlsx', $names, true ), 'dossier TVA' );
		ok( (bool) preg_grep( '#^justificatifs/#', $names ), 'justificatifs dans le dossier' );
	}
} );

test( 'Rapprochement bancaire', function () {
	build_year();
	$solde = AC_DB::ival( 'SELECT SUM(amount_cents) FROM {bank_transactions}' );
	eq( bal( '512' ), $solde, 'solde comptable = banque' );
	update_option( AC_DB::opt( 's_bank_statement' ), array( 'date' => '2026-01-31', 'balance_cents' => $solde ), false );
	eq( AC_Checks::bank_reconciliation( '2026-01-31' )['ecart_cents'], 0, 'aucun écart' );
	update_option( AC_DB::opt( 's_bank_statement' ), array( 'date' => '2026-01-31', 'balance_cents' => $solde + 100 ), false );
	ok( in_array( 'ecart_rapprochement', array_column( AC_Checks::verify_month( '2026-01' )['issues'], 'type' ), true ), 'écart signalé' );
} );

test( 'Vérification et clôture du mois', function () {
	build_year();
	$t   = tx( 'z1', '2026-01-28', -4200, 'Inconnu' );
	$res = AC_Checks::verify_month( '2026-01' );
	ok( ! $res['ok'] && in_array( 'operation_non_rapprochee', array_column( $res['issues'], 'type' ), true ), 'opération non rapprochée' );
	raises( function () { AC_Checks::close_month( '2026-01' ); }, 'clôture refusée' );
	AC_Services::classify_transaction( $t['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'fournitures' ), 'vat_regime' => 'sans_tva', 'document_id' => doc( 'z.pdf' ) ) );
	$res = AC_Checks::verify_month( '2026-01' );
	ok( $res['ok'], 'mois sans anomalie bloquante ' . wp_json_encode( array_filter( $res['issues'], function ( $i ) { return 'bloquant' === $i['niveau']; } ), JSON_UNESCAPED_UNICODE ) );
	AC_Checks::close_month( '2026-01' );
	eq( AC_DB::ival( "SELECT COUNT(*) FROM {entries} WHERE status='brouillon' AND date<='2026-01-31'" ), 0, 'écritures validées' );
	if ( class_exists( 'AC_Exports' ) ) {
		ok( in_array( 'ecritures/livre-journal.xlsx', AC_Exports::zip_names( AC_Exports::month_dossier( '2026-01' ) ), true ), 'dossier mensuel' );
	}
} );

test( 'Clôture annuelle complète', function () {
	build_year();
	$t = tx( 'i1', '2026-04-01', -180000, 'Apple Store' );
	AC_Services::classify_transaction( $t['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'immobilisation' ), 'vat_rate' => '20', 'nature' => 'biens',
		'label' => 'MacBook Pro', 'document_id' => doc( 'mac.pdf' ) ) );
	$r = tx( 'r1', '2026-06-05', -100000, 'Alexandre Coury', 'transfer' );
	AC_Services::apply_suggestion( $r['id'] );
	foreach ( AC_DB::q( 'SELECT id FROM {expenses}' ) as $e ) {
		AC_Services::save_expense( array( 'status' => 'valide' ), $e['id'] );
	}
	$prep = AC_Closing::prepare();
	ok( $prep['bilan']['equilibre'], 'bilan équilibré' );
	$inc = $prep['compte_de_resultat'];
	$dot = (int) round( 150000 * 275 / 1096 );
	eq( $inc['chiffre_affaires'], 300000, 'chiffre d\'affaires' );
	eq( $inc['resultat_avant_impot'], 300000 - 10000 - 2500 - 750 - $dot, 'résultat' );
	$rf = intdiv( $inc['resultat_avant_impot'], 100 ) * 100;
	eq( $prep['impot']['is_estime_cents'], (int) round( $rf * 15 / 100 ), 'IS au taux réduit' );
	eq( $inc['impot'], $prep['impot']['is_estime_cents'], 'IS comptabilisé' );
	eq( $prep['bloquant'], 0, 'aucune anomalie bloquante ' . wp_json_encode( array_column( array_filter( $prep['anomalies'], function ( $i ) { return 'bloquant' === $i['niveau']; } ), 'message' ), JSON_UNESCAPED_UNICODE ) );
	ok( $prep['obligations']['micro_entreprise'], 'micro entreprise' );
	$fy = $prep['exercice'];
	if ( class_exists( 'AC_Exports' ) ) {
		list( $name, $fec ) = AC_Exports::fec( $fy );
		eq( $name, '123456789FEC20261231.txt', 'nom du FEC' );
		$rows = array_map( function ( $l ) { return explode( "\t", $l ); }, array_values( array_filter( explode( "\r\n", $fec ) ) ) );
		eq( $rows[0][0], 'JournalCode', 'en tête FEC' );
		ok( ! array_filter( $rows, function ( $r ) { return 18 !== count( $r ); } ), '18 colonnes' );
		$d = 0;
		$c = 0;
		foreach ( array_slice( $rows, 1 ) as $r ) {
			$d += (int) str_replace( ',', '', $r[11] );
			$c += (int) str_replace( ',', '', $r[12] );
		}
		eq( $d, $c, 'FEC équilibré' );
		$names = AC_Exports::zip_names( AC_Exports::annual_dossier( $fy ) );
		foreach ( array( 'etats-financiers/bilan.pdf', 'etats-financiers/compte-de-resultat.pdf', 'livres/balance-generale.xlsx', 'livres/grand-livre.xlsx',
			'etats-financiers/immobilisations-amortissements.pdf', 'etats-financiers/creances-dettes.pdf', "fec/$name", 'etats-financiers/projet-decision-associe-unique.pdf' ) as $f ) {
			ok( in_array( $f, $names, true ), "$f dans le dossier annuel" );
		}
	}
	$res = AC_Closing::close( $fy['id'] );
	eq( $res['resultat_cents'], $inc['resultat_net'], 'résultat de clôture' );
	$nxt = $res['exercice_suivant'];
	eq( bal( '512', $nxt['start_date'], $nxt['start_date'] ), bal( '512', $fy['end_date'] ), 'à nouveau banque' );
	raises( function () {
		AC_Services::save_expense( array( 'date' => '2026-06-01', 'supplier_name' => 'Z', 'label' => 'Z', 'ttc_cents' => 100, 'category_id' => cat( 'autres' ), 'payment_method' => 'a_payer' ) );
	}, 'exercice clôturé verrouillé' );
	AC_Closing::allocate_result( $fy['id'], 5000 );
	eq( bal( '1061' ), -5000, 'réserve légale' );
} );

test( 'Assistant sans IA', function () {
	if ( ! class_exists( 'AC_Ai' ) ) {
		return;
	}
	build_year();
	$r = AC_Ai::ask( 'Combien la société me doit-elle ?' );
	ok( 'local' === $r['mode'] && false !== strpos( str_replace( "\u{202f}", ' ', $r['answer'] ), '5 030,00' ), 'réponse : ' . $r['answer'] );
} );

test( 'Facture électronique Factur-X lue sans IA', function () {
	if ( ! class_exists( 'AC_Ai' ) ) {
		return;
	}
	$xml = '<?xml version="1.0"?><rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100" xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100" xmlns:udt="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100">'
		. '<rsm:ExchangedDocument><ram:ID>FA-42</ram:ID><ram:TypeCode>380</ram:TypeCode><ram:IssueDateTime><udt:DateTimeString format="102">20260115</udt:DateTimeString></ram:IssueDateTime></rsm:ExchangedDocument>'
		. '<rsm:SupplyChainTradeTransaction><ram:ApplicableHeaderTradeAgreement><ram:SellerTradeParty><ram:Name>Hébergeur SAS</ram:Name><ram:PostalTradeAddress><ram:CountryID>FR</ram:CountryID></ram:PostalTradeAddress></ram:SellerTradeParty>'
		. '<ram:BuyerTradeParty><ram:Name>Aurea Media</ram:Name></ram:BuyerTradeParty></ram:ApplicableHeaderTradeAgreement><ram:ApplicableHeaderTradeSettlement><ram:InvoiceCurrencyCode>EUR</ram:InvoiceCurrencyCode>'
		. '<ram:ApplicableTradeTax><ram:CalculatedAmount>2.00</ram:CalculatedAmount><ram:BasisAmount>10.00</ram:BasisAmount><ram:RateApplicablePercent>20</ram:RateApplicablePercent></ram:ApplicableTradeTax>'
		. '<ram:SpecifiedTradeSettlementHeaderMonetarySummation><ram:TaxBasisTotalAmount>10.00</ram:TaxBasisTotalAmount><ram:TaxTotalAmount currencyID="EUR">2.00</ram:TaxTotalAmount><ram:GrandTotalAmount>12.00</ram:GrandTotalAmount></ram:SpecifiedTradeSettlementHeaderMonetarySummation>'
		. '</ram:ApplicableHeaderTradeSettlement></rsm:SupplyChainTradeTransaction></rsm:CrossIndustryInvoice>';
	$d = AC_Ai::parse_cii( $xml );
	eq( array( $d['supplier_name'], $d['invoice_number'], $d['date'], $d['total_ttc'], $d['vat_regime'] ), array( 'Hébergeur SAS', 'FA-42', '2026-01-15', '12.00', 'fr' ), 'lecture Factur-X' );
} );

test( 'Sauvegarde complète et restauration', function () {
	if ( ! class_exists( 'AC_Backup' ) ) {
		return;
	}
	build_year();
	$n       = AC_DB::ival( 'SELECT COUNT(*) FROM {entries}' );
	$archive = AC_Backup::full_export();
	AC_DB::exec( 'DELETE FROM {entry_lines}' );
	AC_DB::exec( 'DELETE FROM {entries}' );
	$r = AC_Backup::restore( $archive );
	ok( $r['ok'] && $r['documents'] >= 4, 'restauration' );
	eq( AC_DB::ival( 'SELECT COUNT(*) FROM {entries}' ), $n, 'écritures restaurées' );
	ok( false === strpos( $archive, 'secret' ), 'aucune clé dans l\'archive' );
} );

if ( getenv( 'AC_MOCK' ) ) {
	if ( ! function_exists( 'aurea_compta_ia_autoload' ) && file_exists( dirname( __DIR__, 2 ) . '/aurea-compta-ia/aurea-compta-ia.php' ) ) {
		require dirname( __DIR__, 2 ) . '/aurea-compta-ia/aurea-compta-ia.php';
	}
	$mock_log = sys_get_temp_dir() . '/ac-mock.log';
	$last     = function ( $uri_part ) use ( $mock_log ) {
		$hit = null;
		foreach ( file( $mock_log ) as $l ) {
			$j = json_decode( $l, true );
			if ( false !== strpos( $j['uri'], $uri_part ) ) {
				$hit = $j;
			}
		}
		return $hit;
	};

	test( 'Synchronisation Qonto (serveur simulé)', function () use ( $last ) {
		@unlink( sys_get_temp_dir() . '/ac-mock.log' );
		AC_DB::save_secret( 'qonto_login', 'aurea-media-1234' );
		AC_DB::save_secret( 'qonto_secret_key', 'cle-secrete' );
		$r = AC_Qonto::sync();
		eq( array( $r['imported'], $r['attachments'], $r['balance_cents'] ), array( 2, 1, 450000 ), 'import' );
		eq( AC_Qonto::sync( true )['duplicates'], 2, 'pas de doublon à la resynchronisation' );
		$req = $last( '/v2/transactions' );
		eq( $req['headers']['Authorization'], 'aurea-media-1234:cle-secrete', 'authentification par clé API' );
		ok( false !== strpos( $req['uri'], 'status%5B%5D=completed' ) && false !== strpos( $req['uri'], 'bank_account_id=acc-1' ), 'paramètres' );
		$t = AC_DB::q1( "SELECT * FROM {bank_transactions} WHERE external_id='qonto:uuid-1'" );
		eq( array( $t['amount_cents'], $t['date'], $t['qonto_vat_cents'], $t['qonto_vat_rate'] ), array( -12000, '2026-03-02', 2000, '20' ), 'opération' );
		eq( AC_DB::val( "SELECT qonto_vat_rate FROM {bank_transactions} WHERE external_id='qonto:uuid-2'" ), null, 'taux -1 ignoré' );
		eq( AC_DB::ival( "SELECT COUNT(*) FROM {documents} WHERE external_id='qonto-att:att-1'" ), 1, 'justificatif Qonto téléchargé' );
		$rec = AC_Checks::bank_reconciliation( '2026-03-31' );
		eq( array( $rec['date_reference'], $rec['solde_banque_cents'] ), array( '2026-03-03', 488000 ), 'solde Qonto après la dernière opération utilisé pour le rapprochement' );
	} );

	test( 'Lecture d\'un justificatif par Claude et rapprochement automatique (serveur simulé)', function () use ( $last ) {
		ok( AC_Ai::sdk_installed(), 'extension IA présente' );
		AC_DB::save_secret( 'anthropic_api_key', 'sk-ant-test' );
		update_option( AC_DB::opt( 's_ai' ), array_merge( AC_DB::get_setting( 'ai' ), array( 'enabled' => true ) ), false );
		tx( 'qonto:adobe', '2026-03-02', -12000, 'Adobe' );
		$doc = AC_Services::store_document( 'adobe.pdf', '%PDF-1.4 facture scannee' );
		$r   = AC_Ai::process_document( $doc );
		eq( $r['status'], 'rattache', 'rattachement automatique' );
		$x = AC_DB::q1( 'SELECT * FROM {expenses} WHERE id=?', array( $r['expense_id'] ) );
		eq( array( $x['ht_cents'], $x['vat_cents'], $x['document_id'], $x['status'], $x['invoice_number'] ), array( 10000, 2000, $doc, 'propose_ia', 'A-77' ), 'dépense proposée' );
		$req = $last( '/v1/messages' );
		eq( $req['body']['model'], 'claude-opus-5-5', 'modèle' );
		eq( $req['body']['fallbacks'], 'default', 'repli serveur' );
		ok( false !== strpos( $req['headers']['anthropic-beta'] ?? '', 'server-side-fallback-2026-07-01' ), 'en tête beta' );
		eq( $req['body']['messages'][0]['content'][0]['source']['media_type'], 'application/pdf', 'document PDF' );
		eq( $req['body']['output_config']['format']['type'], 'json_schema', 'sortie structurée' );
		$a = AC_Ai::ask( 'Combien la société me doit-elle ?' );
		eq( array( $a['mode'], $a['tools'] ), array( 'ia', array( 'compte_courant_associe' ) ), 'assistant avec outil' );
		$req = $last( '/v1/messages' );
		eq( $req['body']['messages'][2]['content'][0]['type'], 'tool_result', 'résultat d\'outil renvoyé' );
		eq( $req['body']['messages'][2]['content'][0]['tool_use_id'], 'toolu_1', 'identifiant d\'outil' );
	} );
}

// ============================================================ version 1.5 : non régression de l'audit
function next_day( $d ) {
	return gmdate( 'Y-m-d', strtotime( "$d +1 day" ) );
}
function fy_until_yesterday() { // simule le lendemain de la fin d'exercice, quelle que soit la date du jour
	$y = gmdate( 'Y-m-d', strtotime( AC_DB::today() . ' -1 day' ) );
	AC_DB::exec( 'DELETE FROM {fiscal_years}' );
	AC_DB::insert( 'fiscal_years', array( 'start_date' => gmdate( 'Y-m-d', strtotime( "$y -400 days" ) ), 'end_date' => $y ) );
	return $y;
}
function put_req( array $body ) {
	$r = new WP_REST_Request( 'PUT', '/x' );
	$r->set_header( 'Content-Type', 'application/json' );
	$r->set_body( wp_json_encode( $body ) );
	return $r;
}

test( '1.5 : passage à l\'exercice suivant automatique, dates aberrantes ignorées', function () {
	$end = fy_until_yesterday();
	$r   = AC_Services::import_transactions( array(
		array( 'external_id' => 'n1', 'date' => $end, 'amount_cents' => -120, 'label' => 'A', 'counterparty' => 'A' ),
		array( 'external_id' => 'n2', 'date' => next_day( $end ), 'amount_cents' => -120, 'label' => 'A', 'counterparty' => 'A' ),
		array( 'external_id' => 'n3', 'date' => '2001-01-01', 'amount_cents' => -120, 'label' => 'A', 'counterparty' => 'A' ) ), 'qonto' );
	eq( array( $r['imported'], $r['skipped'] ), array( 2, 1 ), 'une opération hors exercice ne bloque plus les autres' );
	$fy = AC_DB::q( 'SELECT * FROM {fiscal_years} ORDER BY start_date' );
	eq( array( count( $fy ), $fy[1]['start_date'] ), array( 2, next_day( $end ) ), 'exercice suivant ouvert, dans la continuité' );
	raises( function () { AC_Ledger::create_entry( 'OD', '2072-01-01', 'faute de frappe', array( ac_d( '627000', 1 ), ac_c( '512000', 1 ) ) ); }, 'date lointaine refusée' );
} );

test( '1.5 : soldes, bilan et TVA justes avant et après la clôture', function () {
	$t = tx( 'a', '2026-02-01', 100000, 'Alexandre Coury', 'income' );
	AC_Services::classify_transaction( $t['id'], array( 'type' => 'associe' ) );
	$d = tx( 'b', '2026-12-10', -12000, 'Fournisseur' );
	AC_Services::classify_transaction( $d['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'logiciels' ), 'vat_rate' => '20', 'compute_vat' => true ) );
	AC_DB::insert( 'fiscal_years', array( 'start_date' => '2027-01-01', 'end_date' => '2027-12-31' ) );
	$f27  = AC_DB::q1( "SELECT * FROM {fiscal_years} WHERE start_date='2027-01-01'" );
	$snap = function () use ( $f27 ) {
		$b = AC_Reports::balance_sheet( $f27 );
		return array( bal( '512' ), AC_Services::associate_summary()['solde_cents'], $b['equilibre'], $b['total_actif'], AC_Vat::compute( '2027-01-01', '2027-01-31' )['lignes']['20']['taxe_cents'] );
	};
	$before = $snap();
	eq( $before, array( 88000, 100000, true, 90000, 0 ), 'exercice suivant : ouverture provisoire' );
	raises( function () use ( $f27 ) { AC_Closing::close( $f27['id'], true ); }, 'clôture dans l\'ordre' );
	AC_Closing::close( AC_DB::ival( "SELECT id FROM {fiscal_years} WHERE start_date='2026-01-01'" ), true );
	eq( $snap(), $before, 'aucun solde doublé après clôture' );
} );

test( '1.5 : TVA enregistrée après la déclaration du mois, régularisée une seule fois', function () {
	$dep = function ( $k, $date, $c ) {
		$t = tx( $k, $date, -$c, "Fournisseur $k" );
		return AC_Services::classify_transaction( $t['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'logiciels' ), 'vat_rate' => '20', 'compute_vat' => true ) )['id'];
	};
	$file = function ( $m, $e ) {
		$p = AC_Vat::prepare( "2026-$m-01", "2026-$m-$e" );
		AC_Vat::validate( $p['return']['id'], true );
		AC_Vat::mark_filed( $p['return']['id'] );
	};
	$L = function ( $m, $e ) { return array_map( function ( $l ) { return $l['taxe_cents']; }, AC_Vat::compute( "2026-$m-01", "2026-$m-$e" )['lignes'] ); };
	$first = $dep( 'a', '2026-03-10', 12000 );
	$file( '03', '31' );
	$dep( 'b', '2026-03-28', 24000 );
	eq( $L( '03', '31' )['20'], 2000, 'mars reste tel que déclaré' );
	$a = $L( '04', '30' );
	eq( array( $a['20'], $a['21'], $a['22'], $a['27'] ), array( 0, 4000, 2000, 6000 ), 'avril reprend la facture tardive en ligne 21' );
	$file( '04', '30' );
	eq( bal( '44566' ), 0, 'comptes de TVA soldés' );
	eq( bal( '44567' ), 6000, 'crédit à reporter' );
	$m = $L( '05', '31' );
	eq( array( $m['21'], $m['22'] ), array( 0, 6000 ), 'pas de double régularisation en mai' );
	// correction neutre (ajout d'un justificatif) puis annulation réelle d'une TVA déjà déduite
	AC_Services::save_expense( array( 'document_id' => doc( 'x.pdf' ) ), $first );
	eq( $L( '05', '31' )['27'], 6000, 'un justificatif ajouté ne change rien' );
	AC_Services::mark_document_lost( $first, 'perdu' );
	$m = $L( '05', '31' );
	eq( array( $m['15'], $m['16'], $m['27'] ), array( 2000, 2000, 4000 ), 'TVA à reverser en ligne 15' );
	$file( '05', '31' );
	eq( array( bal( '44566' ), bal( '44567' ) ), array( 0, 4000 ), 'comptes soldés après reversement' );
	// détail mensuel : le crédit reporté n'est pas recompté
	$r = new WP_REST_Request( 'GET', '/x' );
	$r->set_param( 'date', '2026-05-15' );
	$e = AC_Api::r_vat_exercise( $r );
	eq( array_sum( array_column( $e['mois'], 'deductible_cents' ) ), $e['deductible_cents'], 'somme des mois = total' );
	eq( $e['position_cents'], -4000, 'position de TVA' );
} );

test( '1.5 : déclaration déposée ailleurs, dépense retouchée ensuite : jamais de TVA comptée deux fois', function () {
	$dep = function ( $k, $date ) {
		$t = tx( $k, $date, -12000, "Fournisseur $k" );
		return AC_Services::classify_transaction( $t['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'logiciels' ), 'vat_rate' => '20', 'compute_vat' => true ) )['id'];
	};
	$l21 = function () { return AC_Vat::compute( '2026-11-01', '2026-11-30' )['lignes']['21']['taxe_cents']; };
	$x   = $dep( 'a', '2026-10-05' );
	$y   = $dep( 'b', '2026-09-05' );
	AC_Vat::record_external( '2026-10-01', '2026-10-31', array( '27' => '275' ) );
	foreach ( array( 1, 2 ) as $i ) { // deux retouches de suite
		AC_Services::save_expense( array( 'document_id' => doc( "j$i.pdf" ) ), $x );
		AC_Services::save_expense( array( 'description' => "note $i" ), $y );
		eq( $l21(), 0, "retouche $i sans effet sur la TVA" );
	}
	$z = $dep( 'c', '2026-10-20' );
	AC_Services::save_expense( array( 'description' => 'note' ), $z );
	eq( $l21(), 2000, 'seule la vraie facture tardive est reprise' );
	// anciennes versions : aucune borne enregistrée, tout l'existant est réputé déclaré
	$r = AC_DB::q1( 'SELECT * FROM {vat_returns}' );
	$d = json_decode( $r['data'], true );
	unset( $d['max_entry_id'] );
	AC_DB::update( 'vat_returns', array( 'data' => wp_json_encode( $d ), 'validated_at' => '2026-01-01 00:00:00' ), (int) $r['id'] );
	AC_Vat::freeze_returns();
	eq( $l21(), 0, 'mise à jour sans régularisation fictive' );
	ok( AC_Ledger::check_integrity()['ok'], 'intégrité' );
} );

test( '1.5 : règle automatique protégée et réparée', function () {
	$a = tx( 'a', '2026-02-01', -1200, 'IONOS' );
	AC_Services::bulk_classify( array( $a['id'] ), array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'hebergement' ), 'vat_regime' => 'fr', 'vat_rate' => '20', 'compute_vat' => true ), true );
	$get = function () { return AC_DB::q1( "SELECT * FROM {supplier_rules} WHERE pattern='IONOS'" ); };
	$b   = tx( 'b', '2026-03-01', -1200, 'IONOS' );
	$x   = AC_DB::ival( 'SELECT MAX(id) FROM {expenses}' );
	AC_Services::save_expense( array( 'category_id' => cat( 'logiciels' ), 'vat_regime' => 'sans_tva' ), $x );
	eq( array( $get()['category_id'], $get()['vat_regime'] ), array( cat( 'hebergement' ), 'fr' ), 'une exception ne change pas la règle' );
	ok( (bool) array_filter( AC_Checks::period_checks( '2026-03-01', '2026-03-31' ), function ( $i ) { return 'tva_inhabituelle' === $i['type']; } ), 'exception signalée' );
	foreach ( array( '04', '05', '06' ) as $m ) {
		tx( "m$m", "2026-$m-01", -1200, 'IONOS' );
	}
	AC_DB::exec( "UPDATE {supplier_rules} SET category_id=?, vat_regime='sans_tva' WHERE pattern='IONOS'", array( cat( 'logiciels' ) ) );
	eq( AC_Services::repair_auto_rules(), 1, 'règle abîmée réparée' );
	eq( array( $get()['category_id'], $get()['vat_regime'] ), array( cat( 'hebergement' ), 'fr' ), 'retour aux habitudes' );
	eq( AC_Services::repair_auto_rules(), 0, 'rien à refaire' );
} );

test( '1.5 : préparer le bilan plusieurs fois n\'ajoute aucune écriture', function () {
	$c = tx( 'v', '2026-05-01', 1000000, 'X' );
	AC_Services::classify_transaction( $c['id'], array( 'type' => 'compte', 'account' => '706000' ) );
	AC_Services::save_fixed_asset( array( 'label' => 'PC', 'acquisition_date' => '2026-01-01', 'cost_cents' => 120000 ) );
	$id = AC_Closing::fiscal_year()['id'];
	AC_Closing::prepare( $id );
	foreach ( AC_DB::q( "SELECT id FROM {entries} WHERE status='brouillon'" ) as $e ) {
		AC_Ledger::validate_entry( $e['id'] );
	}
	$n = AC_DB::ival( 'SELECT COUNT(*) FROM {entries}' );
	AC_Closing::prepare( $id );
	AC_Closing::prepare( $id );
	eq( AC_DB::ival( 'SELECT COUNT(*) FROM {entries}' ), $n, 'nombre d\'écritures stable' );
	$c = tx( 'w', '2026-06-01', 100000, 'X' );
	AC_Services::classify_transaction( $c['id'], array( 'type' => 'compte', 'account' => '706000' ) );
	$is = bal( '695' );
	AC_Closing::prepare( $id );
	ok( bal( '695' ) > $is, 'l\'impôt suit toujours le résultat' );
} );

test( '1.5 : fichiers actifs refusés ou neutralisés', function () {
	foreach ( array( 'a.html', 'a.svg', 'a.php', 'a.pdf.phtml', 'sans-extension' ) as $f ) {
		raises( function () use ( $f ) { AC_Services::store_document( $f, "contenu $f" ); }, $f );
	}
	$q = AC_DB::q1( 'SELECT * FROM {documents} WHERE id=?', array( AC_Services::store_document( 'x.html', '<script>1</script>', 'justificatif', null, null, 'qonto' ) ) );
	eq( array( pathinfo( $q['path'], PATHINFO_EXTENSION ), $q['mime'] ), array( 'bin', 'application/octet-stream' ), 'pièce Qonto inattendue neutralisée' );
	AC_DB::exec( "UPDATE {documents} SET path='vieux/page.html', mime='text/html' WHERE id=?", array( $q['id'] ) );
	eq( AC_Services::neutralize_documents(), 1, 'ancienne pièce renommée' );
} );

test( '1.5 : sauvegarde complète des choix, restauration .gz, tout ou rien', function () {
	tx( 'a', '2026-02-01', -1200, 'IONOS' );
	AC_Calendar::set_done( 'cfe:2026', true );
	list( , $gz ) = AC_Backup::read( AC_Backup::backup( 'test' ) );
	AC_Calendar::set_done( 'cfe:2026', false );
	tx( 'b', '2026-02-02', -1200, 'IONOS' );
	AC_Backup::restore( $gz );
	eq( AC_DB::ival( 'SELECT COUNT(*) FROM {bank_transactions}' ), 1, 'données restaurées' );
	ok( ! empty( get_option( AC_DB::opt( 'calendar_done' ) )['cfe:2026'] ), 'échéance cochée restaurée' );
	$bad = json_decode( gzdecode( $gz ), true );
	$bad['tables']['entries'][] = array( 'id' => 999, 'colonne_inconnue' => 1 );
	$bad['tables']['bank_transactions'] = array();
	global $wpdb;
	$sup = $wpdb->suppress_errors( true );
	raises( function () use ( $bad ) { AC_Backup::restore( gzencode( wp_json_encode( $bad ) ) ); }, 'sauvegarde abîmée refusée' );
	$wpdb->suppress_errors( $sup );
	eq( AC_DB::ival( 'SELECT COUNT(*) FROM {bank_transactions}' ), 1, 'données intactes après un échec' );
	raises( function () { AC_Backup::read( '../../wp-config.php' ); }, 'chemin interdit' );
} );

test( '1.5 : pays des clients, réglages et alertes par e-mail', function () {
	$p = AC_Services::get_or_create_party( 'client', 'Client BG' );
	AC_Api::r_update_party( put_req( array( 'country' => 'BG', 'vat_number' => 'bg 123' ) ), $p );
	$x = AC_DB::q1( 'SELECT country, vat_number FROM {parties} WHERE id=?', array( $p ) );
	eq( array( $x['country'], $x['vat_number'] ), array( 'BG', 'BG123' ), 'client enregistré' );
	AC_Api::r_put_setting( put_req( array( 'enabled' => true, 'email' => 'moi@example.com', 'days_before' => 5, 'backup_email' => true ) ), 'reminders' );
	$mails = array();
	$cap   = function ( $r, $a ) use ( &$mails ) { $mails[] = $a; return true; };
	add_filter( 'pre_wp_mail', $cap, 10, 2 );
	delete_option( AC_DB::opt( 'backup_mailed' ) );
	delete_option( AC_DB::opt( 'sync_failing' ) );
	AC_Backup::daily();
	AC_Backup::daily();
	eq( array( count( $mails ), $mails[0]['to'], count( $mails[0]['attachments'] ) ), array( 1, 'moi@example.com', 1 ), 'une sauvegarde par semaine' );
	ok( ! AC_Qonto::alert_failure( 'x' ), 'première panne : pas encore d\'alerte' );
	update_option( AC_DB::opt( 'sync_failing' ), array( 'since' => time() - 3 * DAY_IN_SECONDS ), false );
	ok( AC_Qonto::alert_failure( 'x' ) && ! AC_Qonto::alert_failure( 'x' ), 'alerte unique après 2 jours' );
	remove_filter( 'pre_wp_mail', $cap, 10 );
	delete_option( AC_DB::opt( 'sync_failing' ) );
	delete_option( AC_DB::opt( 'backup_mailed' ) );
} );

test( '1.6 : TVA déjà déclarée ailleurs, pas reprise deux fois', function () {
	$abo = array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'loyer' ), 'vat_regime' => 'fr', 'vat_rate' => '20', 'compute_vat' => true, 'validate' => true );
	$a   = tx( 'z1', '2026-01-18', -3600, 'DEMARCHE X' );
	AC_Services::classify_transaction( $a['id'], array( 'type' => 'tva' ) );
	AC_Vat::record_external( '2026-02-01', '2026-02-28', array( '27' => '100' ) );
	AC_Services::classify_transaction( $a['id'], $abo );
	AC_Services::classify_transaction( tx( 'z2', '2026-02-10', -12000, 'OUBLI' )['id'], $abo );
	$v = AC_Vat::compute( '2026-03-01', '2026-03-31' );
	eq( array( $v['lignes']['21']['taxe_cents'], count( $v['regularisation']['operations'] ) ), array( 2600, 2 ), 'deux régularisations proposées' );
	AC_Vat::acknowledge_late( '2026-03-01', $v['regularisation']['operations'][0]['ids'] );
	$v2 = AC_Vat::compute( '2026-03-01', '2026-03-31' );
	eq( array( $v2['lignes']['21']['taxe_cents'], count( $v2['regularisation']['operations'] ) ), array( 2600 - $v['regularisation']['operations'][0]['deductible_cents'], 1 ), 'celle déjà déclarée est écartée' );
	raises( function () { AC_Vat::acknowledge_late( '2026-03-01', array( 999999 ) ); }, 'écriture inconnue' );
} );

test( '1.6 : facture d\'acompte puis facture de solde', function () {
	$l = function ( $c ) { return array( array( 'description' => 'Site', 'unit_price_cents' => $c, 'vat_rate' => '20' ) ); };
	$a = AC_Services::save_sales_invoice( array( 'client_name' => 'Client A', 'issue_date' => '2026-03-01', 'is_deposit' => 1, 'nature' => 'biens', 'lines' => $l( 30000 ) ) );
	eq( lines_of( 'vente', $a['id'] ), array( '411000:36000:0', '419100:0:30000', '445870:0:6000' ), 'acompte : avance reçue, TVA en attente' );
	AC_Services::classify_transaction( tx( 'ac1', '2026-03-05', 36000, 'Client A', 'income' )['id'], array( 'type' => 'vente', 'invoice_id' => $a['id'] ) );
	eq( AC_Vat::compute( '2026-03-01', '2026-03-31' )['tva_brute_cents'], 6000, 'TVA due à l\'encaissement de l\'acompte' );
	eq( bal( '706000' ), 0, 'pas encore de chiffre d\'affaires' );
	raises( function () use ( $l, $a ) { AC_Services::save_sales_invoice( array( 'client_name' => 'Client B', 'issue_date' => '2026-04-01', 'lines' => $l( 100000 ), 'deposit_ids' => array( $a['id'] ) ) ); }, 'acompte d\'un autre client' );
	raises( function () use ( $l, $a ) { AC_Services::save_sales_invoice( array( 'client_name' => 'Client A', 'issue_date' => '2026-04-01', 'lines' => $l( 20000 ), 'deposit_ids' => array( $a['id'] ) ) ); }, 'acompte supérieur au total' );
	$s = AC_Services::save_sales_invoice( array( 'client_name' => 'Client A', 'issue_date' => '2026-04-01', 'lines' => $l( 100000 ), 'deposit_ids' => array( $a['id'] ) ) );
	eq( lines_of( 'vente', $s['id'] ), array( '411000:84000:0', '419100:30000:0', '445870:0:20000', '445870:6000:0', '706000:0:100000' ), 'solde : acompte déduit' );
	eq( bal( '419100' ), 0, 'avance soldée' );
	AC_Services::classify_transaction( tx( 'ac2', '2026-04-05', 84000, 'Client A', 'income' )['id'], array( 'type' => 'vente', 'invoice_id' => $s['id'] ) );
	$v = AC_Vat::compute( '2026-04-01', '2026-04-30' );
	eq( array( $v['tva_brute_cents'], $v['lignes']['A1']['base_cents'] ), array( 14000, 70000 ), 'TVA du solde seulement' );
	eq( array( bal( '411000' ), bal( '445870' ) ), array( 0, 0 ), 'client et TVA soldés' );
	eq( count( AC_Services::open_deposits() ), 0, 'acompte utilisé une seule fois' );
	raises( function () use ( $l, $a ) { AC_Services::save_sales_invoice( array( 'client_name' => 'Client A', 'issue_date' => '2026-05-01', 'lines' => $l( 100000 ), 'deposit_ids' => array( $a['id'] ) ) ); }, 'déjà déduit' );
	raises( function () use ( $l, $a ) { AC_Services::save_sales_invoice( array( 'kind' => 'avoir', 'credited_invoice_id' => $a['id'], 'issue_date' => '2026-05-01', 'lines' => $l( 30000 ) ) ); }, 'avoir sur acompte déjà déduit' );
	$b = AC_Services::save_sales_invoice( array( 'client_name' => 'Client C', 'issue_date' => '2026-05-01', 'is_deposit' => 1, 'lines' => $l( 10000 ) ) );
	AC_Services::save_sales_invoice( array( 'kind' => 'avoir', 'credited_invoice_id' => $b['id'], 'issue_date' => '2026-05-02', 'lines' => $l( 10000 ) ) );
	eq( array( bal( '419100' ), bal( '411000' ), count( AC_Services::open_deposits() ) ), array( 0, 0, 0 ), 'acompte annulé par un avoir' );
} );

test( '1.6 : paiements aux impôts bien reconnus et reclassés', function () {
	foreach ( array( 'Justice.fr DEMARCHE J* X' => false, 'DGFIP' => true, 'DIRECTION GENERALE DES FINANCES PUBLIQUES' => true, 'SERVICE DES IMPÔTS DES ENTREPRISES' => true, 'S.I.E PARIS' => true, 'Messie TVA conseil' => false ) as $s => $x ) {
		eq( AC_Services::is_tax_office( $s ), $x, $s );
	}
	$abo = array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'loyer' ), 'vat_regime' => 'fr', 'vat_rate' => '20', 'compute_vat' => true, 'validate' => true );
	AC_Services::classify_transaction( tx( 'd1', '2026-02-12', -3600, 'DEMARCHE X' )['id'], $abo );
	$bad = tx( 'd2', '2026-01-18', -3600, 'DEMARCHE X' );
	AC_Services::classify_transaction( $bad['id'], $abo );
	AC_Services::classify_transaction( $bad['id'], array( 'type' => 'tva' ) );
	$cfe = tx( 'd3', '2026-12-15', -20000, 'DIRECTION GENERALE DES FINANCES PUBLIQUES' );
	AC_Services::classify_transaction( $cfe['id'], array( 'type' => 'tva' ) );
	eq( array( bal( '445510' ), bal( '445660' ), bal( '613200' ) ), array( 23600, 600, 3000 ), 'erreur reproduite' );
	$rows = array_column( AC_Api::r_vat_tax_payments( null ), null, 'id' );
	eq( array( count( $rows ), $rows[ $bad['id'] ]['is_office'], (int) $rows[ $bad['id'] ]['similar']['category_id'], $rows[ $cfe['id'] ]['is_office'] ), array( 2, false, (int) cat( 'loyer' ), true ), 'proposition de correction' );
	AC_Services::classify_transaction( $bad['id'], $abo );
	AC_Services::classify_transaction( $cfe['id'], array( 'type' => 'cfe', 'validate' => true ) );
	eq( array( bal( '445510' ), bal( '445660' ), bal( '613200' ), bal( '635110' ) ), array( 0, 1200, 6000, 20000 ), 'corrigé' );
	$rows = AC_Api::r_vat_tax_payments( null );
	eq( array( count( $rows ), $rows[0]['is_tax'], $rows[0]['is_vat'] ), array( 1, true, false ), 'seule la CFE reste dans la liste' );
	ok( AC_Ledger::check_integrity()['ok'], 'intégrité' );
} );

test( 'courbes de l\'accueil : mêmes totaux que le compte de résultat, solde qui finit sur le vrai solde', function () {
	setup();
	$y = (int) wp_date( 'Y' );
	$a = AC_DB::q( "SELECT id FROM {categories} WHERE code='loyer'" );
	ok( ! empty( $a ), 'catégorie' );
	$t = strtotime( wp_date( 'Y-m-d' ) );
	foreach ( array( array( 200, -12000 ), array( 40, -6000 ), array( 5, -2400 ), array( 0, 50000 ) ) as $i => list( $ago, $c ) ) {
		$x = tx( "crb$i", gmdate( 'Y-m-d', $t - $ago * 86400 ), $c, 'MOUVEMENT ' . $i );
		if ( $c < 0 ) {
			AC_Services::classify_transaction( $x['id'], array( 'type' => 'depense_nouvelle', 'category_id' => (int) cat( 'loyer' ), 'vat_regime' => 'fr', 'vat_rate' => '20', 'validate' => true ) );
		}
	}
	$r    = AC_Api::r_overview_trends( null );
	$from = $r['mois'][0]['month'] . '-01';
	$to   = gmdate( 'Y-m-t', $t );
	$inc  = AC_Reports::income_statement( $from, $to );
	eq( count( $r['mois'] ), 12, 'douze mois' );
	eq( array( array_sum( array_column( $r['mois'], 'recettes_cents' ) ), array_sum( array_column( $r['mois'], 'depenses_cents' ) ), array_sum( array_column( $r['mois'], 'resultat_cents' ) ) ),
		array( $inc['chiffre_affaires'], $inc['total_charges'] - $inc['impot'], $inc['resultat_avant_impot'] ), 'sommes identiques au compte de résultat' );
	eq( array_sum( array_column( $r['mois'], 'depenses_cents' ) ), 17000, 'dépenses hors taxes' );
	$s = array_column( $r['solde'], 'cents', 'date' );
	$o = AC_Api::r_overview( null );
	eq( array( count( $s ), end( $s ), $s[ gmdate( 'Y-m-d', $t - 86400 ) ], $s[ gmdate( 'Y-m-d', $t - 6 * 86400 ) ], reset( $s ) ),
		array( 201, $o['solde_bancaire_cents'], $o['solde_bancaire_cents'] - 50000, $o['solde_bancaire_cents'] - 50000 + 2400, $o['solde_bancaire_cents'] - 50000 + 8400 ), 'solde jour par jour' );
	eq( $o['solde_bancaire_cents'], 29600, 'solde actuel' );
} );

test( 'Abonnements : rythme, coût annuel, hausse de prix', function () {
	AC_DB::insert( 'fiscal_years', array( 'start_date' => '2025-01-01', 'end_date' => '2025-12-31' ) );
	foreach ( range( 1, 11 ) as $m ) {
		tx( "h$m", sprintf( '2026-%02d-05', $m ), $m < 8 ? -1200 : -1500, 'Hébergeur Exemple' ); // hausse en août
		tx( "f$m", sprintf( '2026-%02d-%02d', $m, 3 + ( $m * 7 ) % 20 ), -1000 * $m, 'Restaurant Exemple' ); // irrégulier
		tx( "i$m", sprintf( '2026-%02d-15', $m ), -5000, 'DGFIP IMPOT' ); // l'impôt n'est pas un abonnement
	}
	foreach ( array( '2025-03-10', '2026-03-10' ) as $i => $d ) {
		tx( "a$i", $d, -8900, 'Logiciel Annuel' );
	}
	foreach ( array( '01', '02', '03', '04' ) as $m ) {
		tx( "s$m", "2026-$m-20", -990, 'Service Arrete' );
	}
	$l = array_column( AC_Subscriptions::all( '2026-11-20' ), null, 'name' );
	eq( array_keys( $l ), array( 'Hébergeur Exemple', 'Logiciel Annuel', 'Service Arrete' ), 'seulement les prélèvements réguliers, les actifs et les plus chers d\'abord' );
	$h = $l['Hébergeur Exemple'];
	eq( array( $h['rhythm'], $h['amount_cents'], $h['yearly_cents'], $h['active'], $h['next'], $h['count'] ), array( 'mois', 1500, 18000, true, '2026-12-05', 11 ), 'abonnement mensuel' );
	eq( array( $h['rise']['from'], $h['rise']['to'], $h['rise']['date'], round( $h['rise']['pct'], 2 ) ), array( 1200, 1500, '2026-08-05', 0.25 ), 'hausse repérée' );
	eq( array( $l['Logiciel Annuel']['rhythm'], $l['Logiciel Annuel']['yearly_cents'], $l['Logiciel Annuel']['rise'], $l['Logiciel Annuel']['active'] ), array( 'an', 8900, null, true ), 'abonnement annuel' );
	eq( $l['Service Arrete']['active'], false, 'abonnement arrêté' );
	$t = function ( array $c ) { return array_map( function ( $x, $i ) { return array( 'id' => $i, 'date' => gmdate( 'Y-m-d', strtotime( '2026-01-05 +' . $i . ' month' ) ), 'cents' => $x ); }, $c, array_keys( $c ) ); };
	eq( count( AC_Subscriptions::series( $t( array( 1000, 1010, 995, 1005 ) ) ) ), 1, 'petites variations de change : une seule série' );
	eq( count( AC_Subscriptions::series( $t( array( 1000, 9000 ) ) ) ), 0, 'deux montants sans rapport' );
} );

test( '1.10 : coûts récurrents pointés, nécessaires ou abonnements', function () {
	AC_DB::insert( 'fiscal_years', array( 'start_date' => '2025-01-01', 'end_date' => '2025-12-31' ) );
	$now = '2026-11-20';
	foreach ( range( 1, 11 ) as $m ) {
		$b[ $m ] = tx( "b$m", sprintf( '2026-%02d-05', $m ), -1200, 'Banque Exemple' );
		$l[ $m ] = tx( "l$m", sprintf( '2026-%02d-12', $m ), $m < 9 ? -2400 : -2700, 'Logiciel Exemple' );
		if ( $m > 7 ) {
			$t[ $m ] = tx( "t$m", sprintf( '2026-%02d-18', $m ), array( 8 => -3000, 9 => -12000, 10 => -5000, 11 => -18000 )[ $m ], 'Telephone Exemple' ); // montant trop variable pour être repéré
		}
	}
	$x = tx( 'x1', '2026-11-02', -6000, 'Domiciliation Exemple' ); // un seul paiement
	AC_Services::classify_transaction( $x['id'], array( 'type' => 'depense_nouvelle', 'category_id' => (int) cat( 'loyer' ), 'vat_regime' => 'fr', 'vat_rate' => '20' ) );
	$by = function ( $k = 'items' ) use ( $now ) { return array_column( AC_Subscriptions::board( $now )['items'], null, 'name' ); };
	$i  = $by();
	eq( array_keys( $i ), array( 'Logiciel Exemple', 'Banque Exemple' ), 'deux séries repérées' );
	eq( array( $i['Banque Exemple']['type'], AC_Subscriptions::board( $now )['totals']['necessaire']['year_cents'], AC_Subscriptions::board( $now )['todo']['count'] ), array( null, 0, 2 ), 'rien n\'est compté avant votre pointage' );
	$c = array_column( AC_Subscriptions::candidates( $now ), null, 'name' );
	eq( array( isset( $c['Telephone Exemple'], $c['Domiciliation Exemple'] ), isset( $c['Banque Exemple'] ), $c['Domiciliation Exemple']['suggest'] ), array( true, false, 'necessaire' ), 'fournisseurs à ajouter à la main' );
	$ids = AC_Subscriptions::save( array(
		array( 'tx' => $i['Banque Exemple']['tx'], 'type' => 'necessaire' ),
		array( 'tx' => $i['Logiciel Exemple']['tx'], 'type' => 'abonnement', 'name' => 'Mon logiciel' ),
		array( 'tx' => $c['Telephone Exemple']['tx'], 'type' => 'necessaire', 'rhythm' => 'mois', 'variable' => true ),
		array( 'tx' => $x['id'], 'type' => 'necessaire', 'rhythm' => 'trimestre' ),
		array( 'free' => true, 'type' => 'abonnement', 'name' => 'Musique Exemple', 'cents' => 1200, 'vat' => 200, 'rhythm' => 'mois', 'start' => '2026-08-31' ),
	) );
	$B = AC_Subscriptions::board( $now );
	$i = $by();
	eq( array( $i['Telephone Exemple']['amount_cents'], $i['Telephone Exemple']['variable'], $i['Telephone Exemple']['count'] ), array( 9500, true, 4 ), 'montant variable : la moyenne' );
	eq( array( $i['Domiciliation Exemple']['cost_cents'], $i['Domiciliation Exemple']['yearly_cents'], $i['Domiciliation Exemple']['next'] ), array( 5000, 24000, '2027-02-02' ), 'coût réel sans la TVA récupérée, par trimestre' );
	eq( array( $i['Musique Exemple']['count'], $i['Musique Exemple']['last'], $i['Musique Exemple']['next'], $i['Musique Exemple']['cost_cents'] ), array( 3, '2026-10-31', '2026-11-30', 1000 ), 'coût saisi à la main, fin de mois respectée' );
	eq( array( $B['totals']['necessaire']['year_cents'], $B['totals']['abonnement']['year_cents'], $B['todo']['count'] ), array( 1200 * 12 + 9500 * 12 + 24000, 2700 * 12 + 1200 * 12, 0 ), 'totaux par type' );
	eq( $B['totals']['necessaire']['cost_cents'], 1200 * 12 + 9500 * 12 + 20000, 'coût réel du nécessaire' );
	$m = array_column( $B['months'], null, 'month' );
	eq( array( count( $m ), $m['2026-11']['necessaire'], $m['2026-11']['abonnement'], $m['2026-10']['abonnement'] ), array( 12, 1200 + 18000 + 6000, 2700, 2700 + 1200 ), 'douze derniers mois réellement payés' );
	eq( AC_DB::ival( "SELECT COUNT(*) FROM {bank_transactions} WHERE status='a_traiter'" ), AC_DB::ival( 'SELECT COUNT(*) FROM {bank_transactions}' ) - 1, 'les opérations ne sont pas touchées' );
	// changer, écarter, retirer
	AC_Subscriptions::save( array( array( 'pid' => $ids[1], 'type' => 'necessaire' ), array( 'pid' => $ids[0], 'type' => 'ignore' ) ) );
	$i = $by();
	eq( array( $i['Mon logiciel']['type'], $i['Banque Exemple']['type'], isset( array_column( AC_Subscriptions::all( $now ), null, 'name' )['Banque Exemple'] ) ), array( 'necessaire', 'ignore', false ), 'type changé, coût écarté des alertes' );
	AC_Subscriptions::save( array( array( 'pid' => $ids[0], 'remove' => 1 ), array( 'pid' => $ids[4], 'end' => '2026-10-31' ) ) );
	$i = $by();
	eq( array( $i['Banque Exemple']['type'], $i['Musique Exemple']['active'], $i['Musique Exemple']['count'] ), array( null, false, 3 ), 'pointage retiré, abonnement terminé' );
	// un nouveau paiement, puis une opération importée à nouveau : le pointage suit
	tx( 'l12', '2026-12-12', -2700, 'Logiciel Exemple' );
	eq( array_column( AC_Subscriptions::board( '2026-12-15' )['items'], null, 'name' )['Mon logiciel']['count'], 12, 'le nouveau prélèvement rejoint le coût pointé' );
	AC_DB::exec( 'DELETE FROM {bank_transactions} WHERE id=?', array( $l[11]['id'] ) );
	eq( isset( $by()['Mon logiciel'] ), true, 'paiement repère disparu : retrouvé par le fournisseur et le montant' );
	throws( function () { AC_Subscriptions::save( array( array( 'free' => true, 'type' => 'abonnement', 'name' => 'X', 'cents' => 100, 'vat' => 100 ) ) ); }, 'TVA', 'TVA impossible refusée' );
	throws( function () { AC_Subscriptions::save( array( array( 'tx' => 999999, 'type' => 'abonnement' ) ) ); }, 'introuvable', 'opération inconnue refusée' );
	throws( function () { AC_Subscriptions::save( array( array( 'pid' => 4242, 'type' => 'abonnement' ) ) ); }, 'plus', 'pointage inconnu refusé' );
	ok( in_array( 'recurring', AC_Backup::STATE, true ), 'pointages compris dans la sauvegarde' );
} );

test( '1.10 : deux abonnements au même fournisseur, pointés séparément', function () {
	foreach ( range( 6, 11 ) as $m ) {
		$a = tx( "g$m", sprintf( '2026-%02d-04', $m ), -1099, 'Plateforme Exemple' );
		$b = tx( "h$m", sprintf( '2026-%02d-09', $m ), -5999, 'Plateforme Exemple' );
	}
	AC_Subscriptions::save( array( array( 'tx' => $a['id'], 'type' => 'abonnement', 'name' => 'Musique' ), array( 'tx' => $b['id'], 'type' => 'necessaire', 'name' => 'Stockage' ) ) );
	$i = array_column( AC_Subscriptions::board( '2026-11-20' )['items'], null, 'name' );
	eq( array( count( $i ), $i['Musique']['amount_cents'], $i['Stockage']['amount_cents'], $i['Stockage']['type'] ), array( 2, 1099, 5999, 'necessaire' ), 'chacun son nom et son type' );
} );

test( '1.10 : logos, image choisie, initiales et refus', function () {
	delete_option( 'aurea_logos' );
	$g = imagecreatetruecolor( 200, 200 );
	imagefill( $g, 0, 0, imagecolorallocate( $g, 10, 90, 200 ) );
	ob_start();
	imagepng( $g );
	$png = 'data:image/png;base64,' . base64_encode( ob_get_clean() );
	$r = AC_Logos::save( array( 'key' => 'fournisseur exemple', 'image' => $png ) );
	$n = ( (array) $r['names'] )['fournisseur exemple'];
	$z = getimagesizefromstring( base64_decode( substr( $n['i'], 22 ) ) );
	eq( array( $z[0], $z['mime'], $n['f'] ), array( 128, 'image/png', 1 ), 'image ramenée à 128 points, pleine pastille' );
	$v = $r['v'];
	$r = AC_Logos::save( array( 'key' => 'fournisseur exemple', 'none' => 1 ) );
	eq( array( ( (array) $r['names'] )['fournisseur exemple'], $r['v'] > $v ), array( array( 'n' => 1 ), true ), 'initiales demandées' );
	eq( (array) AC_Logos::save( array( 'key' => 'fournisseur exemple', 'reset' => 1 ) )['names'], array(), 'retour au logo automatique' );
	foreach ( array( array( 'key' => 'x', 'image' => 'data:image/svg+xml;base64,PHN2Zz4=' ), array( 'key' => 'x', 'image' => 'data:image/png;base64,' . base64_encode( '<?php echo 1;' ) ), array( 'key' => 'x', 'dom' => '127.0.0.1' ), array( 'key' => 'x', 'dom' => 'localhost' ), array( 'key' => '', 'none' => 1 ), array( 'key' => 'x' ) ) as $bad ) {
		try { AC_Logos::save( $bad ); ok( false, 'refus attendu' ); } catch ( AC_Socle_Error $e ) { ok( true, 'refusé' ); }
	}
	$seen = array();
	$web  = function ( $p, $a, $u ) use ( &$seen, $g ) { $seen[] = $u; if ( strpos( $u, 'inconnu' ) ) { return array( 'response' => array( 'code' => 404 ), 'body' => '', 'headers' => array() ); } ob_start(); imagepng( $g ); return array( 'response' => array( 'code' => 200 ), 'body' => ob_get_clean(), 'headers' => array() ); };
	add_filter( 'pre_http_request', $web, 10, 3 );
	$r = (array) AC_Logos::auto( array( 'exemple.fr', 'inconnu.fr', '10.0.0.1', array( 'x' ) ) )['doms'];
	eq( array( isset( $r['exemple.fr']['i'] ), isset( $r['inconnu.fr']['i'] ), count( $r ), count( $seen ) ), array( true, false, 2, 3 ), 'icône gardée, absence mémorisée, adresses internes ignorées' );
	AC_Logos::auto( array( 'exemple.fr', 'inconnu.fr' ) );
	eq( count( $seen ), 3, 'jamais redemandé inutilement' );
	remove_filter( 'pre_http_request', $web );
	delete_option( 'aurea_logos' );
} );

test( 'Tri à la chaîne : une idée, jamais appliquée seule', function () {
	$a = tx( 't1', '2026-05-02', -4800, 'TOTALENERGIES ACCESS' );
	$b = tx( 't2', '2026-05-03', -2400, 'Boutique Inconnue' );
	$c = tx( 't3', '2026-05-04', 90000, 'Client Alpha' );
	$r = AC_Services::triage();
	$i = array_combine( array( 't3', 't2', 't1' ), $r['items'] );
	eq( $r['total'], 3, 'trois opérations en attente' );
	eq( array( $i['t2']['guess'], $i['t3']['guess'] ), array( null, null ), 'commerçant inconnu ou recette : aucune idée inventée' );
	ok( ! empty( $i['t1']['guess']['category_id'] ) && 0.5 === $i['t1']['guess']['confidence'], 'idée proposée pour un nom connu' );
	eq( AC_DB::ival( "SELECT COUNT(*) FROM {expenses}" ) . ':' . AC_DB::ival( "SELECT COUNT(*) FROM {bank_transactions} WHERE status='a_traiter'" ), '0:3', 'rien n\'est enregistré tant que vous n\'avez pas validé' );
} );

test( 'Annuler : retour exact, sauf une écriture validée', function () {
	$cols  = array( 'bank_transactions', 'allocations', 'expenses', 'entries', 'entry_lines', 'associate_movements', 'mileage', 'supplier_rules', 'parties' );
	$photo = function () use ( $cols ) { $o = array(); foreach ( $cols as $t ) { $o[ $t ] = AC_DB::q( "SELECT * FROM {{$t}} ORDER BY 1" ); } foreach ( $o['bank_transactions'] as &$r ) { unset( $r['updated_at'] ); } return wp_json_encode( $o ); };
	rest_get_server();
	do_action( 'rest_api_init' );
	$call = function ( $m, $path, $b ) { $q = new WP_REST_Request( $m, $path ); $q->set_header( 'content-type', 'application/json' ); $q->set_body( wp_json_encode( $b ) ); return rest_do_request( $q ); };
	$x    = tx( 'u1', '2026-05-02', -12000, 'Bailleur Exemple' );
	$p    = array( 'type' => 'depense_nouvelle', 'category_id' => (int) cat( 'loyer' ), 'vat_regime' => 'fr', 'vat_rate' => '20' );
	$url  = '/' . AC_Api::NS . "/transactions/{$x['id']}/classify";
	$undo = '/aurea-socle-' . AC_Socle::$c['slug'] . '/v1/undo';
	$was  = $photo();
	$r    = $call( 'POST', $url, $p );
	$k    = $r->get_headers()[ AC_Undo::HEAD ] ?? '';
	ok( 200 === $r->get_status() && $k && $photo() !== $was, 'opération classée, annulation proposée : ' . $r->get_status() . ' ' . wp_json_encode( $r->get_data() ) );
	eq( $call( 'POST', $undo, array( 'tokens' => array( $k ) ) )->get_status(), 200, 'annulation acceptée' );
	ok( $photo() === $was, 'tout est revenu exactement comme avant' );
	ok( $call( 'POST', $undo, array( 'tokens' => array( $k ) ) )->get_status() >= 400, 'une seule fois' );
	$r = $call( 'POST', $url, $p + array( 'validate' => true ) );
	eq( array( $r->get_status(), $r->get_headers()[ AC_Undo::HEAD ] ?? null ), array( 200, null ), 'dépense validée : jamais annulée automatiquement' );
} );

test( '1.9 : parcours de clôture, du premier contrôle au dépôt des comptes', function () {
	AC_DB::exec( 'DELETE FROM {fiscal_years}' );
	AC_DB::insert( 'fiscal_years', array( 'start_date' => '2025-01-01', 'end_date' => '2025-12-31' ) );
	AC_DB::insert( 'fiscal_years', array( 'start_date' => '2026-01-01', 'end_date' => '2026-12-31' ) );
	update_option( AC_DB::opt( 's_tax' ), array_merge( AC_DB::get_setting( 'tax' ), array( 'loss_carryforward_cents' => 50000 ) ), false );
	$e = function ( $p, $k ) { return array_column( $p['etapes'], null, 'id' )[ $k ]; };
	$c = tx( 'p0', '2025-01-02', 100000, 'Dépôt de capital', 'transfer' );
	$p = AC_Parcours::path();
	eq( array( $p['exercice']['annee'], $p['exercice']['termine'], $p['total'], $p['suivante']['id'] ), array( '2025', true, 15, 'operations' ), 'exercice terminé proposé en premier, opération à ranger' );
	raises( function () use ( $p ) { AC_Parcours::confirm( $p['exercice']['id'], 'operations', true ); }, 'point bloquant : impossible de confirmer' );
	AC_Services::classify_transaction( $c['id'], array( 'type' => 'capital' ) );
	AC_Services::save_sales_invoice( array( 'client_name' => 'Client Alpha', 'issue_date' => '2025-03-10', 'lines' => array( array( 'description' => 'Site', 'unit_price_cents' => 300000, 'vat_rate' => '20' ) ), 'document_id' => doc( 'F1.pdf' ) ) );
	$x = tx( 'p1', '2025-07-01', -36500, 'Assureur Exemple' );
	AC_Services::classify_transaction( $x['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'assurances' ), 'vat_regime' => 'sans_tva', 'document_id' => doc( 'a.pdf' ), 'validate' => true ) );
	$p  = AC_Parcours::path();
	$id = (int) $p['exercice']['id'];
	eq( $e( $p, 'operations' )['etat'], 'fait', 'opérations rangées : ' . $e( $p, 'operations' )['resume'] . wp_json_encode( array_column( $e( $p, 'operations' )['detail']['points'], 'message' ), JSON_UNESCAPED_UNICODE ) );
	eq( $e( $p, 'tva' )['etat'], 'a_faire', 'TVA à déclarer' );
	eq( count( $e( $p, 'tva' )['detail']['periodes'] ), 12, 'douze mois' );
	foreach ( $e( $p, 'tva' )['detail']['periodes'] as $m ) {
		AC_Calendar::set_done( $m['cle'], true );
	}
	$p = AC_Parcours::path();
	eq( $e( $p, 'tva' )['etat'], 'fait', 'TVA déclarée, cochée depuis le calendrier' );

	// Questions d'inventaire
	$lead = $e( $p, 'inventaire' )['detail']['pistes']['cca'];
	eq( count( $lead ), 1, 'assurance annuelle repérée' );
	eq( array( $lead[0]['total_cents'], $lead[0]['compte'], $lead[0]['au'], $lead[0]['part_cents'] ), array( 36500, '616000', '2026-06-30', 18100 ), '181 jours sur 365 à reporter' );
	eq( AC_Parcours::share( 36500, '2025-01-01', '2025-12-31', '2025-12-31' ), 0, 'période finie : rien à reporter' );
	eq( AC_Parcours::share( 36500, '2026-01-01', '2026-12-31', '2025-12-31' ), 36500, 'tout concerne l\'année suivante' );
	foreach ( array( 'fae', 'pca', 'stock', 'litiges', 'remuneration' ) as $q ) {
		AC_Parcours::answer( $id, $q, 'non' );
	}
	AC_Parcours::answer( $id, 'cca', 'oui' );
	$vat = AC_Vat::compute( '2025-12-01', '2025-12-31' );
	AC_Parcours::add_entry( $id, array( 'type' => 'cca', 'nom' => 'Assureur Exemple', 'cents' => 18100, 'compte' => '616000', 'expense_id' => $lead[0]['expense_id'] ) );
	$p = AC_Parcours::add_entry( $id, array( 'type' => 'fnp', 'nom' => 'Prestataire', 'cents' => 10000, 'compte' => '611000', 'taux' => '20' ) );
	eq( $e( $p, 'inventaire' )['etat'], 'a_faire', 'encore une confirmation' );
	eq( $e( $p, 'inventaire' )['detail']['pistes']['cca'], array(), 'dépense déjà traitée : plus proposée' );
	eq( wp_json_encode( AC_Vat::compute( '2025-12-01', '2025-12-31' )['lignes'] ), wp_json_encode( $vat['lignes'] ), 'la TVA déclarée ne change pas' );
	eq( array( bal( '486', '2025-12-31' ), bal( '616', '2025-12-31' ), bal( '408', '2025-12-31' ), bal( '44586', '2025-12-31' ) ), array( 18100, 18400, -12000, 2000 ), 'écritures d\'inventaire' );
	raises( function () use ( $id ) { AC_Parcours::answer( $id, 'cca', 'non' ); }, 'non refusé tant que l\'écriture existe' );
	$fnp = array_column( $e( $p, 'inventaire' )['detail']['ecritures'], null, 'type' )['fnp'];
	$p   = AC_Parcours::remove_entry( $id, $fnp['id'] );
	eq( array( bal( '408', '2025-12-31' ), $e( $p, 'inventaire' )['detail']['reponses']['fnp'] ?? null ), array( 0, null ), 'écriture retirée, question rouverte' );
	raises( function () use ( $id ) { AC_Parcours::add_entry( $id, array( 'type' => 'cca', 'nom' => 'X', 'cents' => 100, 'compte' => '512000' ) ); }, 'compte de charge obligatoire' );
	raises( function () use ( $id ) { AC_Parcours::add_entry( $id, array( 'type' => 'fae', 'nom' => 'X', 'cents' => -5 ) ); }, 'montant positif' );
	$p = AC_Parcours::answer( $id, 'fnp', 'non' );
	eq( $e( $p, 'inventaire' )['etat'], 'fait', 'questions terminées' );

	// Avant la clôture, les démarches restent fermées
	raises( function () use ( $id ) { AC_Parcours::confirm( $id, 'liasse', true, '2026-05-04' ); }, 'liasse avant clôture' );
	foreach ( array( 'operations', 'justificatifs', 'banque', 'kilometres', 'immobilisations', 'comptes' ) as $k ) {
		if ( 'fait' !== $e( AC_Parcours::path( $id ), $k )['etat'] ) {
			AC_Parcours::confirm( $id, $k, true );
		}
	}
	$p = AC_Parcours::path();
	eq( array( $p['suivante']['id'], $e( $p, 'cloture' )['etat'], $e( $p, 'cloture' )['detail']['restent'] ), array( 'cloture', 'a_faire', array() ), 'prêt à clôturer' );
	AC_DB::update( 'fiscal_years', array( 'end_date' => '2026-12-31' ), $id );
	$s = AC_Parcours::path( $id );
	ok( ! $e( $s, 'cloture' )['detail']['possible'], 'exercice pas fini : clôture fermée' );
	eq( $e( $s, 'comptes' )['etat'], AC_DB::today() > '2026-12-31' ? 'fait' : 'attente', 'chiffres provisoires' );
	AC_DB::update( 'fiscal_years', array( 'end_date' => '2025-12-31' ), $id );

	$avant = AC_Closing::prepare( $id );
	eq( $avant['bilan']['equilibre'], true, 'bilan équilibré' );
	$res = 300000 - 18400;
	eq( $avant['compte_de_resultat']['resultat_avant_impot'], $res, 'résultat' );
	AC_Closing::close( $id );
	eq( array( bal( '486' ), bal( '616', '2026-12-31', '2026-01-01' ) ), array( 0, 18100 ), 'extourne au 1er janvier : la charge passe sur 2026' );
	$p = AC_Parcours::path();
	eq( array( $p['exercice']['annee'], $p['suivante']['id'], $e( $p, 'cloture' )['etat'] ), array( '2025', 'liasse', 'fait' ), 'la suite reste sur l\'exercice clôturé' );
	raises( function () use ( $id ) { AC_Parcours::add_entry( $id, array( 'type' => 'pca', 'nom' => 'X', 'cents' => 100 ) ); }, 'exercice clôturé : plus d\'écriture' );
	$g = AC_Liasse::guide( AC_Closing::fiscal_year( $id ) );

	// Report des réglages : le déficit est consommé, l'impôt devient la base des acomptes, la liasse 2025 ne bouge pas
	$r = $e( $p, 'archive' )['detail']['reports'];
	eq( array( $r['deficit_cents'], $r['is_cents'], $r['fait'] ), array( 0, $avant['impot']['is_estime_cents'], false ), 'à reporter' );
	$p = AC_Parcours::carry( $id );
	eq( array( AC_DB::get_setting( 'tax' )['loss_carryforward_cents'], $e( $p, 'archive' )['detail']['reports']['fait'] ), array( 0, true ), 'réglages prêts pour 2026' );
	eq( wp_json_encode( AC_Liasse::guide( AC_Closing::fiscal_year( $id ) ) ), wp_json_encode( $g ), 'liasse 2025 inchangée' );

	// Démarches
	raises( function () use ( $id ) { AC_Parcours::confirm( $id, 'liasse', true, '2025-12-01' ); }, 'date avant la fin de l\'exercice' );
	raises( function () use ( $id ) { AC_Parcours::confirm( $id, 'liasse', true, gmdate( 'Y-m-d', time() + 3 * 86400 ) ); }, 'date future' );
	$p = AC_Parcours::confirm( $id, 'liasse', true, '2026-05-04' );
	eq( array( $e( $p, 'liasse' )['etat'], $e( $p, 'liasse' )['fait_le'], $e( $p, 'liasse' )['echeance'] ), array( 'fait', '2026-05-04', '2026-05-05' ), 'liasse faite' );
	$cal = array_column( AC_Calendar::items( '2026-01-01', '2026-12-31' ), null, 'key' );
	ok( $cal[ "liasse:$id" ]['done'], 'cochée aussi dans le calendrier' );
	AC_Parcours::confirm( $id, 'is', true, '2026-05-10' );
	$p = AC_Parcours::path();
	eq( array( $p['suivante']['id'], $e( $p, 'affectation' )['confirmable'] ), array( 'affectation', false ), 'affectation à enregistrer d\'abord' );
	AC_Closing::allocate_result( $id, 5000, 0, '2026-06-15' );
	AC_Parcours::confirm( $id, 'affectation', true, '2026-06-15' );
	AC_Parcours::confirm( $id, 'greffe', true, '2026-07-01' );
	$p = AC_Parcours::path( $id );
	eq( $p['suivante']['id'], 'archive', 'dernière étape' );
	$p = AC_Parcours::confirm( $id, 'archive', true );
	eq( array( $p['faites'], $p['suivante'] ), array( 15, null ), 'parcours terminé' );
	eq( AC_Parcours::path()['exercice']['annee'], '2026', 'puis l\'exercice en cours' );
	$p = AC_Parcours::confirm( $id, 'liasse', false );
	eq( $e( $p, 'liasse' )['etat'], 'a_faire', 'case décochée' );
} );

test( '1.9 : exercice en cours, rien à clôturer trop tôt et confirmation à refaire après la fin', function () {
	$end = gmdate( 'Y-m-d', strtotime( AC_DB::today() . ' +6 days' ) );
	AC_DB::exec( 'DELETE FROM {fiscal_years}' );
	$id = AC_DB::insert( 'fiscal_years', array( 'start_date' => gmdate( 'Y-m-d', strtotime( "$end -1 year +1 day" ) ), 'end_date' => $end ) );
	$p  = AC_Parcours::path();
	$e  = function ( $p, $k ) { return array_column( $p['etapes'], null, 'id' )[ $k ]; };
	eq( array( $p['exercice']['termine'], $p['exercice']['jours_restants'], $e( $p, 'cloture' )['etat'], $e( $p, 'liasse' )['etat'] ), array( false, 7, 'attente', 'attente' ), 'trop tôt pour clôturer' );
	$q = new WP_REST_Request( 'POST', "/x/closing/$id/close" );
	raises( function () use ( $q, $id ) { AC_Api::r_closing_close( $q, $id ); }, 'clôture refusée avant la fin' );
	$p = AC_Parcours::confirm( $id, 'kilometres', true );
	eq( $e( $p, 'kilometres' )['etat'], 'fait', 'on peut avancer' );
	AC_DB::update( 'fiscal_years', array( 'end_date' => gmdate( 'Y-m-d', strtotime( AC_DB::today() . ' -1 day' ) ) ), $id );
	eq( $e( AC_Parcours::path( $id ), 'kilometres' )['etat'], 'fait', 'confirmé après la fin : valable' );
	$o = get_option( AC_DB::opt( 'closing_path' ) );
	$o[ $id ]['ok']['kilometres']['date'] = gmdate( 'Y-m-d', strtotime( AC_DB::today() . ' -5 days' ) );
	update_option( AC_DB::opt( 'closing_path' ), $o );
	eq( $e( AC_Parcours::path( $id ), 'kilometres' )['etat'], 'a_revoir', 'confirmé trop tôt : à revoir' );
	ok( isset( AC_Parcours::path( null, true )['suivante'] ) && ! isset( AC_Parcours::path( null, true )['etapes'] ), 'version courte pour l\'accueil' );
} );

test( '1.11 : DES, date limite conforme au calendrier officiel des douanes', function () {
	$official = array( '2026-12' => '2027-01-13', '2027-01' => '2027-02-11', '2027-02' => '2027-03-11', '2027-03' => '2027-04-12', '2027-04' => '2027-05-15', '2027-05' => '2027-06-11', '2027-06' => '2027-07-12',
		'2027-07' => '2027-08-12', '2027-08' => '2027-09-11', '2027-09' => '2027-10-12', '2027-10' => '2027-11-13', '2027-11' => '2027-12-11', '2027-12' => '2028-01-13' );
	foreach ( $official as $m => $due ) {
		eq( AC_Calendar::des_month( $m )['due'], $due, "DES de $m" );
	}
} );

test( '1.11 : démarches, avancement, justificatif et calendrier', function () {
	$ym  = gmdate( 'Y-m', strtotime( substr( AC_DB::today(), 0, 7 ) . '-01 -1 month' ) );
	$now = substr( AC_DB::today(), 0, 7 );
	$key = "tva:$ym";
	$o   = AC_Demarches::overview();
	$by  = array_column( $o['maintenant'], null, 'key' );
	eq( $by[ $key ]['cible'], "#/demarches?faire=$key", 'TVA du mois passé à faire, avec son guide' );
	ok( ! isset( $by[ "tva:$now" ] ), 'mois en cours : pas encore' );
	ok( AC_Demarches::detail( "tva:$now" )['trop_tot'], 'mois en cours : trop tôt' );
	raises( function () { AC_Demarches::detail( 'inconnue:1' ); }, 'démarche inconnue' );
	raises( function () { AC_Demarches::detail( 'tva:1999-01' ); }, 'hors calendrier' );
	raises( function () use ( $key ) { AC_Demarches::step( $key, '<b>' ); }, 'étape inconnue' );
	AC_Demarches::step( $key, 'saisir' );
	eq( AC_Demarches::detail( $key )['etape'], 'saisir', 'avancement gardé' );
	$d = AC_Demarches::detail( $key );
	raises( function () use ( $key ) { AC_Demarches::finish( $key, AC_DB::today() ); }, 'TVA pas validée' );
	$r = AC_Vat::prepare( $d['start'], $d['end'] );
	raises( function () use ( $key ) { AC_Demarches::finish( $key, AC_DB::today() ); }, 'TVA préparée seulement' );
	AC_Vat::validate( (int) $r['return']['id'], true );
	raises( function () use ( $key ) { AC_Demarches::finish( $key, gmdate( 'Y-m-d', strtotime( AC_DB::today() . ' +2 days' ) ) ); }, 'date future' );
	raises( function () use ( $key, $ym ) { AC_Demarches::finish( $key, "$ym-10" ); }, 'avant la fin du mois' );
	raises( function () use ( $key ) { AC_Demarches::finish( $key, AC_DB::today(), 99999 ); }, 'pièce inconnue' );
	$doc = AC_Services::store_document( 'accuse.pdf', '%PDF-1.4 accuse', 'accuse' );
	AC_Demarches::finish( $key, AC_DB::today(), $doc );
	$d = AC_Demarches::detail( $key );
	eq( array( $d['done'], $d['statut'], $d['etape'], $d['document_id'] ), array( true, 'deposee', null, $doc ), 'terminée partout' );
	raises( function () use ( $doc ) { AC_Api::r_delete_doc( new WP_REST_Request( 'DELETE', '/x' ), $doc ); }, 'accusé protégé' );
	// À la demande
	AC_Demarches::step( 'kbis', 'preuve' );
	AC_Demarches::finish( 'kbis', AC_DB::today() );
	eq( AC_Demarches::overview()['demande']['kbis']['fait_le'], AC_DB::today(), 'à la demande : date gardée' );
	list( , $gz ) = AC_Backup::read( AC_Backup::backup( 'test' ) );
	delete_option( AC_DB::opt( 'demarches' ) );
	AC_Backup::restore( $gz );
	eq( AC_Demarches::detail( 'kbis' )['fait_le'], AC_DB::today(), 'dans la sauvegarde' );
	eq( AC_Demarches::link( array( 'key' => 'liasse:3', 'link' => '#/cloture?etape=liasse' ) ), '#/cloture?etape=liasse', 'clôture : parcours existant' );
	eq( AC_Demarches::link( array( 'key' => 'cfe:2026', 'link' => 'https://exemple.fr' ) ), '#/demarches?faire=cfe:2026', 'CFE guidée' );
} );

test( '1.11 : remboursement du crédit de TVA, ligne 26', function () {
	$buy = function ( $ext, $date, $ttc ) {
		$t = tx( $ext, $date, -$ttc, 'Fournisseur' );
		AC_Services::classify_transaction( $t['id'], array( 'type' => 'depense_nouvelle', 'category_id' => cat( 'logiciels' ), 'vat_regime' => 'fr', 'vat_rate' => '20', 'validate' => true ) );
	};
	$buy( 'nov', '2026-11-10', 120000 ); // 200 € de TVA : trop peu en novembre
	$n = AC_Vat::prepare( '2026-11-01', '2026-11-30' );
	eq( array( $n['remboursement']['possible'], $n['data']['credit_cents'] ), array( false, 20000 ), 'novembre : 760 € au moins' );
	raises( function () use ( $n ) { AC_Vat::set_refund( (int) $n['return']['id'], true ); }, 'refus en novembre' );
	AC_Vat::validate( (int) $n['return']['id'], true );
	$buy( 'dec', '2026-12-10', 6030 ); // 10,05 € de TVA
	$r = AC_Vat::prepare( '2026-12-01', '2026-12-31' );
	$o = $r['remboursement'];
	eq( array( $o['possible'], $o['annuel'], $o['maximum_cents'], $o['demande_cents'] ), array( true, true, 21000, 0 ), 'décembre : demande annuelle' );
	$id = (int) $r['return']['id'];
	AC_Vat::set_refund( $id, true );
	$L = AC_Vat::prepare( '2026-12-01', '2026-12-31' )['data']['lignes'];
	eq( array( $L['25']['taxe_cents'], $L['26']['taxe_cents'], $L['27']['taxe_cents'] ), array( 21005, 21000, 5 ), 'ligne 27 : le reste' );
	AC_Vat::set_refund( $id, false );
	eq( AC_Vat::prepare( '2026-12-01', '2026-12-31' )['data']['lignes']['27']['taxe_cents'], 21005, 'demande retirée' );
	AC_Vat::set_refund( $id, true );
	AC_Vat::validate( $id, true );
	raises( function () use ( $id ) { AC_Vat::set_refund( $id, false ); }, 'déclaration validée : figée' );
	AC_DB::insert( 'fiscal_years', array( 'start_date' => '2027-01-01', 'end_date' => '2027-12-31' ) );
	eq( AC_Vat::compute( '2027-01-01', '2027-01-31' )['lignes']['22']['taxe_cents'], 5, 'janvier : seul le reste est reporté' );
	$t = tx( 'remb', '2027-02-15', 21000, 'DGFIP' );
	AC_Services::classify_transaction( $t['id'], array( 'type' => 'tva' ) );
	eq( bal( '44567' ), 5, 'crédit soldé à la réception' );
} );

// Nettoyage : les tables de test sont supprimées.
AC_DB::drop_all();
echo "\n{$GLOBALS['ac_pass']} réussi(s), {$GLOBALS['ac_fail']} échec(s)\n";
exit( $GLOBALS['ac_fail'] ? 1 : 0 );
