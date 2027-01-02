<?php // php lecture.php <dossier WordPress> <hôte> : lecture des réseaux, gains, pannes, verrou, alertes (réseaux fictifs de faux.php)
$_SERVER['HTTP_HOST'] = $argv[2] ?? 'localhost:8099'; $_SERVER['REQUEST_URI'] = '/'; require $argv[1] . '/wp-load.php'; wp_set_current_user( 1 );
if ( ! function_exists( 'faux_etat' ) ) { exit( "faux.php absent : arrêt.\n" ); }
global $wpdb; $n = array( 0, 0 ); $t = $wpdb->prefix . 'aurea_videos_';
$ok = function ( $l, $x, $d = '' ) use ( &$n ) { $n[ $x ? 0 : 1 ]++; echo $x ? 'OK  ' : 'KO  ', $l, $x ? '' : ' ' . json_encode( $d, JSON_UNESCAPED_UNICODE ), "\n"; };
$push = WP_CONTENT_DIR . '/push.jsonl'; $np = function () use ( $push ) { return is_file( $push ) ? count( file( $push ) ) : 0; };
$etat = function ( $x ) use ( $t, $wpdb ) { file_put_contents( WP_CONTENT_DIR . '/faux.json', json_encode( $x ) ); $wpdb->query( "UPDATE {$t}posts SET updated='2020-01-01'" ); return AV_Sync::run( 30 ); };
foreach ( array( 'videos', 'posts', 'days', 'comments' ) as $x ) { $wpdb->query( "DELETE FROM $t$x" ); }
delete_option( 'aurea_videos_state' ); delete_option( 'aurea_videos_push' ); @unlink( $push );
AV_Store::save_secret( 'meta', 'jeton-de-demonstration-meta' ); AV_Store::save_secret( 'buffer', 'cle-de-demonstration-buffer' );
if ( isset( $argv[3] ) ) { $k = json_decode( file_get_contents( $argv[3] ), true ); AV_Push::subscribe( array( 'endpoint' => 'https://web.push.apple.com/essai', 'p256dh' => $k['p256dh'], 'auth' => $k['auth'] ) ); }

$s = $etat( array() ); $ok( 'trois lectures sans erreur', ! array_filter( array( $s['instagram']['error'], $s['facebook']['error'], $s['buffer']['error'] ) ), $s );
$ok( 'première lecture sans notification', 0 === $np(), $np() );
$a = $wpdb->get_var( "SELECT COUNT(*) FROM {$t}posts" ); $etat( array() ); $ok( 'relire ne crée pas de doublon', $a === $wpdb->get_var( "SELECT COUNT(*) FROM {$t}posts" ) );
$v = $wpdb->get_col( "SELECT COUNT(DISTINCT video_id) FROM {$t}posts WHERE net IN ('instagram','facebook','tiktok','youtube','google') AND at<'" . gmdate( 'Y-m-d H:i:s' ) . "' GROUP BY DATE(at)" ); $ok( 'une vidéo sur cinq réseaux reste une seule vidéo', max( $v ) == 1, $v );

// gains de chaque jour
$wpdb->query( "DELETE FROM {$t}days" ); $j = function ( $d ) { return gmdate( 'Y-m-d', time() - $d * 86400 ); }; $old = $wpdb->get_results( "SELECT id,net FROM {$t}posts WHERE status='published' AND at<'" . $j( 6 ) . "' AND net IN ('instagram','tiktok') GROUP BY net" );
$m = array_column( $old, 'id', 'net' ); $put = function ( $id, $d, $n ) use ( $t, $wpdb, $j ) { $wpdb->query( "INSERT INTO {$t}days (post_id,day,views) VALUES ($id,'{$j($d)}',$n)" ); };
$put( $m['instagram'], 4, 1000 ); $put( $m['instagram'], 3, 1100 ); $put( $m['instagram'], 1, 1150 ); $put( $m['tiktok'], 3, 90000 ); $put( $m['tiktok'], 1, 90020 );
$neuf = $wpdb->get_var( "SELECT id FROM {$t}posts WHERE status='published' AND net='facebook' ORDER BY at DESC LIMIT 1" ); $wpdb->query( "UPDATE {$t}posts SET at='{$j(1)} 09:00:00' WHERE id=$neuf" ); $put( $neuf, 1, 300 );
$g = array(); foreach ( AV_Store::all()['gains'] as $r ) { $g[ $r['day'] ][ $r['net'] ] = $r['views']; }
$ok( 'gain normal', 100 === ( $g[ $j( 3 ) ]['instagram'] ?? 0 ), $g ); $ok( 'un réseau connecté plus tard ne fait pas bondir la courbe', 0 === ( $g[ $j( 3 ) ]['tiktok'] ?? -1 ), $g );
$ok( 'jour sans relevé : le gain suit', 50 === ( $g[ $j( 1 ) ]['instagram'] ?? 0 ) && 20 === ( $g[ $j( 1 ) ]['tiktok'] ?? 0 ), $g ); $ok( 'nouvelle vidéo : toutes ses vues comptent', 300 === ( $g[ $j( 1 ) ]['facebook'] ?? 0 ), $g ); $ok( 'premier relevé : rien à comparer', ! isset( $g[ $j( 4 ) ] ), $g );

// pannes
$s = $etat( array( 'fbmort' => 1 ) ); $ok( 'une vidéo Facebook supprimée ne bloque pas Facebook', '' === $s['facebook']['error'], $s['facebook'] );
$ok( 'ses anciens chiffres sont gardés', 0 < (int) $wpdb->get_var( "SELECT views FROM {$t}posts WHERE ext='fb3'" ) );
$s = $etat( array( 'bizarre' => 1 ) ); $ok( 'réponse inattendue de Buffer : les autres continuent', '' !== $s['buffer']['error'] && '' === $s['instagram']['error'], $s );
$s = $etat( array( 'panne' => 1 ) ); $s = $etat( array( 'panne' => 1 ) ); $ok( 'panne de Buffer annoncée clairement', false !== strpos( $s['buffer']['error'], 'panne' ), $s['buffer'] );
if ( isset( $argv[3] ) ) { $ok( 'alerte après trois échecs, une seule', 1 === substr_count( implode( '', array_map( function ( $l ) { return json_decode( $l, true )['u'] . "\n"; }, is_file( $push ) ? file( $push ) : array() ) ), 'essai' ), $np() ); }
$s = $etat( array( 'expire' => 1 ) ); $ok( 'clé Meta expirée expliquée', false !== strpos( $s['instagram']['error'], 'expiré' ), $s['instagram'] );
$s = $etat( array() ); $ok( 'tout repart après la panne', ! array_filter( array( $s['instagram']['error'], $s['facebook']['error'], $s['buffer']['error'] ) ), $s );

// verrou
$w = $wpdb->options; $wpdb->query( "INSERT INTO $w (option_name,option_value,autoload) VALUES ('aurea_videos_lock'," . time() . ",'no')" ); $ok( 'une seule lecture à la fois', array( 'busy' => true ) === AV_Sync::run( 5 ) );
$wpdb->query( "UPDATE $w SET option_value=" . ( time() - 200 ) . " WHERE option_name='aurea_videos_lock'" ); $ok( 'verrou abandonné repris', isset( AV_Sync::run( 5 )['last'] ) ); $ok( 'verrou rendu', ! $wpdb->get_var( "SELECT 1 FROM $w WHERE option_name='aurea_videos_lock'" ) );

// adresses et clés
$ok( 'adresse non web refusée', '' === AV_Store::link( 'javascript:alert(1)' ) && 'https://a.fr' === AV_Store::link( 'https://a.fr' ) );
$ok( 'clé chiffrée en base', false === strpos( base64_decode( get_option( 'aurea_videos_k_meta' ) ), 'jeton' ) ); $raw = json_encode( AV_Store::all() ); $ok( 'aucune clé renvoyée', false === strpos( $raw, 'demonstration' ) );
$q = function ( $x ) { try { AV_Push::subscribe( $x ); return false; } catch ( AV_Error $e ) { return true; } }; $ok( 'service de notification inconnu refusé', $q( array( 'endpoint' => 'https://127.0.0.1/x' ) ) && $q( array( 'endpoint' => 'http://web.push.apple.com/x' ) ) && $q( array( 'endpoint' => 'https://web.push.apple.com.pirate.fr/x' ) ) );
// en ligne, palier, retard
@unlink( $push ); $wpdb->query( "DELETE p FROM {$t}posts p JOIN {$t}videos v ON v.id=p.video_id WHERE v.title='Fleuriste'" ); $wpdb->query( "UPDATE {$t}posts SET goal=0 WHERE ext='ig2'" ); $etat( array( 'frais' => 1, 'plus' => 12 ) ); $x = $np(); $etat( array( 'frais' => 1, 'plus' => 12 ) );
if ( isset( $argv[3] ) ) { $ok( 'mise en ligne et paliers annoncés', $x >= 2, $x ); $ok( 'jamais deux fois', $x === $np(), $np() ); }
echo "{$n[0]} réussis, {$n[1]} en échec\n"; exit( $n[1] ? 1 : 0 );
