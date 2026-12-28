<?php // Une vidéo, plusieurs réseaux : php groupe.php <dossier WordPress>. Tables à part, réseaux inventés, rien ne sort.
$_SERVER['HTTP_HOST'] = 'localhost:8082';
require $argv[1] . '/wp-load.php';
global $wpdb;
$o = $wpdb->options;
$wpdb->set_prefix( 'essai_' );
$wpdb->query( "DROP TABLE IF EXISTS essai_options" );
$wpdb->query( "CREATE TABLE essai_options LIKE $o" );
wp_cache_flush();
AV_Store::install();
$ok = 0; $ko = 0;
function verifie( $n, $a, $b ) { global $ok, $ko; if ( $a === $b ) { $ok++; } else { $ko++; echo "ÉCHEC $n : " . json_encode( $a, 256 ) . ' au lieu de ' . json_encode( $b, 256 ) . "\n"; } }
$B = array(); $Y = array(); $CH = array( array( 'id' => 'c', 'service' => 'youtube', 'serviceId' => 'UCabcdefghijklmnopqrstuv', 'externalLink' => null ) ); $rss = 200; $lus = array();
add_filter( 'pre_http_request', function ( $r, $a, $u ) {
	global $B, $Y, $CH, $rss, $lus;
	$out = function ( $d, $c = 200 ) { return array( 'headers' => array(), 'body' => is_string( $d ) ? $d : json_encode( $d ), 'response' => array( 'code' => $c, 'message' => '' ), 'cookies' => array(), 'filename' => null ); };
	if ( false !== strpos( $u, 'feeds/videos.xml' ) ) {
		$lus[] = $u;
		$x = '<?xml version="1.0"?><feed xmlns:yt="y"><title>Chaîne</title>';
		foreach ( $Y as $y ) {
			$x .= "<entry><id>yt:video:$y[0]</id><yt:videoId>$y[0]</yt:videoId><title>" . htmlspecialchars( $y[1], ENT_XML1 | ENT_QUOTES ) . '</title><published>' . gmdate( 'c', $y[2] ) . '</published><media:group><media:title>x</media:title><media:description>' . htmlspecialchars( $y[4] ?? '', ENT_XML1 | ENT_QUOTES ) . '</media:description><media:community><media:starRating count="4" average="5.00"/><media:statistics views="' . $y[3] . '"/></media:community></media:group></entry>';
		}
		return $out( 200 === $rss ? "$x</feed>" : 'Not found', $rss );
	}
	if ( false === strpos( $u, 'api.buffer.com' ) ) { return new WP_Error( 'bloque', 'bloqué' ); }
	$q = json_decode( $a['body'], true )['query'];
	if ( strpos( $q, 'organizations' ) ) { return $out( array( 'data' => array( 'account' => array( 'organizations' => array( array( 'id' => 'o', 'name' => 'D' ) ) ) ) ) ); }
	if ( strpos( $q, 'engagementInbox' ) ) { return $out( array( 'data' => array( 'engagementInboxByChannelIds' => array( 'edges' => array() ) ) ) ); }
	if ( strpos( $q, 'channels(' ) ) { return $out( array( 'data' => array( 'channels' => $CH ) ) ); }
	return $out( array( 'data' => array( 'posts' => array( 'edges' => array_map( function ( $n ) { return array( 'node' => $n ); }, $B ), 'pageInfo' => array( 'hasNextPage' => false, 'endCursor' => null ) ) ) ) );
}, 99, 3 );
$now = time();
function b( $id, $svc, $txt, $at, $x = array() ) { return $x + array( 'id' => $id, 'channelId' => $svc, 'channelService' => $svc, 'status' => 'sent', 'dueAt' => gmdate( 'c', $at ), 'sentAt' => gmdate( 'c', $at ), 'externalLink' => null, 'text' => $txt, 'error' => null, 'assets' => array(), 'metrics' => array(), 'metadata' => array() ); }
function meta( $net, $ext, $txt, $at ) { AV_Store::save_post( array( 'net' => $net, 'ext' => $ext, 'url' => '', 'caption' => $txt, 'at' => gmdate( 'Y-m-d H:i:s', $at ), 'status' => 'published' ) ); }
function vide() { global $B, $Y, $rss; $B = array(); $Y = array(); $rss = 200; foreach ( array( 'videos', 'posts', 'days' ) as $t ) { AV_Store::run( 'TRUNCATE ' . AV_Store::t( $t ) ); } delete_option( 'aurea_videos_chaines' ); delete_option( 'aurea_videos_state' ); }
/** Une ligne par vidéo : « réseau:vues, … ». */
function vues() { return array_column( AV_Store::rows( 'SELECT GROUP_CONCAT(CONCAT(net,":",views) ORDER BY net,p.id) g FROM ' . AV_Store::t( 'posts' ) . ' p GROUP BY video_id ORDER BY video_id' ), 'g' ); }
function lire() { return AV_Sync::run( 30 ); }
AV_Store::save_secret( 'buffer', 'cle-de-demonstration' );
$h = $now - 5 * 3600;

vide(); meta( 'instagram', 'i', "Si j'étais plombier, voici mon site", $h ); $Y = array( array( 'AAAAAAAAAAA', "Si j'étais plombier", $h + 7200, 812 ) ); lire();
verifie( 'publiée directement sur YouTube', vues(), array( 'instagram:0,youtube:812' ) );
$Y[0][3] = 900; lire(); verifie( 'vues suivies', vues(), array( 'instagram:0,youtube:900' ) );
$B = array( b( 'y1', 'youtube', "Si j'étais plombier", $h + 7200, array( 'externalLink' => 'https://www.youtube.com/shorts/AAAAAAAAAAA', 'metrics' => array( array( 'type' => 'views', 'value' => 300 ) ) ) ) ); lire();
verifie( 'annoncée ensuite par Buffer, chiffre le plus récent gardé', vues(), array( 'instagram:0,youtube:900' ) );

vide(); meta( 'instagram', 'i', "Si j'étais plombier, voici", $h ); $B = array( b( 'y0', 'youtube', "Si j'étais plombier", $h, array( 'status' => 'error', 'sentAt' => null, 'error' => array( 'message' => 'refusée' ) ) ), b( 'y1', 'youtube', "Si j'étais plombier", $h + 3600, array( 'externalLink' => 'https://youtu.be/BBBBBBBBBBB' ) ) ); $Y = array( array( 'BBBBBBBBBBB', "Si j'étais plombier", $h + 3600, 45 ) ); lire();
verifie( 'refusée puis republiée', vues(), array( 'instagram:0,youtube:0,youtube:45' ) );
verifie( 'le refus réparé n\'est plus montré', count( AV_Store::all()['posts'] ), 2 );

vide(); meta( 'instagram', 'i', "Si j'étais plombier à Paris, voici", $h ); $B = array( b( 't', 'tiktok', "Si j'étais plombier, voici", $h + 4000 ), b( 'y', 'youtube', "Si j'étais plombiers", $h + 9000 ) ); lire();
verifie( 'nom voisin', vues(), array( 'instagram:0,tiktok:0,youtube:0' ) );

vide(); meta( 'instagram', 'i', "Ton site vitrine ne ramène aucun client ?\nVoici", $h ); $Y = array( array( 'CCCCCCCCCCC', '3 erreurs qui font fuir', $h + 5400, 77 ) ); lire();
verifie( 'titre différent, même moment', vues(), array( 'instagram:0,youtube:77' ) );

vide(); meta( 'instagram', 'i', "Si j'étais plombier, voici", $h ); $Y = array( array( 'CCCCCCCCCCC', "Si j'étais fleuriste", $h + 60, 77 ) ); lire();
verifie( 'deux métiers restent à part', vues(), array( 'instagram:0', 'youtube:77' ) );

vide(); meta( 'instagram', 'i', 'Première idée du matin', $h ); meta( 'facebook', 'f', 'Rien à voir du tout ici', $h + 6000 ); $n = count( vues() );
verifie( 'même moment, réseaux différents, un seul choix possible', $n, 1 );

vide(); foreach ( array( 'videos' => array( array( 1, 't:a', 'A' ), array( 2, 't:b', 'B' ), array( 3, 't:c', 'C' ) ) ) as $l ) { foreach ( $l as $v ) { AV_Store::run( 'INSERT INTO ' . AV_Store::t( 'videos' ) . ' (id,skey,title) VALUES (%d,%s,%s)', $v ); } }
$ins = function ( $v, $net, $ext, $txt, $at, $views = 5 ) { AV_Store::run( 'INSERT INTO ' . AV_Store::t( 'posts' ) . " (video_id,net,ext,url,thumb,caption,at,status,error,extra,views) VALUES (%d,%s,%s,'','',%s,%s,'published','','{}',%d)", array( $v, $net, $ext, $txt, gmdate( 'Y-m-d H:i:s', $at ), $views ) ); };
$ins( 1, 'instagram', 'a', 'Un site qui charge vite rapporte plus', $h ); $ins( 2, 'tiktok', 'b', 'Site rapide, plus de ventes', $h + 7000 ); $ins( 3, 'youtube', 'c', 'Tout autre chose', $h - 9 * 86400 );
lire(); verifie( 'ancienne coupure réparée', vues(), array( 'instagram:5,tiktok:5', 'youtube:5' ) );
$id = (int) AV_Store::row( 'SELECT id FROM ' . AV_Store::t( 'posts' ) . " WHERE ext='b'" )['id'];
$m = new ReflectionMethod( 'AV_API', 'post_split' ); $m->setAccessible( true ); $m->invoke( null, array( 'id' => $id ) ); lire(); lire();
verifie( 'séparée à la main, jamais réunie toute seule', count( vues() ), 3 );

vide(); foreach ( array( array( 1, 't:a', 'A', 0 ), array( 2, 't:a', 'A', 1 ) ) as $v ) { AV_Store::run( 'INSERT INTO ' . AV_Store::t( 'videos' ) . ' (id,skey,title,hidden) VALUES (%d,%s,%s,%d)', $v ); }
$ins( 1, 'instagram', 'a', 'a', $h ); $ins( 2, 'tiktok', 'b', 'a', $h ); lire(); verifie( 'une vidéo masquée ne bouge pas', count( vues() ), 2 );

vide(); $B = array( b( 'y', 'youtube', "Si j'étais plombier", $h, array( 'status' => 'scheduled', 'sentAt' => null ) ) ); $Y = array( array( 'DDDDDDDDDDD', "Si j'étais plombier &amp; chauffagiste", $h + 300, 61 ) ); lire(); lire();
verifie( 'Buffer sans adresse : pas de double', vues(), array( 'youtube:61' ) );
verifie( 'en ligne', AV_Store::row( 'SELECT status s FROM ' . AV_Store::t( 'posts' ) )['s'], 'published' );

vide(); $rss = 404; $s = lire(); verifie( 'YouTube en panne : dit clairement, Buffer continue', array( $s['youtube']['error'] !== '', $s['buffer']['error'] ), array( true, '' ) );
vide(); $CH = array( array( 'id' => 'c', 'service' => 'youtube', 'serviceId' => 'interne', 'externalLink' => 'https://www.youtube.com/@demo' ) ); $s = lire(); verifie( 'chaîne inconnue', false !== strpos( $s['youtube']['error'], 'réglages' ), true );
AV_Store::save_settings( array( 'youtube' => 'https://www.youtube.com/channel/UCzyxwvutsrqponmlkjihgfe' ) ); $s = lire(); verifie( 'chaîne indiquée à la main', array( $s['youtube']['error'], substr( end( $lus ), -24 ) ), array( '', 'UCzyxwvutsrqponmlkjihgfe' ) );
try { AV_Store::save_settings( array( 'youtube' => 'demo' ) ); $e = ''; } catch ( AV_Error $x ) { $e = 'refus'; } verifie( 'identifiant faux', $e, 'refus' );
AV_Store::save_settings( array( 'youtube' => '' ) ); vide(); $CH = array( array( 'id' => 'c', 'service' => 'tiktok', 'serviceId' => '1', 'externalLink' => '' ) ); $s = lire(); verifie( 'sans YouTube : aucun message', $s['youtube']['error'], '' );
foreach ( $wpdb->get_col( "SHOW TABLES LIKE 'essai\\_%'" ) as $t ) { $wpdb->query( "DROP TABLE `$t`" ); }
wp_cache_flush();
echo "$ok réussis, $ko échecs\n";
exit( $ko ? 1 : 0 );
