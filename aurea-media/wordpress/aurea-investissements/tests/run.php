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
IV_Store::skip( 'loans', $l1, '2026-03' ); IV_Store::skip( 'loans', $l1, '2026-03' ); eq( IV_Store::row( 'loans', $l1, 'x' )['skips'], '2026-03', 'mois passé' );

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
eq( strpos( a( $cw )['error'], 'Ajoutez le lien' ) === 0, true, 'feuille Google absente : expliqué' );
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
raises( function () { IV_Store::restore( array( 'app' => 'aurea-revenus' ) ); }, "sauvegarde d'une autre application" );
raises( function () { IV_Store::save_settings( array( 'rates' => array( 'bourse' => 500 ) ) ); }, 'rendement absurde' );
IV_Store::save_settings( array( 'monthly' => array( 'bourse' => 5000, 'crypto' => '' ), 'loan_count' => 'capital' ) ); eq( array( wp_json_encode( IV_Store::settings()['monthly'] ), IV_Store::settings()['loan_count'] ), array( '{"bourse":5000}', 'capital' ), 'réglages' );
IV_Store::delete_loan( $l1 ); eq( count( IV_Store::all()['repays'] ), 1, 'emprunt supprimé avec ses remboursements' );
clean();
echo ( $n - $ko ) . " réussis, $ko échoués\n";
exit( $ko ? 1 : 0 );
