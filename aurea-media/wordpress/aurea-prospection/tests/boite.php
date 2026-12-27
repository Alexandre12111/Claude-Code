<?php
/** WP_LOAD=/chemin/wp-load.php php tests/boite.php : lecture complète d'une boîte fictive servie par tests/faux-imap.py. Rien ne sort de la machine. */
define( 'PX_TEST_PREFIX', 'pxboite_' );
$_SERVER['HTTP_HOST'] = 'localhost'; $_SERVER['REQUEST_URI'] = '/';
require getenv( 'WP_LOAD' );
if ( ! class_exists( 'PX_Store' ) ) { require dirname( __DIR__ ) . '/aurea-prospection.php'; }
$n = 0; $ko = 0;
function eq( $a, $b, $m ) { global $n, $ko; $n++; if ( $a !== $b ) { $ko++; echo "KO $m : " . json_encode( $a ) . ' au lieu de ' . json_encode( $b ) . "\n"; } }
function clean() { global $wpdb; foreach ( PX_Store::TABLES as $t ) { $wpdb->query( 'DROP TABLE IF EXISTS ' . PX_Store::t( $t ) ); } $wpdb->query( "DELETE FROM $wpdb->options WHERE option_name LIKE 'pxboite\\_%'" ); wp_cache_flush(); }
add_filter( 'px_hotes', function () { return array( '127.0.0.1' ); } ); add_filter( 'px_tls', function () { return array( 'verify_peer' => false, 'verify_peer_name' => false ); } ); if ( ! function_exists( 'px_dns_essai' ) ) { function px_dns_essai( $n, $t ) { return null; } } add_filter( 'pre_http_request', function () { return new WP_Error( 'x', 'bloqué' ); } );
$dir = sys_get_temp_dir() . '/pxboite' . getmypid(); mkdir( $dir ); $port = 20000 + getmypid() % 20000; $json = "$dir/m.json"; $pem = "$dir/c.pem";
exec( 'openssl req -x509 -newkey rsa:2048 -nodes -days 2 -subj /CN=localhost -keyout ' . escapeshellarg( "$dir/k.pem" ) . ' -out ' . escapeshellarg( "$dir/x.pem" ) . ' 2>/dev/null' ); file_put_contents( $pem, file_get_contents( "$dir/k.pem" ) . file_get_contents( "$dir/x.pem" ) );
$box = array( 'INBOX' => array(), 'Sent' => array(), 'Spam' => array() );
$put = function ( string $f, int $at, array $h, string $body ) use ( &$box, $json ) { $r = ''; foreach ( $h as $k => $v ) { $r .= "$k: $v\r\n"; } $box[ $f ][] = array( 'at' => $at, 'raw' => $r . 'Date: ' . gmdate( 'r', $at ) . "\r\n\r\n" . str_replace( "\n", "\r\n", $body ) ); file_put_contents( $json, json_encode( $box ) ); };
file_put_contents( $json, json_encode( $box ) ); $srv = proc_open( array( 'python3', '-I', __DIR__ . '/faux-imap.py', (string) $port, $pem, $json ), array( 2 => array( 'file', "$dir/err", 'w' ) ), $pipes ); usleep( 700000 );
clean(); PX_Store::install(); $t = time(); $l = function ( $x ) { return PX_Store::local( $x ); }; $H = HOUR_IN_SECONDS;
$rows = array(); foreach ( range( 1, 5 ) as $i ) { $rows[] = array( 'code' => "0$i", 'name' => "Atelier fictif $i", 'email' => "contact@fictif$i.fr", 'site' => "https://fictif$i.fr", 'subject' => "Un prototype $i", 'body' => 'Bonjour', 'online' => 1, 'planned_at' => $l( $t - 20 * $H ) ); }
PX_Store::import( array( 'app' => 'aurea-prospection', 'version' => 1, 'prospects' => $rows ), true );
$by = function ( $c ) { return array_column( PX_Store::all()['prospects'], null, 'code' )[ $c ]; };
PX_Store::act( (int) $by( '01' )['id'], 'programme' );
foreach ( range( 1, 4 ) as $i ) { $put( 'Sent', $t - 20 * $H, array( 'From' => 'Moi <moi@exemple.fr>', 'To' => "Contact <contact@fictif$i.fr>", 'Subject' => "Un prototype $i", 'Message-ID' => "<envoi$i@exemple.fr>" ), 'Bonjour' ); }
$put( 'Sent', $t - 9 * $H, array( 'From' => 'moi@exemple.fr', 'To' => 'ami@ailleurs-fictif.fr', 'Subject' => 'Personnel', 'Message-ID' => '<perso@exemple.fr>' ), 'Rien à voir' );
$put( 'INBOX', $t - 5 * $H, array( 'From' => 'Direction <direction@fictif1.fr>', 'To' => 'moi@exemple.fr', 'Subject' => 'Re: Un prototype 1', 'Message-ID' => '<r1@fictif1.fr>', 'In-Reply-To' => '<envoi1@exemple.fr>' ), "Bonjour, cela nous intéresse, rappelez moi.\n\n> Bonjour" );
$put( 'Spam', $t - 4 * $H, array( 'From' => 'contact@fictif2.fr', 'To' => 'moi@exemple.fr', 'Subject' => 'Re: Un prototype 2', 'Message-ID' => '<r2@fictif2.fr>', 'In-Reply-To' => '<envoi2@exemple.fr>' ), "Merci de ne plus m'écrire." );
$put( 'INBOX', $t - 19 * $H, array( 'From' => 'Mail Delivery System <mailer-daemon@exemple.fr>', 'To' => 'moi@exemple.fr', 'Subject' => 'Undelivered Mail Returned to Sender', 'Message-ID' => '<b3@exemple.fr>', 'Content-Type' => 'multipart/report; report-type=delivery-status; boundary="x"' ), "--x\nContent-Type: text/plain\n\n<contact@fictif3.fr>: 550 5.1.1 User unknown\n--x\nContent-Type: message/delivery-status\n\nReporting-MTA: dns; exemple.fr\n\nFinal-Recipient: rfc822; contact@fictif3.fr\nAction: failed\nStatus: 5.1.1\nDiagnostic-Code: smtp; 550 5.1.1 User unknown\n--x\nContent-Type: text/rfc822-headers\n\nMessage-ID: <envoi3@exemple.fr>\nTo: contact@fictif3.fr\n--x--\n" );
$put( 'INBOX', $t - 3 * $H, array( 'From' => 'lettre@boutique-fictive.fr', 'To' => 'moi@exemple.fr', 'Subject' => 'Soldes', 'Message-ID' => '<pub@boutique-fictive.fr>' ), 'Publicité' );
try { PX_Store::save_box( array( 'user' => 'moi@exemple.fr', 'host' => '127.0.0.1', 'port' => $port, 'kind' => 'travail', 'password' => 'secret-fictif' ) );
	$r = PX_Sync::run( 20 ); eq( $r['errors'], array(), 'boîte lue sans erreur' ); eq( array( $r['new']['envoi'], $r['new']['reponse'], $r['new']['rebond'] ), array( 4, 2, 1 ), 'envois, réponses et rebond comptés' );
	eq( array( $by( '01' )['sent_by'], $by( '01' )['stage'], $by( '05' )['sent_at'] ), array( 'boite', 'repondu', null ), 'envoi programmé reconnu, réponse à confirmer' );
	eq( array( (bool) $by( '02' )['refused_at'], $by( '02' )['stage'] ), array( true, 'perdu' ), 'refus trouvé dans les indésirables' ); eq( array( $by( '03' )['bounce'], $by( '03' )['bounce_why'] ), array( 'hard', 'adresse' ), 'adresse inconnue' );
	eq( $by( '04' )['stage'], '', 'aucune réponse inventée' ); eq( strpos( wp_json_encode( PX_Store::all() ), 'Personnel' ), false, 'un mail personnel est ignoré' );
	eq( array_sum( PX_Sync::run( 20 )['new'] ), 0, 'seconde lecture : rien en double' );
	PX_Store::save_prospect( (int) $by( '03' )['id'], array( 'email' => 'accueil@fictif3.fr' ) ); $put( 'Sent', $t - $H, array( 'From' => 'moi@exemple.fr', 'To' => 'accueil@fictif3.fr', 'Subject' => 'Un prototype 3', 'Message-ID' => '<envoi3b@exemple.fr>' ), 'Bonjour' );
	eq( PX_Sync::run( 20 )['new']['envoi'], 1, 'second envoi reconnu' ); eq( array( $by( '03' )['sent_at'], $by( '03' )['bounce'] ), array( $l( $t - $H ), '' ), 'adresse corrigée : envoi à jour' );
	$b = PX_Store::boxes()[0]; PX_Store::save_box( array( 'password' => 'faux' ), $b['id'] ); eq( strpos( implode( PX_Sync::run( 20 )['errors'] ), 'refusé' ) !== false, true, 'mauvais mot de passe expliqué' );
	eq( (string) file_get_contents( "$dir/err" ), '', "aucune commande d'écriture envoyée à la boîte" );
} catch ( Throwable $e ) { $ko++; echo 'ARRÊT ' . $e->getMessage() . ' ligne ' . $e->getLine() . "\n"; }
proc_terminate( $srv ); clean(); array_map( 'unlink', glob( "$dir/*" ) ); rmdir( $dir ); echo $ko ? "$ko échec(s) sur $n\n" : "$n réussis\n"; exit( $ko ? 1 : 0 );
