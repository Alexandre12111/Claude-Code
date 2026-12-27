<?php
/** WP_LOAD=/chemin/wp-load.php php tests/run.php : tables de test séparées, données fictives, aucun accès au réseau. */
define( 'PX_TEST_PREFIX', 'pxtest_' );
$_SERVER['HTTP_HOST'] = 'localhost'; $_SERVER['REQUEST_URI'] = '/';
require getenv( 'WP_LOAD' );
if ( ! class_exists( 'PX_Store' ) ) { require dirname( __DIR__ ) . '/aurea-prospection.php'; }
$n = 0; $ko = 0;
function eq( $a, $b, $m ) { global $n, $ko; $n++; if ( $a !== $b ) { $ko++; echo "KO $m : " . json_encode( $a ) . ' au lieu de ' . json_encode( $b ) . "\n"; } }
function raises( $f, $m ) { try { $f(); eq( 'accepté', 'refusé', $m ); } catch ( PX_Error $e ) { eq( 1, 1, $m ); } }
function clean() { global $wpdb; foreach ( PX_Store::TABLES as $t ) { $wpdb->query( 'DROP TABLE IF EXISTS ' . PX_Store::t( $t ) ); } foreach ( array( 'schema', 'settings', 'stop', 'boxes', 'secrets', 'state', 'dns' ) as $o ) { delete_option( PX_Store::opt( $o ) ); } }
clean(); PX_Store::install();
$day = function ( int $d, string $h = '09:15' ) { return substr( PX_Store::local( time() + $d * DAY_IN_SECONDS ), 0, 10 ) . " $h"; };
$row = function ( int $i, array $x = array() ) use ( $day ) { return $x + array( 'code' => sprintf( '%02d', $i ), 'name' => "Atelier fictif $i", 'email' => "contact@fictif$i.fr", 'site' => "https://fictif$i.fr", 'sector' => 'Artisans', 'city' => 'Lyon', 'mockup' => "https://maquettes-exemple.fr/$i/", 'slug' => (string) $i, 'subject' => "Un prototype pour vous $i", 'body' => "Bonjour,\n\nVoici une idée.", 'online' => 1, 'planned_at' => $day( $i ) ); };
$file = function ( array $rows ) { return array( 'app' => 'aurea-prospection', 'version' => 1, 'prospects' => $rows ); };
$by = function ( string $c ) { return array_column( PX_Store::all()['prospects'], null, 'code' )[ $c ] ?? null; };
$id = function ( string $c ) use ( $by ) { return (int) $by( $c )['id']; };

// import
raises( function () { PX_Store::import( array( 'app' => 'autre', 'prospects' => array() ), true ); }, 'fichier étranger refusé' );
$F = $file( array( $row( 1 ), $row( 2 ), $row( 3, array( 'online' => 0 ) ), $row( 4 ), $row( 5 ) ) );
eq( PX_Store::import( $F, false ), array( 'new' => 5, 'same' => 0, 'skip' => 0, 'kept' => 0 ), "aperçu de l'import" );
eq( count( PX_Store::all()['prospects'] ), 0, "l'aperçu n'écrit rien" );
PX_Store::import( $F, true );
eq( count( PX_Store::all()['prospects'] ), 5, 'cinq prospects importés' );
raises( function () use ( $file, $row ) { PX_Store::import( $file( array( $row( 8 ), $row( 9, array( 'email' => 'pas une adresse' ) ) ) ), true ); }, 'ligne incorrecte' );
eq( count( PX_Store::all()['prospects'] ), 5, "un import en erreur n'écrit rien" );

// programmation dans Gmail
PX_Store::act( $id( '01' ), 'programme' ); eq( (bool) $by( '01' )['sched_at'], true, 'mail noté programmé' );
PX_Store::save_prospect( $id( '01' ), array( 'note' => 'À rappeler' ) ); eq( (bool) $by( '01' )['sched_at'], true, 'une note ne déprogramme pas' );
PX_Store::save_prospect( $id( '01' ), array( 'body' => 'Nouveau texte' ) ); eq( $by( '01' )['sched_at'], null, 'texte changé : à programmer à nouveau' );
PX_Store::act( $id( '01' ), 'programme' ); eq( PX_Store::move( array( $id( '01' ) => $day( 6, '10:30' ), $id( '02' ) => $by( '02' )['planned_at'] ) ), 1, 'une seule date change' );
eq( $by( '01' )['sched_at'], null, 'date changée : à programmer à nouveau' );
eq( array_column( PX_Alerts::soon(), 'code' ), array(), 'muet tant que rien ne reste programmé' );
PX_Store::act( $id( '04' ), 'programme' ); eq( array_column( PX_Alerts::soon(), 'code' ), array( '02' ), 'mail proche sans programmation signalé' );

// corrections à la main gardées à l'import, maquette publiée aussi
PX_Store::save_prospect( $id( '02' ), array( 'email' => 'direction@fictif2.fr', 'phone' => '04 00 00 00 00' ) ); PX_Store::act( $id( '03' ), 'enligne' );
$r = PX_Store::import( $F, true ); eq( array( $r['new'], $r['same'], $r['kept'] ), array( 0, 5, 2 ), 'second import' );
eq( array( $by( '02' )['email'], $by( '02' )['phone'], (int) $by( '03' )['online'], PX_Store::one( $id( '01' ) )['body'] ), array( 'direction@fictif2.fr', '04 00 00 00 00', 1, 'Nouveau texte' ), 'corrections gardées' );
eq( (bool) $by( '04' )['sched_at'], true, 'import identique : la programmation reste' );

// ajout à la main
$new = PX_Store::create( array( 'name' => 'Maison fictive', 'email' => 'Bonjour@Maison-Fictive.fr', 'site' => 'maison-fictive.fr' ) );
$p = PX_Store::one( $new ); eq( array( $p['code'], $p['email'], $p['site'], (int) $p['online'] ), array( '06', 'bonjour@maison-fictive.fr', 'https://maison-fictive.fr', 1 ), 'fiche ajoutée' );
raises( function () { PX_Store::create( array( 'name' => 'Double', 'email' => 'contact@fictif3.fr' ) ); }, 'adresse déjà connue' );
raises( function () { PX_Store::create( array( 'name' => 'Vide', 'email' => 'non' ) ); }, 'adresse incorrecte' );
raises( function () { PX_Store::create( array( 'name' => '', 'email' => 'a@b-fictif.fr' ) ); }, 'nom obligatoire' );

// envoi, réponse, étapes
PX_Store::act( $id( '03' ), 'envoye', array( 'at' => $day( -10 ) ) );
raises( function () use ( $id ) { PX_Store::save_prospect( $id( '03' ), array( 'body' => 'Autre' ) ); }, 'un mail parti ne change plus' );
raises( function () use ( $id ) { PX_Store::act( $id( '03' ), 'annuler' ); }, 'un mail parti ne se rappelle pas' );
eq( array_column( PX_Alerts::follow(), 'code' ), array( '03' ), 'relance à faire après le délai' );
PX_Store::add_reply( $id( '03' ), array( 'body' => 'Cela nous plaît', 'class' => 'interesse' ) );
eq( array( $by( '03' )['stage'], count( PX_Alerts::follow() ) ), array( 'interesse', 0 ), 'réponse : plus de relance' );
PX_Store::save_prospect( $id( '03' ), array( 'rdv_at' => $day( 1, '14:00' ) ) ); eq( $by( '03' )['stage'], 'rdv', 'une date fait passer au rendez-vous' );
$at = $by( '03' )['stage_at']; eq( (bool) $at, true, "date de l'étape gardée" );

// adresse morte puis corrigée : le mail repart, le premier échec reste compté
PX_Store::act( $id( '05' ), 'envoye', array( 'at' => $day( -3 ) ) ); PX_Store::act( $id( '05' ), 'rebond', array( 'why' => 'adresse' ) );
eq( array( PX_Tests::health()['sent'], PX_Tests::health()['bounced'] ), array( 2, 1 ), 'un rebond sur deux envois' );
PX_Store::save_prospect( $id( '05' ), array( 'email' => 'accueil@fictif5.fr' ) ); $p = $by( '05' );
eq( array( $p['sent_at'], $p['bounce'], $p['planned_at'] ), array( null, '', null ), 'adresse corrigée : à envoyer à nouveau' );
eq( array( PX_Tests::health()['sent'], PX_Tests::health()['bounced'] ), array( 2, 1 ), 'le premier échec reste compté' );

// refus et effacement
PX_Store::act( $id( '04' ), 'refus' ); eq( array( $by( '04' )['stage'], $by( '04' )['sched_at'], (int) $by( '04' )['canceled'] ), array( 'perdu', null, 1 ), 'un refus arrête tout' );
raises( function () use ( $id ) { PX_Store::act( $id( '04' ), 'programme' ); }, 'jamais programmé après un refus' );
$gone = $id( '02' ); PX_Store::forget( $gone ); eq( $by( '02' ), null, 'fiche effacée' );
eq( array( PX_Store::is_stopped( 'Direction@fictif2.fr' ), PX_Store::is_stopped( 'contact@fictif3.fr' ), strpos( json_encode( PX_Store::stopped() ), 'fictif2' ) ), array( true, false, false ), 'empreinte illisible, reconnue' );
eq( PX_Store::rows( 'SELECT id FROM ' . PX_Store::t( 'log' ) . ' WHERE prospect_id=%d', array( $gone ) ), array(), 'historique effacé' );
$r = PX_Store::import( $file( array( $row( 2, array( 'email' => 'direction@fictif2.fr' ) ), $row( 7, array( 'email' => 'contact@fictif3.fr' ) ) ) ), true ); eq( $r['skip'], 2, 'adresse effacée ou en double ignorée' );
raises( function () { PX_Store::create( array( 'name' => 'Retour', 'email' => 'direction@fictif2.fr' ) ); }, 'adresse effacée jamais recréée' );

// sauvegarde
$d = json_decode( wp_json_encode( PX_Store::dump() ), true ); $c = count( PX_Store::all()['prospects'] ); clean(); PX_Store::install(); PX_Store::restore( $d );
eq( array( count( PX_Store::all()['prospects'] ), PX_Store::is_stopped( 'direction@fictif2.fr' ), $by( '03' )['stage_at'] ), array( $c, true, $at ), 'sauvegarde restaurée' );
eq( false !== strpos( wp_json_encode( $d ), 'secret' ), false, 'aucun mot de passe dans la sauvegarde' );
raises( function () { PX_Store::restore( array( 'app' => 'autre' ) ); }, 'sauvegarde étrangère refusée' );

// migration depuis la version 1
global $wpdb; foreach ( array( 'contact', 'phone', 'sched_at', 'stage_at', 'edited' ) as $k ) { $wpdb->query( 'ALTER TABLE ' . PX_Store::t( 'prospects' ) . " DROP COLUMN $k" ); } update_option( PX_Store::opt( 'schema' ), 1 ); PX_Store::maybe_install();
eq( array( count( PX_Store::all()['prospects'] ), $by( '03' )['stage'], $by( '03' )['phone'] ), array( $c, 'rdv', '' ), 'mise à jour depuis la version 1 sans perte' );

// lecture d'une réponse, d'un refus et d'un avis de non remise
foreach ( array( "Bonjour, merci de ne plus m'écrire.", 'Ne nous contactez plus svp', "Bonjour,\nSTOP\nMerci", 'Stop', 'Arrêtez de m’envoyer des mails', 'Veuillez me retirer : supprimez mon adresse' ) as $t ) { eq( PX_Mime::meaning( $t, false ), array( 'refus', true ), "refus reconnu : $t" ); }
foreach ( array( 'interesse' => 'Bonjour, rappelez moi lundi', 'question' => 'Est ce que le site serait à nous ?', 'autre' => 'Bien reçu.' ) as $k => $t ) { eq( PX_Mime::meaning( $t, false )[0], $k, "sens : $t" ); }
eq( PX_Mime::meaning( "On ne s'arrête pas là, contactez nous", false )[0] !== 'refus', true, 'une phrase voisine ne vaut pas refus' );
clean(); echo $ko ? "$ko échec(s) sur $n\n" : "$n réussis\n"; exit( $ko ? 1 : 0 );
