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
// réglages de l'impôt : enregistrés à part, sans toucher au reste, et contrôlés
RV_Store::save_settings( array( 'objectif_cents' => 5000000, 'brut_pct' => 130 ) ); $t0 = RV_Store::settings()['tax']; eq( array( $t0['parts'], $t0['rate'], $t0['ok'], $t0['kinds']['salaire'] ), array( 1.0, null, false, 'salaire' ), 'impôt : réglages de départ' );
RV_Store::save_settings( array( 'tax' => array( 'ok' => true, 'parts' => '2.5', 'couple' => true, 'rate' => '7.4', 'after' => false, 'extra_cents' => 1200000, 'kinds' => array( 'freelance' => 'non', 'vente' => 'piege', 'inconnu' => 'non' ), 'rates' => array( 'micro' => array( 'pay' => '22.9' ), 'inconnu' => array( 'pay' => 5 ) ), 'plus' => 4, 'vl' => false ) ) ); $s = RV_Store::settings();
eq( array( $s['objectif_cents'], $s['brut_pct'], $s['tax']['parts'], $s['tax']['couple'], $s['tax']['rate'], $s['tax']['after'], $s['tax']['extra_cents'], $s['tax']['kinds']['freelance'], $s['tax']['kinds']['vente'], isset( $s['tax']['kinds']['inconnu'] ), $s['tax']['rates']['micro'], isset( $s['tax']['rates']['inconnu'] ), $s['tax']['plus'], $s['tax']['vl'] ), array( 5000000, 130, 2.5, true, 7.4, false, 1200000, 'non', 'non', false, array( 'pay' => 22.9, 'cut' => 50.0 ), false, 4.0, false ), 'impôt : réglages enregistrés, valeurs inconnues ignorées' );
foreach ( array( 'parts nulles' => array( 'parts' => 0 ), 'parts bizarres' => array( 'parts' => 1.3 ), 'couple avec une part' => array( 'parts' => 1, 'couple' => true ), 'taux trop haut' => array( 'parts' => 1, 'rate' => 60 ), 'taux de plus de 100' => array( 'parts' => 1, 'rates' => array( 'micro' => array( 'pay' => 230 ) ) ), 'taux négatif' => array( 'parts' => 1, 'rates' => array( 'non' => array( 'cut' => -1 ) ) ), 'taux en lettres' => array( 'parts' => 1, 'plus' => 'dix' ) ) as $k => $x ) { $r = 0; try { RV_Store::save_settings( array( 'tax' => $x ) ); } catch ( RV_Error $e ) { $r = 1; } eq( $r, 1, "impôt : $k refusé" ); }
$dump = json_decode( wp_json_encode( RV_Store::dump() ), true ); RV_Store::save_settings( array( 'tax' => array( 'parts' => 1 ) ) ); RV_Store::restore( $dump ); eq( array( RV_Store::settings()['tax']['parts'], RV_Store::settings()['tax']['rates']['micro']['pay'] ), array( 2.5, 22.9 ), 'impôt : réglages repris par une sauvegarde' );
// qui encaisse chaque revenu : pour la source, avec des exceptions
$k = function () { $a = RV_Store::all(); $src = array_column( $a['sources'], null, 'id' ); $o = array(); foreach ( $a['entries'] as $e ) { if ( in_array( $src[ $e['source_id'] ]['name'], array( 'Site A', 'Site B' ), true ) ) { $o[ $src[ $e['source_id'] ]['name'] . ' ' . $e['month'] . ' ' . $e['net_cents'] ] = RV_Store::kind_of( $e, $src[ $e['source_id'] ], $a['settings']['tax'] ); } } return $o; };
$add = function ( $s, $m, $c, $kind = null ) { return RV_Store::save_entry( array( 'source' => $s, 'category' => 'freelance', 'month' => $m, 'net_cents' => $c, 'tax_kind' => $kind ) ); }; $sid = function ( $n ) { return (int) array_column( RV_Store::all()['sources'], 'id', 'name' )[ $n ]; };
RV_Store::save_settings( array( 'tax' => array( 'parts' => 1 ) ) ); $a1 = $add( 'Site A', '2026-01', 100, 'micro' ); $a2 = $add( 'Site A', '2026-02', 200 ); $a3 = $add( 'Site A', '2026-03', 300, 'societe' ); $a4 = $add( 'Site A', '2025-12', 50, 'non' ); $b1 = $add( 'Site B', '2026-01', 400 );
eq( $k(), array( 'Site A 2025-12 50' => 'non', 'Site A 2026-01 100' => 'micro', 'Site B 2026-01 400' => 'societe', 'Site A 2026-02 200' => 'micro', 'Site A 2026-03 300' => 'societe' ), 'le premier revenu décide pour la source, les autres peuvent différer' );
eq( array_column( RV_Store::all()['sources'], 'tax_kind', 'name' )['Site B'], null, 'sans choix : la source reste à confirmer' );
RV_Store::save_entry( array( 'source' => 'Site A', 'month' => '2026-03', 'net_cents' => 310 ), $a3 ); eq( $k()['Site A 2026-03 310'], 'societe', 'corriger un montant garde le choix' );
RV_Store::set_kinds( array(), array( $a3 => 'micro', $a1 => 'non' ), '2026' ); eq( array( $k()['Site A 2026-03 310'], $k()['Site A 2026-01 100'], $k()['Site A 2026-02 200'] ), array( 'micro', 'non', 'micro' ), 'choix revenu par revenu' );
$dump = json_decode( wp_json_encode( RV_Store::dump() ), true ); $was = $k(); RV_Store::set_kinds( array( $sid( 'Site A' ) => 'societe' ), array(), '2026' );
eq( array( $k()['Site A 2026-01 100'], $k()['Site A 2026-03 310'], $k()['Site A 2025-12 50'] ), array( 'societe', 'societe', 'non' ), 'choix pour la source : toute l\'année suit, l\'année d\'avant ne bouge pas' );
RV_Store::restore( $dump ); eq( $k(), $was, 'sauvegarde : choix repris à l\'identique' ); eq( array_column( RV_Store::all()['sources'], 'tax_kind', 'name' )['Site B'], null, 'sauvegarde : ce qui était à confirmer le reste' );
eq( (bool) preg_match( '/Site A.*;"?Non imposable"?\r/', RV_Api::csv() ), true, 'export : colonne encaissement' );
RV_Import::apply( array( '2026-01' => array( 'invest_pct' => 0, 'threshold_cents' => 0, 'lines' => array( array( 'source' => 'Site A', 'net_cents' => 120, 'sessions' => 0, 'hours_c' => 0 ), array( 'source' => 'Site B', 'net_cents' => 400, 'sessions' => 0, 'hours_c' => 0 ) ) ) ) ); eq( array( $k()['Site A 2026-01 120'], $k()['Site B 2026-01 400'] ), array( 'non', 'societe' ), 'mois réimporté : le choix est gardé' );
RV_Store::save_source( $sid( 'Site B' ), array( 'tax_kind' => 'non', 'year' => '2026' ) ); RV_Store::save_source( $sid( 'Site B' ), array( 'name' => 'Site A' ) ); eq( $k()['Site A 2026-01 400'], 'non', 'fusion : chaque revenu garde son choix' );
foreach ( array( 'valeur inconnue' => array( array( $sid( 'Site A' ) => 'piege' ), array(), '2026' ), 'année absurde' => array( array( $sid( 'Site A' ) => 'micro' ), array(), "20' OR 1" ), 'revenu disparu' => array( array(), array( 999999 => 'micro' ), '2026' ) ) as $n0 => $x ) { $r = 0; $was = $k(); try { RV_Store::set_kinds( ...$x ); } catch ( RV_Error $e ) { $r = 1; } eq( array( $r, $k() === $was ), array( 1, true ), "encaissement : $n0 refusée, rien n'est changé" ); }
// venue de la 1.4 : l'activité choisie par catégorie devient celle de la micro entreprise
$s = RV_Store::settings(); $s['tax']['kinds']['freelance'] = 'bic'; unset( $s['tax']['rates'], $s['tax']['vl'], $s['tax']['plus'] ); update_option( RV_Store::opt( 'settings' ), $s, false ); RV_Store::run( 'ALTER TABLE ' . RV_Store::t( 'entries' ) . ' DROP COLUMN tax_kind' ); RV_Store::run( 'ALTER TABLE ' . RV_Store::t( 'sources' ) . ' DROP COLUMN tax_kind' ); update_option( RV_Store::opt( 'schema' ), 3 ); $c0 = count( RV_Store::rows( 'SELECT id FROM ' . RV_Store::t( 'entries' ) ) );
RV_Store::maybe_install(); $t = RV_Store::settings()['tax']; eq( array( $t['kinds']['freelance'], $t['rates']['micro'], $t['vl'], $t['parts'], count( RV_Store::all()['entries'] ), (int) get_option( RV_Store::opt( 'schema' ) ) ), array( 'micro', array( 'pay' => 23.0, 'cut' => 50.0 ), true, 1.0, $c0, 5 ), 'mise à jour depuis la 1.4 : 23 % pour la micro entreprise' );
// venue de la 1.6 : « En direct » disparaît, ces revenus redeviennent à classer, le reste ne bouge pas
$n1 = RV_Store::save_entry( array( 'source' => 'Client Direct', 'month' => '2026-02', 'net_cents' => 7000 ) ); $n2 = RV_Store::save_entry( array( 'source' => 'Client Micro', 'month' => '2026-02', 'net_cents' => 8000, 'tax_kind' => 'micro' ) ); $e = RV_Store::t( 'entries' ); $so = RV_Store::t( 'sources' );
RV_Store::run( "UPDATE $so SET tax_kind='direct' WHERE name='Client Direct'" ); RV_Store::run( "UPDATE $e SET tax_kind='direct' WHERE id=%d", array( $n1 ) ); $s = RV_Store::settings(); $s['tax']['vl'] = false; $s['tax']['rates']['micro']['pay'] = 24.5; $s['tax']['rates']['direct'] = array( 'pay' => 1, 'cut' => 34 ); $s['tax']['kinds']['autre'] = 'direct'; $s['tax']['rate'] = 6.1; update_option( RV_Store::opt( 'settings' ), $s, false ); update_option( RV_Store::opt( 'schema' ), 4 ); RV_Store::maybe_install(); $t = RV_Store::settings()['tax'];
eq( array( RV_Store::rows( "SELECT COUNT(*) n FROM $e WHERE tax_kind='direct'" )[0]['n'], RV_Store::rows( "SELECT tax_kind FROM $so WHERE name='Client Direct'" )[0]['tax_kind'], RV_Store::rows( "SELECT tax_kind FROM $so WHERE name='Client Micro'" )[0]['tax_kind'] ), array( '0', null, 'micro' ), 'mise à jour depuis la 1.6 : en direct redevient à classer' );
eq( array( $t['vl'], $t['eff'], $t['rates']['micro']['pay'], isset( $t['rates']['direct'] ), $t['kinds']['autre'], $t['rate'], (int) get_option( RV_Store::opt( 'schema' ) ) ), array( true, false, 24.5, false, 'non', 6.1, 5 ), 'versement libératoire activé, votre taux est gardé' );
RV_Store::save_settings( array( 'tax' => array( 'eff' => true, 'vl' => false ) + $t ) ); RV_Store::maybe_install(); $t = RV_Store::settings()['tax']; eq( array( $t['eff'], $t['vl'] ), array( true, false ), 'vos réglages suivants ne sont plus touchés' );
// annuler : tout revient exactement comme avant
wp_set_current_user( (int) get_users( array( 'role' => 'administrator', 'number' => 1, 'fields' => 'ID' ) )[0] ); rest_get_server(); do_action( 'rest_api_init' );
$call = function ( $m, $p, $b = array() ) { $q = new WP_REST_Request( $m, '/' . ( '/undo' === $p ? 'aurea-socle-' . RV_Socle::$c['slug'] . '/v1' : RV_Api::NS ) . $p ); $q->set_header( 'content-type', 'application/json' ); $q->set_body( wp_json_encode( $b ) ); return rest_do_request( $q ); };
$photo = function () { $d = RV_Store::dump(); unset( $d['date'] ); return wp_json_encode( $d ); };
$x1 = RV_Store::save_entry( array( 'source' => 'Client Essai', 'month' => '2026-05', 'net_cents' => 12300 ) ); $x2 = RV_Store::save_entry( array( 'source' => 'Autre Essai', 'month' => '2026-05', 'net_cents' => 4500 ) ); $sid = (int) array_column( RV_Store::all()['sources'], 'id', 'name' )['Client Essai'];
foreach ( array( 'ajout' => array( 'POST', '/entries', array( 'source' => 'Toute nouvelle source', 'month' => '2026-06', 'net_cents' => 100 ) ), 'modification' => array( 'PUT', "/entries/$x1", array( 'source' => 'Client Essai', 'month' => '2026-04', 'net_cents' => 9900 ) ), 'suppression' => array( 'DELETE', "/entries/$x1" ), 'encaissement' => array( 'POST', '/kinds', array( 'year' => '2026', 'sources' => array( $sid => 'micro' ), 'entries' => array( $x2 => 'non' ) ) ), 'fusion de sources' => array( 'PUT', "/sources/$sid", array( 'name' => 'Autre Essai', 'category' => 'freelance' ) ) ) as $k => $a ) {
	$was = $photo(); $res = $call( $a[0], $a[1], $a[2] ?? array() ); $tok = $res->get_headers()[ RV_Undo::HEAD ] ?? ''; eq( array( $res->get_status(), '' !== $tok, $photo() !== $was ), array( 200, true, true ), "$k : jeton d'annulation" );
	$u = $call( 'POST', '/undo', array( 'tokens' => array( $tok ) ) ); eq( array( $u->get_status(), $photo() === $was ), array( 200, true ), "$k : annulé à l'identique" );
}
clean();
echo $n - $ko, " réussi(s), $ko échec(s)\n"; exit( $ko ? 1 : 0 );
