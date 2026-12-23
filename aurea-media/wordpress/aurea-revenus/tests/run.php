<?php
/** WP_LOAD=/chemin/wp-load.php php tests/run.php : tables de test séparées, données fictives. */
define( 'RV_TEST_PREFIX', 'rvtest_' );
$_SERVER['HTTP_HOST'] = 'localhost'; $_SERVER['REQUEST_URI'] = '/';
require getenv( 'WP_LOAD' );
if ( ! class_exists( 'RV_Store' ) ) { require dirname( __DIR__ ) . '/aurea-revenus.php'; }
$n = 0; $ko = 0;
function eq( $a, $b, $m ) { global $n, $ko; $n++; if ( $a !== $b ) { $ko++; echo "KO $m : " . json_encode( $a ) . ' au lieu de ' . json_encode( $b ) . "\n"; } }
function raises( $f, $m ) { try { $f(); eq( 'accepté', 'refusé', $m ); } catch ( RV_Error $e ) { eq( 1, 1, $m ); } }
function clean() { global $wpdb; foreach ( array( 'entries', 'months', 'sources' ) as $t ) { $wpdb->query( 'DROP TABLE IF EXISTS ' . RV_Store::t( $t ) ); } foreach ( array( 'schema', 'settings', 'avant_import' ) as $o ) { delete_option( RV_Store::opt( $o ) ); } }
function book( array $sheets ) { // petit classeur xlsx fictif
	$f = tempnam( sys_get_temp_dir(), 'rv' ); $z = new ZipArchive(); $z->open( $f, ZipArchive::OVERWRITE ); $list = $rel = ''; $i = 0;
	foreach ( $sheets as $name => $cells ) {
		$i++; $x = '';
		foreach ( $cells as $ref => $v ) { $x .= is_string( $v ) ? "<c r=\"$ref\" t=\"inlineStr\"><is><t>" . htmlspecialchars( $v ) . '</t></is></c>' : "<c r=\"$ref\"><v>$v</v></c>"; }
		$z->addFromString( "xl/worksheets/sheet$i.xml", "<worksheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\"><sheetData><row>$x</row></sheetData></worksheet>" );
		$list .= "<sheet name=\"$name\" sheetId=\"$i\" r:id=\"r$i\"/>"; $rel .= "<Relationship Id=\"r$i\" Target=\"worksheets/sheet$i.xml\"/>";
	}
	$z->addFromString( 'xl/workbook.xml', "<workbook xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\"><sheets>$list</sheets></workbook>" );
	$z->addFromString( 'xl/_rels/workbook.xml.rels', "<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">$rel</Relationships>" ); $z->close();
	return $f;
}
clean(); RV_Store::install();
$count = function () { return count( RV_Store::all()['entries'] ); };

// saisie
$id = RV_Store::save_entry( array( 'month' => '2026-01', 'source' => 'Baby-Sitting', 'net_cents' => 5000, 'hours_c' => 450 ) );
RV_Store::save_entry( array( 'day' => '2026-02-03', 'month' => '2026-01', 'source' => 'baby sitting', 'net_cents' => 3000 ) );
$a = RV_Store::all();
eq( count( $a['sources'] ), 1, 'orthographes voisines : une seule source' );
eq( array( $a['sources'][0]['category'], $a['entries'][1]['month'] ), array( 'job', '2026-02' ), 'catégorie devinée, mois déduit de la date' );
RV_Store::save_entry( array( 'month' => '2026-01', 'source' => 'Baby-Sitting', 'net_cents' => 6000 ), $id );
eq( RV_Store::all()['entries'][0]['net_cents'], 6000, 'modification' );
foreach ( array( array( 'month' => '2026-13' ), array( 'month' => '2026-01', 'source' => '' ), array( 'month' => '2026-01', 'source' => 'X' ), array( 'day' => '2026-02-31', 'source' => 'X', 'net_cents' => 1 ), array( 'month' => '2026-01', 'source' => 'X', 'net_cents' => 'abc' ), array( 'month' => '2026-01', 'source' => 'X', 'hours_c' => -5 ) ) as $i => $bad ) {
	raises( function () use ( $bad ) { RV_Store::save_entry( $bad ); }, "saisie invalide $i" );
}
// fusion
RV_Store::save_entry( array( 'month' => '2026-01', 'source' => 'Garde', 'net_cents' => 100 ) );
$g = array_values( array_filter( RV_Store::all()['sources'], function ( $s ) { return 'Garde' === $s['name']; } ) )[0]['id'];
eq( RV_Store::save_source( $g, array( 'name' => 'BabySitting' ) )['merged'], true, 'fusion' );
eq( array( $count(), count( array_unique( array_column( RV_Store::all()['entries'], 'source_id' ) ) ) ), array( 3, 1 ), 'fusion sans perte' );
// import
RV_Store::save_month( '2026-01', array( 'invest_pct' => 0, 'threshold_cents' => 0, 'invested_cents' => 4200 ) );
$f = book( array( 'Revenu2026' => array( 'D53' => 'non' ), 'Janvier2026' => array( 'D52' => '💼 Nom', 'D53' => 'Société Test', 'F53' => 2000.5, 'J53' => 20, 'N53' => 140.25, 'F54' => 0, 'N55' => 1.5, 'D56' => 'Villa Beau-Nom', 'F56' => 75, 'D32' => '50%', 'D37' => 4000 ),
	'Fevrier2026' => array( 'D54' => 'Nom', 'D55' => 'Vinted <b>', 'F55' => 12, 'D32' => 0.35 ) ) );
$m = RV_Import::read( $f );
eq( array_keys( $m ), array( '2026-01', '2026-02' ), 'onglets mensuels seulement' );
eq( $m['2026-01'], array( 'lines' => array( array( 'source' => 'Société Test', 'net_cents' => 200050, 'sessions' => 20, 'hours_c' => 14025 ), array( 'source' => 'À préciser', 'net_cents' => 0, 'sessions' => 0, 'hours_c' => 150 ), array( 'source' => 'Villa Beau-Nom', 'net_cents' => 7500, 'sessions' => 0, 'hours_c' => 0 ) ), 'invest_pct' => 50, 'threshold_cents' => 400000 ), 'lecture du mois' );
eq( array( $m['2026-02']['invest_pct'], $m['2026-02']['lines'][0]['net_cents'] ), array( 35, 1200 ), 'tableau décalé et pourcentage numérique' );
$before = RV_Store::all()['entries'];
RV_Import::apply( $m ); RV_Import::apply( $m );
eq( array_column( RV_Store::all()['sources'], 'category', 'name' )['Société Test'], 'salaire', 'salaire reconnu' );
eq( $count(), 4, 'réimporter ne crée pas de doublon' );
eq( RV_Store::all()['months'][0]['invested_cents'], 4200, 'montant réellement investi conservé' );
RV_Import::undo(); eq( $count(), 4, 'annulation du second import' );
raises( function () { RV_Import::undo(); }, 'plus rien à annuler' );
raises( function () { RV_Import::read( __FILE__ ); }, 'fichier non Excel' );
raises( function () { RV_Import::read( book( array( 'Feuille1' => array( 'A1' => 1 ) ) ) ); }, 'classeur sans mois' );
// sauvegarde, export
$d = RV_Store::dump(); $bad = $d; $bad['entries'][] = array( 'month' => 'xx' ) + $d['entries'][0];
raises( function () use ( $bad ) { RV_Store::restore( $bad ); }, 'sauvegarde abîmée' );
eq( $count(), 4, 'données intactes après échec' );
RV_Store::save_entry( array( 'month' => '2026-03', 'source' => '=1+1', 'net_cents' => 1 ) );
eq( false !== strpos( RV_Api::csv(), "\"'=1+1\"" ), true, 'formule neutralisée dans le CSV' );
RV_Store::restore( json_decode( wp_json_encode( $d ), true ) );
eq( array_sum( array_column( RV_Store::all()['entries'], 'net_cents' ) ), array_sum( array_column( $d['entries'], 'net_cents' ) ), 'restauration' );
// revenus récurrents
foreach ( array( '2026-04', '2026-05', '2026-06' ) as $mo ) {
	RV_Store::save_entry( array( 'month' => $mo, 'source' => 'Mon salaire', 'net_cents' => 200000, 'hours_c' => 14000, 'sessions' => 20 ) );
	RV_Store::save_entry( array( 'month' => $mo, 'source' => 'Site abonné', 'net_cents' => 10000 ) );
}
RV_Store::save_entry( array( 'month' => '2026-05', 'source' => 'Emploi ponctuel', 'net_cents' => 9000 ) );
RV_Store::run( 'ALTER TABLE ' . RV_Store::t( 'sources' ) . ' DROP COLUMN recurring_since, DROP COLUMN skips' ); // base de la version 1.0
update_option( RV_Store::opt( 'schema' ), 1 );
RV_Store::maybe_install();
$rec = function () { $o = array(); foreach ( RV_Store::all()['sources'] as $s ) { if ( $s['recurring_since'] ) { $o[ $s['name'] ] = $s['recurring_since'] . '|' . $s['skips']; } } return $o; };
$sid = function ( $n ) { return array_column( RV_Store::all()['sources'], 'id', 'name' )[ $n ]; };
eq( $rec(), array( 'Mon salaire' => '2026-06|' ), 'mise à jour : seul le salaire régulier devient récurrent' );
RV_Store::skip( $sid( 'Mon salaire' ), '2026-07' );
RV_Store::skip( $sid( 'Mon salaire' ), '2026-07' );
RV_Store::save_source( $sid( 'Mon salaire' ), array( 'name' => 'Salaire A' ) );
eq( $rec(), array( 'Salaire A' => '2026-06|2026-07' ), 'renommer conserve la récurrence' );
RV_Store::restore( json_decode( wp_json_encode( RV_Store::dump() ), true ) );
eq( $rec(), array( 'Salaire A' => '2026-06|2026-07' ), 'sauvegarde et restauration' );
RV_Store::save_source( $sid( 'Salaire A' ), array( 'recurring' => false ) );
eq( $rec(), array(), 'désactivation' );
// heures vérifiées
$eid = RV_Store::save_entry( array( 'month' => '2026-08', 'source' => 'Client', 'net_cents' => 100, 'hours_c' => 1500 ) );
$ok  = function () { return array_column( RV_Store::all()['entries'], 'hours_ok', 'month' )['2026-08']; };
eq( $ok(), null, 'nouvelle ligne : pas encore vérifiée' );
RV_Store::confirm_hours( $eid );
eq( $ok(), 1500, 'heures confirmées' );
RV_Store::restore( json_decode( wp_json_encode( RV_Store::dump() ), true ) );
eq( $ok(), 1500, 'confirmation conservée par la sauvegarde' );
$eid = array_column( RV_Store::all()['entries'], 'id', 'month' )['2026-08'];
RV_Store::save_entry( array( 'month' => '2026-08', 'source' => 'Client', 'net_cents' => 100, 'hours_c' => 0 ), $eid );
eq( $ok(), 0, 'aucune heure : confirmé en enregistrant' );
// accès
$r = function ( $u ) { wp_set_current_user( $u ); return rest_do_request( new WP_REST_Request( 'GET', '/aurea-revenus/v1/all' ) )->get_status(); };
eq( array( $r( 0 ), $r( 1 ) ), array( 401, 200 ), 'accès réservé à l\'administrateur' );
clean();
echo $n - $ko, " réussi(s), $ko échec(s)\n"; exit( $ko ? 1 : 0 );
