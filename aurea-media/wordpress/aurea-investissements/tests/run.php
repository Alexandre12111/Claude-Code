<?php
/** WP_LOAD=/chemin/wp-load.php php tests/run.php : tables de test séparées, données fictives, sources de cours simulées. */
define( 'IV_TEST_PREFIX', 'ivtest_' );
$_SERVER['HTTP_HOST'] = 'localhost'; $_SERVER['REQUEST_URI'] = '/';
require getenv( 'WP_LOAD' );
if ( ! class_exists( 'IV_Store' ) ) { require dirname( __DIR__ ) . '/aurea-investissements.php'; }
$n = 0; $ko = 0;
function eq( $a, $b, $m ) { global $n, $ko; $n++; if ( $a !== $b ) { $ko++; echo "KO $m : " . json_encode( $a, JSON_UNESCAPED_UNICODE ) . ' au lieu de ' . json_encode( $b, JSON_UNESCAPED_UNICODE ) . "\n"; } }
function raises( $f, $m, $has = '' ) { try { $f(); eq( 'accepté', 'refusé', $m ); } catch ( IV_Error $e ) { eq( '' === $has || false !== strpos( $e->getMessage(), $has ) ? 1 : $e->getMessage(), 1, $m ); } }
function clean() { global $wpdb; foreach ( IV_Store::TABLES as $t ) { $wpdb->query( 'DROP TABLE IF EXISTS ' . IV_Store::t( $t ) ); } foreach ( array( 'schema', 'settings', 'avant_import', 'keys', 'av_budget', 'fx_from_USD', 'fx_from_GBX' ) as $o ) { delete_option( IV_Store::opt( $o ) ); } delete_transient( IV_Store::opt( 'refreshing' ) ); delete_transient( IV_Store::opt( 'fx_ok_USD' ) ); }
function a( $id ) { return IV_Store::row( 'assets', $id, 'Support' ); }
function old( $id ) { IV_Store::run( 'UPDATE ' . IV_Store::t( 'assets' ) . " SET checked_at='2020-01-01' WHERE id=%d", array( $id ) ); }
$today = current_time( 'Y-m-d' );

// sources simulées : aucun appel réel pendant les tests
$NET = array(); $LOG = array();
add_filter( 'pre_http_request', function ( $x, $args, $url ) use ( &$NET, &$LOG ) {
	$LOG[] = array( $url, $args );
	foreach ( $NET as $k => $v ) {
		if ( false !== strpos( $url, $k ) ) {
			return is_int( $v ) ? ( $v ? array( 'headers' => array(), 'body' => '{}', 'response' => array( 'code' => $v, 'message' => '' ), 'cookies' => array(), 'filename' => null ) : new WP_Error( 'http', 'panne' ) )
				: array( 'headers' => array(), 'body' => is_array( $v ) ? wp_json_encode( $v ) : $v, 'response' => array( 'code' => 200, 'message' => 'OK' ), 'cookies' => array(), 'filename' => null );
		}
	}
	return new WP_Error( 'http', "appel non prévu : $url" );
}, 10, 3 );

clean(); IV_Store::install(); IV_Store::install();
eq( count( IV_Store::rows( 'SELECT id FROM ' . IV_Store::t( 'assets' ) . ' WHERE watch=1' ) ), 3, "repères créés à l'installation, une seule fois" ); IV_Store::save_settings( array( 'indexes' => array() ) );
// saisie d'une action
$pea = IV_Store::save_account( array( 'type' => 'pea', 'name' => 'PEA', 'opened' => '2020-01-01' ) );
$cw  = IV_Store::save_asset( array( 'name' => 'ETF Monde', 'class' => 'etf', 'provider' => 'gsheet', 'symbol' => 'EPA:CW8', 'currency' => 'EUR' ) );
$op  = IV_Store::save_op( array( 'asset_id' => $cw, 'account' => $pea, 'type' => 'achat', 'date' => '2026-01-10', 'qty' => '2.5', 'price' => '500.10', 'fees_cents' => 199 ) );
eq( IV_Store::row( 'ops', $op, 'x' )['amount_cents'], '125025', 'montant calculé' );
IV_Store::save_op( array( 'account' => 'new:cto', 'type' => 'achat', 'date' => '2026-01-10', 'qty' => '2.5', 'price' => '500.10', 'total_cents' => 125030 ), $op );
$o = IV_Store::row( 'ops', $op, 'x' );
eq( array( $o['amount_cents'], (int) $o['account_id'] !== $pea ), array( '125030', true ), 'modification : montant réel prioritaire, compte créé au vol' );
IV_Store::save_op( array( 'account' => 'new:cto', 'type' => 'achat', 'date' => '2026-01-10', 'qty' => '2.5', 'price' => '500.10' ), $op );
eq( count( IV_Store::all()['accounts'] ), 2, 'compte par défaut réutilisé' );
$cto = (int) IV_Store::row( 'ops', $op, 'x' )['account_id'];
$btc = IV_Store::save_asset( array( 'name' => 'Bitcoin', 'class' => 'crypto', 'provider' => 'coingecko', 'symbol' => 'bitcoin', 'ticker' => 'BTC' ) );
eq( IV_Store::save_asset( array( 'name' => 'BTC', 'class' => 'crypto', 'provider' => 'coingecko', 'symbol' => 'bitcoin' ) ), $btc, 'même crypto : pas de doublon' );
$ob = IV_Store::save_op( array( 'asset_id' => $btc, 'account' => 'new:crypto', 'type' => 'achat', 'date' => '2026-02-01', 'qty' => '0.000000012345', 'price' => '60000' ) );
eq( IV_Store::row( 'ops', $ob, 'x' )['qty'], '0.000000012345', 'aucune décimale perdue sur les cryptos' );
foreach ( array( array( 'type' => 'versement' ), array( 'date' => '2026-02-31' ), array( 'date' => gmdate( 'Y-m-d', time() + 3 * DAY_IN_SECONDS ) ), array( 'qty' => '-1' ), array( 'qty' => 'abc' ), array( 'price' => '' ), array( 'asset_id' => 999 ), array( 'account' => 999 ), array( 'account' => 'new:zzz' ), array( 'fees_cents' => -5 ) ) as $i => $bad ) {
	raises( function () use ( $bad, $cw, $cto ) { IV_Store::save_op( $bad + array( 'asset_id' => $cw, 'account' => $cto, 'type' => 'achat', 'date' => '2026-03-01', 'qty' => '1', 'price' => '10' ) ); }, "saisie invalide $i" );
}
$nb = count( IV_Store::all()['ops'] );
raises( function () use ( $cw, $cto ) { IV_Store::save_op( array( 'asset_id' => $cw, 'account' => $cto, 'type' => 'vente', 'date' => '2026-03-01', 'qty' => '3', 'price' => '10' ) ); }, 'vendre plus que détenu', '01/03/2026' );
raises( function () use ( $cw, $cto ) { IV_Store::save_op( array( 'asset_id' => $cw, 'account' => $cto, 'type' => 'vente', 'date' => '2026-01-09', 'qty' => '1', 'price' => '10' ) ); }, "vendre avant d'acheter" );
eq( count( IV_Store::all()['ops'] ), $nb, 'une opération refusée ne laisse rien' );
$ve = IV_Store::save_op( array( 'asset_id' => $cw, 'account' => $cto, 'type' => 'vente', 'date' => '2026-03-01', 'qty' => '2.5', 'price' => '510' ) );
raises( function () use ( $op ) { IV_Store::delete_op( $op ); }, "supprimer un achat dont dépend une vente" );
eq( count( IV_Store::all()['ops'] ), $nb + 1, 'achat conservé' );
IV_Store::delete_op( $ve );
// placement suivi en valeur
$lv = IV_Store::save_asset( array( 'name' => 'Livret A', 'class' => 'epargne', 'provider' => 'coingecko', 'symbol' => 'x' ) );
eq( array( a( $lv )['mode'], a( $lv )['provider'] ), array( 'valeur', 'manuel' ), 'un livret est suivi en valeur' );
IV_Store::save_op( array( 'asset_id' => $lv, 'account' => 'new:livret', 'type' => 'versement', 'date' => '2026-01-01', 'amount_cents' => 100000 ) );
raises( function () use ( $lv ) { IV_Store::save_op( array( 'asset_id' => $lv, 'account' => 'new:livret', 'type' => 'retrait', 'date' => '2026-01-02', 'amount_cents' => 100001 ) ); }, 'retirer plus que le solde' );
raises( function () use ( $pea, $cto ) { IV_Store::delete_account( $cto ); }, 'compte utilisé' );
IV_Store::delete_account( $pea );

// emprunts
$loan = array( 'name' => 'Appartement', 'lender' => 'banque', 'principal_cents' => 1000000, 'balance_cents' => 1000000, 'balance_date' => '2026-01-01', 'rate' => 3, 'payment_cents' => 42981, 'insurance_cents' => 1000, 'day' => 5, 'propose' => 1 );
$l1   = IV_Store::save_loan( $loan );
$r1   = IV_Store::save_repay( array( 'loan_id' => $l1, 'date' => '2026-01-05', 'amount_cents' => 43981 ) );
$r2   = IV_Store::save_repay( array( 'loan_id' => $l1, 'date' => '2026-02-05', 'amount_cents' => 43981 ) );
$r    = IV_Store::row( 'repays', $r2, 'x' );
eq( array( $r['interest_cents'], $r['insurance_cents'] ), array( '2399', '1000' ), 'intérêts calculés sur le capital restant' );
eq( IV_Store::row( 'repays', IV_Store::save_repay( array( 'loan_id' => $l1, 'date' => '2026-02-10', 'amount_cents' => 100000, 'extra' => 1 ) ), 'x' )['interest_cents'], '0', 'remboursement anticipé : tout en capital' );
raises( function () use ( $l1 ) { IV_Store::save_repay( array( 'loan_id' => $l1, 'date' => '2026-03-05', 'amount_cents' => 900000 ) ); }, 'rembourser plus que dû', 'capital restant' );
raises( function () use ( $loan ) { IV_Store::save_loan( array( 'payment_cents' => 2000 ) + $loan ); }, 'mensualité sous les intérêts' );
raises( function () use ( $loan ) { IV_Store::save_loan( array( 'balance_cents' => 2000000 ) + $loan ); }, 'reste supérieur au montant emprunté' );
$l2 = IV_Store::save_loan( array( 'name' => 'Prêt familial', 'lender' => 'famille', 'balance_cents' => 500000, 'balance_date' => '2026-01-01', 'rate' => 0 ) );
eq( IV_Store::row( 'repays', IV_Store::save_repay( array( 'loan_id' => $l2, 'date' => '2026-01-15', 'amount_cents' => 75000 ) ), 'x' )['interest_cents'], '0', 'prêt sans intérêt' );
// échéancier de la banque : différé, première échéance à venir (chiffres fictifs)
$l3 = IV_Store::save_loan( array( 'name' => 'Studio', 'lender' => 'banque', 'principal_cents' => 12000000, 'first_date' => '2026-01-10', 'grace' => 3, 'rate' => 3, 'payment_cents' => 60000, 'insurance_cents' => 2000, 'propose' => 1 ) );
$x  = IV_Store::row( 'loans', $l3, 'x' ); eq( array( $x['balance_cents'], $x['balance_date'], $x['day'], $x['grace'], $x['first_date'] ), array( '12000000', '2026-01-09', '10', '3', '2026-01-10' ), 'échéancier : départ la veille de la première échéance' );
$x  = IV_Store::row( 'repays', IV_Store::save_repay( array( 'loan_id' => $l3, 'date' => '2026-01-10', 'amount_cents' => 32000 ) ), 'x' ); eq( array( $x['interest_cents'], $x['insurance_cents'] ), array( '30000', '2000' ), "échéance d'intérêts seuls : aucun capital" );
$x  = IV_Store::row( 'loans', IV_Store::save_loan( array( 'name' => 'Futur', 'lender' => 'banque', 'principal_cents' => 5000000, 'first_date' => '2031-01-31', 'rate' => 1, 'payment_cents' => 60000 ) ), 'x' ); eq( array( $x['balance_date'], $x['day'] ), array( '2031-01-27', '28' ), 'emprunt futur, prélevé le 31' ); IV_Store::delete_loan( (int) $x['id'] );
raises( function () { IV_Store::save_loan( array( 'name' => 'x', 'first_date' => '2026-01-10', 'payment_cents' => 60000 ) ); }, 'échéancier sans montant emprunté', 'Montant emprunté' );
eq( IV_Store::row( 'loans', IV_Store::save_loan( array( 'name' => 'Solde', 'balance_cents' => 100, 'balance_date' => '2031-02-01' ) ), 'x' )['balance_date'], '2031-02-01', 'solde à une date future' );
// investissements programmés
$fut = gmdate( 'Y-m-d', time() + 40 * DAY_IN_SECONDS );
$p1  = IV_Store::save_plan( array( 'asset_id' => $cw, 'account' => $cto, 'amount_cents' => 20000, 'every' => 1, 'start' => $fut ) );
$p2  = IV_Store::save_plan( array( 'loan_id' => $l3, 'amount_cents' => 75000, 'every' => 0, 'start' => $fut, 'until' => '2020-01-01' ) );
eq( array( IV_Store::row( 'plans', $p1, 'x' )['start'], IV_Store::row( 'plans', $p2, 'x' )['until'], (int) IV_Store::row( 'plans', $p2, 'x' )['asset_id'] ), array( $fut, null, 0 ), 'programmes futurs enregistrés' );
$nb = count( IV_Store::all()['ops'] ); $na = count( IV_Store::all()['assets'] );
$p3 = IV_Store::save_plan( array( 'asset' => array( 'name' => 'LDDS', 'class' => 'epargne' ), 'account' => 'new:livret', 'amount_cents' => 5000, 'every' => 3, 'start' => '2026-01-31', 'until' => '2027-12-31' ) );
eq( array( count( IV_Store::all()['ops'] ), count( IV_Store::all()['assets'] ) ), array( $nb, $na + 1 ), "nouveau support créé, aucune opération avant confirmation" );
foreach ( array( array( 'amount_cents' => 0 ), array( 'every' => 5 ), array( 'start' => '2026-02-30' ), array( 'until' => '2020-01-01' ), array( 'asset_id' => 999 ), array( 'account' => 999 ) ) as $i => $bad ) { raises( function () use ( $bad, $cw, $cto, $fut ) { IV_Store::save_plan( $bad + array( 'asset_id' => $cw, 'account' => $cto, 'amount_cents' => 100, 'every' => 1, 'start' => $fut ) ); }, "programme invalide $i" ); }
IV_Store::skip( 'plans', $p3, '2026-01-31' ); IV_Store::save_plan( array( 'account' => 'new:livret', 'amount_cents' => 6000, 'every' => 3, 'start' => '2026-01-31' ), $p3 ); $x = IV_Store::row( 'plans', $p3, 'x' ); eq( array( $x['skips'], $x['amount_cents'], $x['until'] ), array( '2026-01-31', '6000', null ), 'modification : les dates passées restent passées' );
$ac = IV_Store::save_account( array( 'type' => 'cto', 'name' => 'Réservé' ) ); IV_Store::save_plan( array( 'account' => $ac, 'amount_cents' => 20000, 'every' => 1, 'start' => $fut ), $p1 ); raises( function () use ( $ac ) { IV_Store::delete_account( $ac ); }, 'compte utilisé par un programme', 'programmé' );
$ox = IV_Store::save_op( array( 'asset_id' => $cw, 'account' => $cto, 'type' => 'achat', 'date' => '2026-03-02', 'qty' => '1', 'price' => '10', 'plan_ref' => "$p1:2026-03-01" ) ); IV_Store::save_op( array( 'type' => 'achat', 'date' => '2026-03-02', 'qty' => '1', 'price' => '11' ), $ox ); eq( IV_Store::row( 'ops', $ox, 'x' )['plan_ref'], "$p1:2026-03-01", 'lien avec le programme gardé après correction' ); IV_Store::delete_op( $ox );
$ox = IV_Store::save_op( array( 'asset_id' => $cw, 'account' => $cto, 'type' => 'achat', 'date' => '2026-03-02', 'qty' => '1', 'price' => '10', 'plan_ref' => '1"><b>' ) ); eq( IV_Store::row( 'ops', $ox, 'x' )['plan_ref'], '', 'lien douteux ignoré' ); IV_Store::delete_op( $ox );
IV_Store::delete_plan( $p1 ); IV_Store::delete_account( $ac ); IV_Store::delete_loan( $l3 ); IV_Store::delete_asset( (int) $x['asset_id'] ); eq( count( IV_Store::all()['plans'] ), 0, 'programmes supprimés avec leur emprunt ou leur support' );
foreach ( IV_Store::all()['loans'] as $x ) { if ( 'Solde' === $x['name'] ) { IV_Store::delete_loan( $x['id'] ); } }
// installation existante en version 1.0 : colonnes ajoutées, montant mensuel converti
foreach ( array( 'ops' => 'plan_ref', 'repays' => 'plan_ref', 'loans' => 'grace' ) as $t => $c ) { IV_Store::run( 'ALTER TABLE ' . IV_Store::t( $t ) . " DROP COLUMN $c" ); } IV_Store::run( 'ALTER TABLE ' . IV_Store::t( 'loans' ) . ' DROP COLUMN first_date' ); IV_Store::run( 'DROP TABLE ' . IV_Store::t( 'plans' ) );
$avant = IV_Store::rows( 'SELECT * FROM ' . IV_Store::t( 'ops' ) ); $m = substr( $avant[0]['date'], 0, 7 ); IV_Store::save( 'assets', array( 'plan_cents' => 7000, 'plan_since' => $m, 'plan_skips' => '' ), (int) $avant[0]['asset_id'] ); update_option( IV_Store::opt( 'schema' ), 1 ); IV_Store::maybe_install();
$x = IV_Store::all(); eq( array( (int) get_option( IV_Store::opt( 'schema' ) ), count( $x['ops'] ), count( $x['plans'] ), $x['plans'][0]['amount_cents'], $x['plans'][0]['every'], $x['plans'][0]['start'] > "$m-28", $x['loans'][0]['grace'] ), array( 2, count( $avant ), 1, 7000, 1, true, 0 ), 'passage de la version 1.0 à la 1.1 sans perte' );
IV_Store::maybe_install(); IV_Store::install(); eq( count( IV_Store::all()['plans'] ), 1, 'conversion faite une seule fois' ); IV_Store::delete_plan( $x['plans'][0]['id'] );
IV_Store::skip( 'loans', $l1, '2026-03' ); // échéancier de la banque : différé, première échéance à venir (chiffres fictifs)
$l3 = IV_Store::save_loan( array( 'name' => 'Studio', 'lender' => 'banque', 'principal_cents' => 12000000, 'first_date' => '2026-01-10', 'grace' => 3, 'rate' => 3, 'payment_cents' => 60000, 'insurance_cents' => 2000, 'propose' => 1 ) );
$x  = IV_Store::row( 'loans', $l3, 'x' ); eq( array( $x['balance_cents'], $x['balance_date'], $x['day'], $x['grace'], $x['first_date'] ), array( '12000000', '2026-01-09', '10', '3', '2026-01-10' ), 'échéancier : départ la veille de la première échéance' );
$x  = IV_Store::row( 'repays', IV_Store::save_repay( array( 'loan_id' => $l3, 'date' => '2026-01-10', 'amount_cents' => 32000 ) ), 'x' ); eq( array( $x['interest_cents'], $x['insurance_cents'] ), array( '30000', '2000' ), "échéance d'intérêts seuls : aucun capital" );
$x  = IV_Store::row( 'loans', IV_Store::save_loan( array( 'name' => 'Futur', 'lender' => 'banque', 'principal_cents' => 5000000, 'first_date' => '2031-01-31', 'rate' => 1, 'payment_cents' => 60000 ) ), 'x' ); eq( array( $x['balance_date'], $x['day'] ), array( '2031-01-27', '28' ), 'emprunt futur, prélevé le 31' ); IV_Store::delete_loan( (int) $x['id'] );
raises( function () { IV_Store::save_loan( array( 'name' => 'x', 'first_date' => '2026-01-10', 'payment_cents' => 60000 ) ); }, 'échéancier sans montant emprunté', 'Montant emprunté' );
eq( IV_Store::row( 'loans', IV_Store::save_loan( array( 'name' => 'Solde', 'balance_cents' => 100, 'balance_date' => '2031-02-01' ) ), 'x' )['balance_date'], '2031-02-01', 'solde à une date future' );
// investissements programmés
$fut = gmdate( 'Y-m-d', time() + 40 * DAY_IN_SECONDS );
$p1  = IV_Store::save_plan( array( 'asset_id' => $cw, 'account' => $cto, 'amount_cents' => 20000, 'every' => 1, 'start' => $fut ) );
$p2  = IV_Store::save_plan( array( 'loan_id' => $l3, 'amount_cents' => 75000, 'every' => 0, 'start' => $fut, 'until' => '2020-01-01' ) );
eq( array( IV_Store::row( 'plans', $p1, 'x' )['start'], IV_Store::row( 'plans', $p2, 'x' )['until'], (int) IV_Store::row( 'plans', $p2, 'x' )['asset_id'] ), array( $fut, null, 0 ), 'programmes futurs enregistrés' );
$nb = count( IV_Store::all()['ops'] ); $na = count( IV_Store::all()['assets'] );
$p3 = IV_Store::save_plan( array( 'asset' => array( 'name' => 'LDDS', 'class' => 'epargne' ), 'account' => 'new:livret', 'amount_cents' => 5000, 'every' => 3, 'start' => '2026-01-31', 'until' => '2027-12-31' ) );
eq( array( count( IV_Store::all()['ops'] ), count( IV_Store::all()['assets'] ) ), array( $nb, $na + 1 ), "nouveau support créé, aucune opération avant confirmation" );
foreach ( array( array( 'amount_cents' => 0 ), array( 'every' => 5 ), array( 'start' => '2026-02-30' ), array( 'until' => '2020-01-01' ), array( 'asset_id' => 999 ), array( 'account' => 999 ) ) as $i => $bad ) { raises( function () use ( $bad, $cw, $cto, $fut ) { IV_Store::save_plan( $bad + array( 'asset_id' => $cw, 'account' => $cto, 'amount_cents' => 100, 'every' => 1, 'start' => $fut ) ); }, "programme invalide $i" ); }
IV_Store::skip( 'plans', $p3, '2026-01-31' ); IV_Store::save_plan( array( 'account' => 'new:livret', 'amount_cents' => 6000, 'every' => 3, 'start' => '2026-01-31' ), $p3 ); $x = IV_Store::row( 'plans', $p3, 'x' ); eq( array( $x['skips'], $x['amount_cents'], $x['until'] ), array( '2026-01-31', '6000', null ), 'modification : les dates passées restent passées' );
raises( function () use ( $cto ) { IV_Store::run( 'DELETE FROM ' . IV_Store::t( 'plans' ) . ' WHERE 1=0' ); IV_Store::delete_account( $cto ); }, 'compte utilisé' );
$ox = IV_Store::save_op( array( 'asset_id' => $cw, 'account' => $cto, 'type' => 'achat', 'date' => '2026-03-02', 'qty' => '1', 'price' => '10', 'plan_ref' => "$p1:2026-03-01" ) ); IV_Store::save_op( array( 'type' => 'achat', 'date' => '2026-03-02', 'qty' => '1', 'price' => '11' ), $ox ); eq( IV_Store::row( 'ops', $ox, 'x' )['plan_ref'], "$p1:2026-03-01", 'lien avec le programme gardé après correction' ); IV_Store::delete_op( $ox );
$ox = IV_Store::save_op( array( 'asset_id' => $cw, 'account' => $cto, 'type' => 'achat', 'date' => '2026-03-02', 'qty' => '1', 'price' => '10', 'plan_ref' => '1"><b>' ) ); eq( IV_Store::row( 'ops', $ox, 'x' )['plan_ref'], '', 'lien douteux ignoré' ); IV_Store::delete_op( $ox );
IV_Store::delete_plan( $p1 ); IV_Store::delete_account( $ac ); IV_Store::delete_loan( $l3 ); IV_Store::delete_asset( (int) $x['asset_id'] ); eq( count( IV_Store::all()['plans'] ), 0, 'programmes supprimés avec leur emprunt ou leur support' );
foreach ( IV_Store::all()['loans'] as $x ) { if ( 'Solde' === $x['name'] ) { IV_Store::delete_loan( $x['id'] ); } }
// installation existante en version 1.0 : colonnes ajoutées, montant mensuel converti
foreach ( array( 'ops' => 'plan_ref', 'repays' => 'plan_ref', 'loans' => 'grace' ) as $t => $c ) { IV_Store::run( 'ALTER TABLE ' . IV_Store::t( $t ) . " DROP COLUMN $c" ); } IV_Store::run( 'ALTER TABLE ' . IV_Store::t( 'loans' ) . ' DROP COLUMN first_date' ); IV_Store::run( 'DROP TABLE ' . IV_Store::t( 'plans' ) );
$avant = IV_Store::rows( 'SELECT * FROM ' . IV_Store::t( 'ops' ) ); $m = substr( $avant[0]['date'], 0, 7 ); IV_Store::save( 'assets', array( 'plan_cents' => 7000, 'plan_since' => $m, 'plan_skips' => '' ), (int) $avant[0]['asset_id'] ); update_option( IV_Store::opt( 'schema' ), 1 ); IV_Store::maybe_install();
$x = IV_Store::all(); eq( array( (int) get_option( IV_Store::opt( 'schema' ) ), count( $x['ops'] ), count( $x['plans'] ), $x['plans'][0]['amount_cents'], $x['plans'][0]['every'], $x['plans'][0]['start'] > "$m-28", $x['loans'][0]['grace'] ), array( 2, count( $avant ), 1, 7000, 1, true, 0 ), 'passage de la version 1.0 à la 1.1 sans perte' );
IV_Store::maybe_install(); IV_Store::install(); eq( count( IV_Store::all()['plans'] ), 1, 'conversion faite une seule fois' ); IV_Store::delete_plan( $x['plans'][0]['id'] );
IV_Store::skip( 'loans', $l1, '2026-03' ); eq( IV_Store::row( 'loans', $l1, 'x' )['skips'], '2026-03', 'mois passé' );

// nombres venant des sources
foreach ( array( '1 234,56' => '1234.56', '1,234.56' => '1234.56', '512,34' => '512.34', '512.340' => '512.34', "1\u{202F}234,5 €" => '1234.5', '#N/A' => null, '' => null, '-5' => null, '0' => null, '100' => '100', '0.00001234' => '0.00001234' ) as $in => $out ) { eq( IV_Quotes::number( (string) $in ), $out, "nombre « $in »" ); }
eq( IV_Quotes::number( 1.234E-7 ), '0.0000001234', 'très petit cours' );

// cryptos
$NET = array( 'simple/price' => array( 'bitcoin' => array( 'eur' => 50000.5, 'eur_24h_change' => 25, 'last_updated_at' => time() ) ), 'market_chart' => array( 'prices' => array( array( strtotime( '2026-01-31 UTC' ) * 1000, 40000 ), array( strtotime( '2026-02-28 UTC' ) * 1000, 42000 ) ) ),
	'interval=1d' => array_map( function ( $i ) { return array( 0, 0, 0, 0, (string) ( 50000 - 10 * $i ), 0, strtotime( "-$i days" ) * 1000 ); }, range( 40, 1 ) ), 'interval=1M' => array( array( 0, 0, 0, 0, '30000', 0, strtotime( '2024-01-31 23:59:59 UTC' ) * 1000 ) ) );
IV_Quotes::refresh();
eq( array( (float) a( $btc )['price'], (float) a( $btc )['prev_price'], a( $btc )['error'] ), array( 50000.5, 40000.4, '' ), 'cours et veille du bitcoin' );
eq( array_column( IV_Store::rows( 'SELECT close+0 c FROM ' . IV_Store::t( 'prices' ) . ' WHERE asset_id=%d ORDER BY date', array( $btc ) ), 'c' )[0] == 30000 && count( IV_Store::rows( 'SELECT 1 FROM ' . IV_Store::t( 'prices' ) . ' WHERE asset_id=%d', array( $btc ) ) ) > 40, true, 'historique : jours récents et anciens mois' );
foreach ( $LOG as $x ) { if ( false !== strpos( wp_json_encode( $x ), 'localhost' ) || false !== strpos( wp_json_encode( $x ), get_option( 'admin_email' ) ) ) { eq( 'adresse transmise', 'rien', 'aucune donnée personnelle envoyée' ); } }
eq( strpos( a( $cw )['error'], 'Connectez votre feuille' ) === 0, true, 'feuille Google absente : expliqué' );
$c = count( $LOG ); IV_Quotes::refresh(); eq( count( $LOG ), $c, 'cours frais : aucun appel inutile' );
$NET = array( 'simple/price' => 429, 'ticker/24hr' => array( 'lastPrice' => '52000.00', 'openPrice' => '51500.00' ) ); old( $btc ); IV_Quotes::refresh(); eq( array( (float) a( $btc )['price'], (float) a( $btc )['prev_price'] ), array( 52000.0, 51500.0 ), 'secours Binance' );
$NET = array( 'simple/price' => 429, 'coinbase' => array( 'data' => array( 'amount' => '51000' ) ) ); old( $btc ); IV_Quotes::refresh(); eq( (float) a( $btc )['price'], 51000.0, 'secours Coinbase' );
$eth = IV_Store::save_asset( array( 'name' => 'Ethereum', 'class' => 'crypto', 'provider' => 'coingecko', 'symbol' => 'ethereum', 'ticker' => 'ETH' ) ); $xx = IV_Store::save_asset( array( 'name' => 'Obscure', 'class' => 'crypto', 'provider' => 'coingecko', 'symbol' => 'obscure-eth', 'ticker' => 'ETH' ) );
$NET = array( 'simple/price' => 429, 'coinbase' => array( 'data' => array( 'amount' => '1500' ) ) ); IV_Quotes::refresh(); eq( array( (float) a( $eth )['price'], a( $xx )['price'], a( $xx )['error'] !== '' ), array( 1500.0, null, true ), 'premier cours par le secours : seulement pour une crypto connue' ); IV_Store::delete_asset( $eth ); IV_Store::delete_asset( $xx );
$NET = array( 'coingecko' => 429 ); eq( IV_Quotes::search( 'solan', 'crypto' )[0]['symbol'], 'solana', 'recherche saturée : cryptos connues' );
$NET = array( 'simple/price' => 500, 'coinbase' => array( 'data' => array( 'amount' => '3' ) ) ); old( $btc ); IV_Quotes::refresh(); eq( array( (float) a( $btc )['price'], '' !== a( $btc )['error'] ), array( 51000.0, true ), 'prix aberrant refusé, dernier cours gardé' );
$NET = array(); old( $btc ); IV_Quotes::refresh(); eq( (float) a( $btc )['price'], 51000.0, 'panne générale : dernier cours gardé' );

// feuille Google
raises( function () { IV_Quotes::sheet_url( 'https://evil.example/pub?output=csv' ); }, 'autre site refusé' ); raises( function () { IV_Quotes::sheet_url( 'https://docs.google.com/spreadsheets/d/abc/edit' ); }, 'lien de modification refusé' );
$pub = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vAAAAAAAAAAAAAAAAAAAAAAAA/'; eq( IV_Quotes::sheet_url( $pub . 'pubhtml?gid=12&single=true' ), $pub . 'pub?output=csv&single=true&gid=12', 'lien web converti en CSV' );
IV_Store::save_settings( array( 'sheet_url' => $pub . 'pub?output=csv' ) );
$NET = array( 'docs.google.com' => "Code,Cours,Veille,Devise\r\nEPA:CW8,\"612,50\",\"600,00\",EUR\r\nLON:VOD,70.2,,GBX\r\nEPA:RIEN,#N/A,,\r\n" ); old( $cw ); IV_Quotes::refresh();
eq( array( (float) a( $cw )['price'], (float) a( $cw )['prev_price'], a( $cw )['error'] ), array( 612.5, 600.0, '' ), 'cours lu dans la feuille' );
$ri = IV_Store::save_asset( array( 'name' => 'Rien', 'class' => 'etf', 'provider' => 'gsheet', 'symbol' => 'EPA:RIEN' ) ); $ab = IV_Store::save_asset( array( 'name' => 'Absent', 'class' => 'etf', 'provider' => 'gsheet', 'symbol' => 'EPA:ABS' ) );
old( $cw ); IV_Quotes::refresh(); eq( array( strpos( a( $ri )['error'], 'ne donne pas de cours' ) > 0, strpos( a( $ab )['error'], "n'est pas dans" ) > 0 ), array( true, true ), 'erreurs distinguées' );
$NET = array( 'docs.google.com' => '<!DOCTYPE html><html>' ); old( $cw ); IV_Quotes::refresh(); eq( array( (float) a( $cw )['price'], strpos( a( $cw )['error'], 'plus publiée' ) > 0 ), array( 612.5, true ), 'feuille dépubliée' );
// liaison automatique : la feuille demande les codes puis envoie les cours
$req = function ( $body ) { $q = new WP_REST_Request( 'POST', '/x' ); $q->set_header( 'content-type', 'application/json' ); $q->set_body( wp_json_encode( $body ) ); return IV_Sheet::allowed( $q ); };
eq( array( $req( array( 'cle' => '' ) ), $req( array() ) ), array( false, false ), 'sans clé créée, aucun accès' );
$js = IV_Sheet::script(); $key = get_option( IV_Store::opt( 'sheet_key' ) ); eq( array( strlen( $key ), substr_count( $js, $key ), strpos( $js, '__' ), strpos( $js, '/feuille"' ) > 0, IV_Sheet::script() === $js ), array( 48, 1, false, true, true ), 'script prêt à coller, stable' );
eq( array( $req( array( 'cle' => $key ) ), $req( array( 'cle' => $key . 'x' ) ), $req( array( 'cle' => array( $key ) ) ), $req( array( 'cle' => true ) ) ), array( true, false, false, false ), 'clé exigée' );
IV_Store::save_settings( array( 'sheet_url' => '' ) ); $NET = array(); $r = IV_Sheet::receive( array() ); eq( array( in_array( 'EPA:CW8', $r['codes'], true ), in_array( 'EPA:RIEN', $r['codes'], true ), $r['recus'], IV_Sheet::last()['at'] ), array( true, true, 0, 0 ), 'liste des codes, sans compter comme un envoi' );
IV_Store::save( 'assets', array( 'error' => 'ancienne' ), $cw ); $d3 = gmdate( 'Y-m-d', strtotime( $today ) - 3 * DAY_IN_SECONDS );
$r = IV_Sheet::receive( array( array( 'EPA:CW8', 620.25, 615, 'EUR', $d3 ), array( 'EPA:RIEN', null, null, '', '' ), array( 'EPA:PIRATE', 1, 1, 'EUR', '' ), 'x', array( 1 ) ) );
eq( array( $r['recus'], (float) a( $cw )['price'], (float) a( $cw )['prev_price'], a( $cw )['price_date'], a( $cw )['error'], strpos( a( $ri )['error'], 'ne donne pas' ) > 0, a( $ab )['error'] ), array( 1, 620.25, 615.0, $d3, '', true, a( $ab )['error'] ), 'cours reçus, à leur date' );
IV_Sheet::receive( array( array( 'EPA:CW8', null, null, '', '' ) ) ); eq( array( (float) a( $cw )['price'], a( $cw )['error'] ), array( 620.25, '' ), 'trou passager chez Google : dernier cours gardé, sans alerte' );
IV_Sheet::receive( array( array( 'EPA:CW8', 621, 0, 'EUR', '2099-01-01' ) ) ); eq( array( (float) a( $cw )['price'], a( $cw )['price_date'] <= $today ), array( 621.0, true ), 'date future ignorée' ); IV_Sheet::receive( array( array( 'EPA:CW8', -5, 1, 'EUR', '' ), array( 'EPA:CW8', '9e99', 1, 'EUR', '' ) ) ); eq( (float) a( $cw )['price'], 621.0, 'cours absurde refusé' );
$ne = IV_Store::save_asset( array( 'name' => 'Nouveau', 'class' => 'action', 'provider' => 'gsheet', 'symbol' => 'EPA:NEW' ) ); old( $cw ); IV_Quotes::refresh(); eq( array( strpos( a( $ne )['error'], 'Nouveau titre' ), a( $cw )['error'], IV_Quotes::status()['sheet']['alive'] ), array( 0, '', true ), 'nouveau titre annoncé, les autres tranquilles' );
$r = IV_Sheet::receive( array( array( 'EPA:NEW', 10, 9, 'EUR', $today ) ) ); eq( array( in_array( 'EPA:NEW', $r['codes'], true ), a( $ne )['error'] ), array( true, '' ), 'nouveau titre servi au passage suivant' );
update_option( IV_Store::opt( 'sheet_push' ), array( 'at' => time() - 5 * HOUR_IN_SECONDS, 'n' => 1 ) ); old( $cw ); IV_Quotes::refresh(); eq( strpos( a( $cw )['error'], "n'envoie plus" ) > 0, true, 'feuille muette signalée' );
$j2 = IV_Sheet::script( true ); eq( array( $j2 === $js, $req( array( 'cle' => $key ) ), IV_Sheet::last()['at'] ), array( false, false, 0 ), "accès coupé pour l'ancien script" ); eq( strpos( wp_json_encode( IV_Store::dump() ), get_option( IV_Store::opt( 'sheet_key' ) ) ), false, 'clé absente des sauvegardes' ); eq( strpos( wp_json_encode( IV_Quotes::status() ), get_option( IV_Store::opt( 'sheet_key' ) ) ), false, 'clé absente des données de la page' );
IV_Store::delete_asset( $ne ); delete_option( IV_Store::opt( 'sheet_key' ) ); delete_option( IV_Store::opt( 'sheet_push' ) );
IV_Store::delete_asset( $ri ); IV_Store::delete_asset( $ab );

// Alpha Vantage et devises
$csv = "KEY,TIME_PERIOD,OBS_VALUE\r\nX,2025-12-31,1.10\r\nX,2026-01-09,1.25\r\nX,$today,1.20\r\n";
$ibm = IV_Store::save_asset( array( 'name' => 'IBM', 'class' => 'action', 'provider' => 'alphavantage', 'symbol' => 'IBM', 'currency' => 'USD' ) );
$NET = array( 'ecb.europa.eu' => $csv ); $oi = IV_Store::save_op( array( 'asset_id' => $ibm, 'account' => $cto, 'type' => 'achat', 'date' => '2026-01-10', 'qty' => '2', 'price' => '250', 'currency' => 'USD' ) );
$o = IV_Store::row( 'ops', $oi, 'x' ); eq( array( (float) $o['fx'], $o['amount_cents'] ), array( 1.25, '40000' ), 'dollars convertis au taux BCE du jour' );
$NET = array(); raises( function () use ( $ibm, $cto ) { IV_Store::save_op( array( 'asset_id' => $ibm, 'account' => $cto, 'type' => 'achat', 'date' => '2024-01-10', 'qty' => '2', 'price' => '250', 'currency' => 'USD' ) ); }, 'taux introuvable', 'taux de change' );
IV_Store::save_key( 'alphavantage', 'CLETEST12345' );
eq( strpos( (string) get_option( IV_Store::opt( 'keys' ) ), 'CLETEST' ), false, 'clé chiffrée dans la base' ); eq( IV_Store::keys()['alphavantage'], 'CLETEST12345', 'clé relue' );
$NET = array( 'ecb.europa.eu' => $csv, 'GLOBAL_QUOTE' => array( 'Global Quote' => array( '05. price' => '300.00', '07. latest trading day' => $today, '08. previous close' => '290.00' ) ), 'MONTHLY_ADJUSTED' => array( 'Monthly Adjusted Time Series' => array( '2026-01-30' => array( '4. close' => '260.0', '5. adjusted close' => '250.0' ), $today => array( '4. close' => '300.0', '5. adjusted close' => '300.0' ) ) ) );
IV_Quotes::refresh(); eq( array( (float) a( $ibm )['price'], (float) a( $ibm )['prev_price'] ), array( 300.0, 290.0 ), 'cours IBM' );
eq( (float) IV_Store::rows( 'SELECT close+0 c FROM ' . IV_Store::t( 'prices' ) . " WHERE asset_id=%d AND date='2026-01-30'", array( $ibm ) )[0]['c'], 260.0, 'historique non ajusté pour une position' );
eq( IV_Quotes::av_used(), 2, 'appels comptés' );
$NET = array( 'alphavantage' => array( 'Information' => 'We have detected your API key as CLETEST12345 and our rate limit is 25 requests per day' ) ); old( $ibm ); IV_Quotes::refresh();
eq( array( (float) a( $ibm )['price'], strpos( wp_json_encode( IV_Store::all() ), 'CLETEST' ), IV_Quotes::av_used() ), array( 300.0, false, 24 ), 'limite atteinte : cours gardé, clé jamais recopiée' );
$c = count( $LOG ); old( $ibm ); IV_Quotes::refresh(); eq( count( array_filter( array_slice( $LOG, $c ), function ( $x ) { return false !== strpos( $x[0], 'alphavantage' ); } ) ), 0, "plus d'appel après la limite" );
eq( strpos( wp_json_encode( IV_Quotes::status() ), 'CLETEST' ), false, 'statut sans clé' );
// repères
delete_option( IV_Store::opt( 'av_budget' ) ); IV_Store::save_settings( array( 'indexes' => array( 'SPY', 'zzz' ) ) );
$spy = (int) IV_Store::rows( 'SELECT id FROM ' . IV_Store::t( 'assets' ) . ' WHERE watch=1' )[0]['id'];
$NET = array( 'ecb.europa.eu' => $csv, 'MONTHLY_ADJUSTED' => array( 'Monthly Adjusted Time Series' => array( '2026-01-30' => array( '4. close' => '260.0', '5. adjusted close' => '250.0' ), $today => array( '4. close' => '300.0', '5. adjusted close' => '300.0' ) ) ) ); IV_Quotes::refresh();
eq( array( (float) a( $spy )['price'], (float) IV_Store::rows( 'SELECT close+0 c FROM ' . IV_Store::t( 'prices' ) . " WHERE asset_id=%d AND date='2026-01-30'", array( $spy ) )[0]['c'] ), array( 300.0, 250.0 ), 'repère : cours ajustés des dividendes' );
// recherche
$NET = array( 'twelvedata' => array( 'data' => array( array( 'symbol' => 'CW8', 'instrument_name' => 'Monde', 'exchange' => 'MTA', 'mic_code' => 'XMIL', 'instrument_type' => 'ETF', 'country' => 'Italy', 'currency' => 'EUR' ), array( 'symbol' => 'CW8', 'instrument_name' => 'Monde', 'exchange' => 'Euronext', 'mic_code' => 'XPAR', 'instrument_type' => 'ETF', 'country' => 'France', 'currency' => 'EUR' ), array( 'symbol' => 'TSCO', 'instrument_name' => 'Tesco', 'exchange' => 'LSE', 'mic_code' => 'XLON', 'instrument_type' => 'Common Stock', 'country' => 'UK', 'currency' => 'GBp' ), array( 'symbol' => 'IBM', 'instrument_name' => 'IBM', 'exchange' => 'NYSE', 'mic_code' => 'XNYS', 'instrument_type' => 'Common Stock', 'country' => 'US', 'currency' => 'USD' ) ) ) );
$s = IV_Quotes::search( 'cw8', 'bourse' ); eq( array_map( function ( $x ) { return array( $x['provider'], $x['symbol'], $x['currency'] ); }, $s ), array( array( 'gsheet', 'EPA:CW8', 'EUR' ), array( 'gsheet', 'BIT:CW8', 'EUR' ), array( 'alphavantage', 'TSCO.LON', 'GBX' ), array( 'alphavantage', 'IBM', 'USD' ) ), 'Paris en premier, source adaptée' );
$NET = array( 'ecb.europa.eu' => str_replace( array( '1.10', '1.25', '1.20' ), '0.85', $csv ) ); eq( IV_Quotes::fx_on( 'GBX', '2026-01-10' ), 85.0, 'pence britanniques' );

// tableau : export puis import
IV_Store::save_asset( array( 'name' => '=2+2;"x"', 'class' => 'epargne' ) ); $evil = (int) IV_Store::rows( 'SELECT MAX(id) i FROM ' . IV_Store::t( 'assets' ) )[0]['i'];
IV_Store::save_op( array( 'asset_id' => $evil, 'account' => 'new:livret', 'type' => 'versement', 'date' => '2026-01-01', 'amount_cents' => 1234 ) );
$out = IV_Api::csv(); eq( strpos( $out, '"\'=2+2;""x"""' ) !== false, true, 'formule neutralisée' );
$NET = array( 'ecb.europa.eu' => $csv ); $rows = IV_Api::parse_csv( $out ); $nb = count( IV_Store::all()['ops'] );
eq( IV_Api::import_rows( $rows, true ), array( 'count' => 0, 'duplicates' => $nb, 'errors' => array(), 'applied' => true ), 'réimporter son export : aucun doublon' );
$ops = array_map( function ( $o ) { unset( $o['id'], $o['asset_id'], $o['account_id'] ); return $o; }, IV_Store::all()['ops'] ); $dump = json_decode( wp_json_encode( IV_Store::dump() ), true );
foreach ( array( 'ops', 'assets', 'accounts', 'prices' ) as $t ) { IV_Store::run( 'DELETE FROM ' . IV_Store::t( $t ) ); }
$p = IV_Api::import_rows( $rows, false ); eq( array( $p['count'], $p['applied'], count( IV_Store::all()['ops'] ), count( IV_Store::all()['assets'] ) ), array( $nb, false, 0, 0 ), 'aperçu : rien écrit' );
IV_Api::import_rows( $rows, true ); $back = array_map( function ( $o ) { unset( $o['id'], $o['asset_id'], $o['account_id'] ); return $o; }, IV_Store::all()['ops'] );
$k = function ( $x ) { sort( $x ); return $x; }; eq( $k( array_map( 'wp_json_encode', $back ) ), $k( array_map( 'wp_json_encode', $ops ) ), 'export puis import : mêmes opérations' );
$mine = "Date;Type;Compte;Support;Catégorie;Quantité;Montant en euros\r\n05/03/2026;Achat;PEA;Action Test;Actions;4;1 000,00\r\n06/03/2026;Vente;PEA;Action Test;Actions;5;900\r\n"; $p = IV_Api::import_rows( IV_Api::parse_csv( mb_convert_encoding( $mine, 'Windows-1252', 'UTF-8' ) ), true );
eq( array( $p['applied'], count( $p['errors'] ), $p['errors'][0]['line'] ), array( false, 1, 3 ), 'une erreur annule tout et donne la ligne' ); eq( count( IV_Store::rows( 'SELECT id FROM ' . IV_Store::t( 'assets' ) . " WHERE name='Action Test'" ) ), 0, 'rien ne reste' );
raises( function () { IV_Api::parse_csv( "a;b\n1;2" ); }, 'fichier sans rapport', 'manque' );
// sauvegarde
IV_Store::restore( $dump ); $d2 = json_decode( wp_json_encode( IV_Store::dump() ), true ); unset( $dump['date'], $d2['date'] ); eq( $d2 == $dump, true, 'sauvegarde puis restauration à l\'identique' );
eq( strpos( wp_json_encode( $d2 ), 'CLETEST' ), false, 'sauvegarde sans clé' );
$bad = $dump; $bad['ops'][0]['type'] = 'vente'; $bad['ops'][0]['date'] = '2000-01-01'; $x = count( IV_Store::all()['ops'] ); raises( function () use ( $bad ) { IV_Store::restore( $bad ); }, 'sauvegarde incohérente' ); eq( count( IV_Store::all()['ops'] ), $x, 'données intactes' );
$v1 = $dump; unset( $v1['plans'] ); $v1['schema'] = 1; foreach ( $v1['assets'] as &$r1 ) { if ( ! $r1['watch'] ) { $r1['plan_cents'] = '4200'; $r1['plan_since'] = '2026-12'; break; } } unset( $r1 ); IV_Store::restore( $v1 ); eq( array_column( IV_Store::all()['plans'], 'amount_cents' ), array( 4200 ), 'sauvegarde de la version 1.0 convertie' ); IV_Store::restore( $dump );
raises( function () { IV_Store::restore( array( 'app' => 'aurea-revenus' ) ); }, "sauvegarde d'une autre application" );
raises( function () { IV_Store::save_settings( array( 'rates' => array( 'bourse' => 500 ) ) ); }, 'rendement absurde' );
IV_Store::save_settings( array( 'monthly' => array( 'bourse' => 5000, 'crypto' => '' ), 'loan_count' => 'capital' ) ); eq( array( wp_json_encode( IV_Store::settings()['monthly'] ), IV_Store::settings()['loan_count'] ), array( '{"bourse":5000}', 'capital' ), 'réglages' );
IV_Store::delete_loan( $l1 ); eq( count( IV_Store::all()['repays'] ), 1, 'emprunt supprimé avec ses remboursements' );
// repères : frais, pays, secteurs, dividendes
$f = function ( $x ) { return IV_Reference::find( $x + array( 'name' => '', 'symbol' => '', 'ticker' => '', 'class' => 'etf', 'currency' => 'EUR' ) ); };
$r = $f( array( 'name' => 'Amundi MSCI World', 'ticker' => 'CW8', 'symbol' => 'EPA:CW8' ) ); eq( array( $r['fee'], isset( $r['countries']['us'], $r['sectors']['tech'] ), $r['divs'], $r['alt']['fee'] < $r['fee'] ), array( 0.38, true, null, true ), 'fonds reconnu par son code' );
$r = $f( array( 'name' => 'Fonds jamais vu', 'ticker' => 'ZZZZ9' ) ); eq( array( $r['fee'], $r['countries'], $r['sectors'], $r['alt'] ?? null ), array( null, array(), array(), null ), 'fonds inconnu : rien d\'inventé' );
$r = $f( array( 'name' => 'Société inconnue', 'class' => 'action', 'ticker' => 'ZZZZ9', 'symbol' => 'EPA:ZZZZ9' ) ); eq( $r['divs'], null, 'action inconnue : dividende inconnu, pas zéro' );
foreach ( array( 'WORLD' => IV_Reference::INDEXES ) as $x ) { foreach ( $x as $k => $i ) { foreach ( array( 'countries', 'sectors' ) as $w ) { if ( ! empty( $i[ $w ] ) ) { $t = array_sum( $i[ $w ] ); eq( $t > 98 && $t < 102, true, "indice $k, $w : total de $t %" ); } } } }
$id = IV_Store::save_asset( array( 'name' => 'Fonds Exemple', 'class' => 'etf', 'provider' => 'manuel', 'currency' => 'EUR' ) );
IV_Store::save_settings( array( 'ref' => array( 'id' => $id, 'fee' => '0.45', 'country' => 'fr', 'sector' => '', 'div' => '3', 'months' => array( 6, 12, 12 ) ) ) );
$r = IV_Reference::all( IV_Store::all()['assets'], (array) IV_Store::settings()['refs'] )[ $id ]; eq( array( $r['fee'], (array) $r['countries'], (array) $r['divs'], $r['mine'] ), array( 0.45, array( 'fr' => 100 ), array( 6 => 1.5, 12 => 1.5 ), array( 'fee', 'country', 'divs' ) ), 'correction à la main, dividende réparti sur ses mois' );
IV_Store::save_settings( array( 'ref' => array( 'id' => $id, 'div' => '0' ) ) ); eq( ( (array) IV_Store::settings()['refs'] )[ $id ], array( 'divs' => array() ), 'zéro veut dire pas de dividende' );
IV_Store::save_settings( array( 'ref' => array( 'id' => $id, 'fee' => '', 'div' => '' ) ) ); eq( isset( ( (array) IV_Store::settings()['refs'] )[ $id ] ), false, 'tout vide : retour aux repères automatiques' );
raises( function () use ( $id ) { IV_Store::save_settings( array( 'ref' => array( 'id' => $id, 'fee' => '45' ) ) ); }, 'frais absurdes' ); raises( function () use ( $id ) { IV_Store::save_settings( array( 'ref' => array( 'id' => $id, 'div' => '2', 'months' => array() ) ) ); }, 'dividende sans mois', 'mois' );
// frais de compte, cible, seuil
$ac = (int) IV_Store::all()['accounts'][0]['id']; IV_Store::save_settings( array( 'account_fees' => array( $ac => '0.6' ) ) ); eq( ( (array) IV_Store::settings()['account_fees'] )[ $ac ], 0.6, 'frais du compte' ); IV_Store::save_settings( array( 'account_fees' => array( $ac => null ) ) ); eq( (array) IV_Store::settings()['account_fees'], array(), 'frais du compte retirés' );
IV_Store::save_settings( array( 'target' => array( 'by' => 'group', 'goals' => array( 'bourse' => '70', 'crypto' => '30', 'epargne' => '0' ) ) ) ); $t = (array) IV_Store::settings()['target']; eq( array( $t['by'], array_sum( (array) $t['goals'] ) ), array( 'group', 100.0 ), 'répartition cible' );
raises( function () { IV_Store::save_settings( array( 'target' => array( 'by' => 'group', 'goals' => array( 'bourse' => 70 ) ) ) ); }, 'cible qui ne fait pas 100', '100' ); IV_Store::save_settings( array( 'target' => array( 'goals' => array() ) ) ); eq( (array) IV_Store::settings()['target'], array(), 'cible retirée' );
IV_Store::save_settings( array( 'alert_pct' => '7.5' ) ); eq( IV_Store::settings()['alert_pct'], 7.5, "seuil d'alerte" ); raises( function () { IV_Store::save_settings( array( 'alert_pct' => '0' ) ); }, 'seuil nul' );
// alertes : une ligne détenue qui bouge fort, sans aucun montant dans le message
IV_Store::save_op( array( 'asset_id' => $id, 'account' => $ac, 'type' => 'achat', 'date' => $today, 'qty' => '3', 'price' => '100' ) );
IV_Store::run( 'UPDATE ' . IV_Store::t( 'assets' ) . ' SET price=110, prev_price=100, price_date=%s WHERE id=%d', array( $today, $id ) );
$al = array_values( array_filter( IV_Alerts::all(), function ( $x ) use ( $id ) { return 0 === strpos( $x['key'], "cours:$id:" ); } ) ); eq( array( count( $al ), $al[0]['title'] ?? '', $al[0]['hash'] ?? '' ), array( 1, 'Fonds Exemple en forte hausse', "#/support?id=$id" ), 'forte variation signalée' ); eq( (bool) preg_match( '/€|330|300/', $al[0]['body'] ?? '' ), false, 'aucun montant personnel dans une notification' );
IV_Store::save_settings( array( 'alert_pct' => '15' ) ); eq( count( array_filter( IV_Alerts::all(), function ( $x ) use ( $id ) { return 0 === strpos( $x['key'], "cours:$id:" ); } ) ), 0, 'sous le seuil : silence' );
// annuler : tout revient exactement comme avant
$photo = function () { $d = IV_Store::dump(); unset( $d['date'] ); return wp_json_encode( $d ); };
wp_set_current_user( (int) get_users( array( 'role' => 'administrator', 'number' => 1, 'fields' => 'ID' ) )[0] ); rest_get_server(); do_action( 'rest_api_init' );
$call = function ( $m, $p, $b = array() ) { $q = new WP_REST_Request( $m, '/' . ( '/undo' === $p ? 'aurea-socle-' . IV_Socle::$c['slug'] . '/v1' : IV_Api::NS ) . $p ); $q->set_header( 'content-type', 'application/json' ); $q->set_body( wp_json_encode( $b ) ); return rest_do_request( $q ); };
$oid = (int) IV_Store::rows( 'SELECT id FROM ' . IV_Store::t( 'ops' ) . ' WHERE asset_id=%d', array( $id ) )[0]['id'];
foreach ( array( 'suppression d\'une opération' => array( 'DELETE', "/ops/$oid" ), 'modification' => array( 'PUT', "/ops/$oid", array( 'asset_id' => $id, 'account' => $ac, 'type' => 'achat', 'date' => $today, 'qty' => '9', 'price' => '100' ) ), 'suppression d\'un support et de ses opérations' => array( 'DELETE', "/assets/$id" ) ) as $k => $x ) {
	$was = $photo(); $res = $call( $x[0], $x[1], $x[2] ?? array() ); $tok = $res->get_headers()[ IV_Undo::HEAD ] ?? ''; eq( array( $res->get_status(), '' !== $tok, $photo() !== $was ), array( 200, true, true ), "$k : jeton d'annulation" );
	if ( $tok ) { $u = $call( 'POST', '/undo', array( 'tokens' => array( $tok ) ) ); eq( array( $u->get_status(), $photo() === $was ), array( 200, true ), "$k : annulée à l'identique" ); eq( $call( 'POST', '/undo', array( 'tokens' => array( $tok ) ) )->get_status() >= 400, true, "$k : ne s'annule qu'une fois" ); }
}
clean();
echo ( $n - $ko ) . " réussis, $ko échoués\n";
exit( $ko ? 1 : 0 );
