<?php // FAUX_DIR=<dossier> php inspire.php <dossier WordPress> <hôte> : comptes qui inspirent, avec faux.php (Meta) et claude.php (Claude, sur le port 8097)
$_SERVER['HTTP_HOST'] = $argv[2] ?? 'localhost:8099'; $_SERVER['REQUEST_URI'] = '/'; require $argv[1] . '/wp-load.php';
if ( ! function_exists( 'faux_etat' ) || 'http://127.0.0.1:8097' !== AV_ANTHROPIC_BASE_URL ) { exit( "faux.php absent : arrêt.\n" ); }
global $wpdb; $n = array( 0, 0 ); $t = $wpdb->prefix . 'aurea_videos_'; $dir = getenv( 'FAUX_DIR' );
$ok = function ( $l, $x, $d = '' ) use ( &$n ) { $n[ $x ? 0 : 1 ]++; echo $x ? 'OK  ' : 'KO  ', $l, $x ? '' : ' ' . json_encode( $d, JSON_UNESCAPED_UNICODE ), "\n"; };
$faux = function ( $x ) { file_put_contents( WP_CONTENT_DIR . '/faux.json', json_encode( $x ) ); }; $claude = function ( $x ) use ( $dir ) { file_put_contents( "$dir/claude.json", json_encode( $x ) ); };
$dit = function ( $f ) { try { $f(); return ''; } catch ( AV_Error $e ) { return $e->getMessage(); } }; $recu = function () use ( $dir ) { $l = file( "$dir/claude.jsonl" ); return json_decode( end( $l ), true ); };
foreach ( array( 'videos', 'posts', 'days', 'comments', 'comptes', 'fiches' ) as $x ) { $wpdb->query( "DELETE FROM $t$x" ); } @unlink( "$dir/claude.jsonl" ); $faux( array() ); $claude( array() ); delete_option( 'aurea_videos_state' );
AV_Store::save_secret( 'meta', 'jeton-de-demonstration-meta' ); AV_Store::save_secret( 'claude', '' ); AV_Sync::run( 30 );

// noms acceptés
$ok( 'noms et adresses de profil', array( 'tiny.shops', 'tiny.shops', 'tiny.shops', 'tiny.shops' ) === array_map( array( 'AV_Inspire', 'nom' ), array( '@Tiny.Shops', ' tiny.shops ', 'https://www.instagram.com/tiny.shops/?hl=fr', 'instagram.com/tiny.shops/reels/' ) ) );
$ok( 'adresse d\'une vidéo refusée', false !== strpos( $dit( function () { AV_Inspire::nom( 'https://www.instagram.com/reel/abc/' ); } ), 'profil' ) );
$ok( 'nom piégé refusé', '' !== $dit( function () { AV_Inspire::nom( 'a){id},b' ); } ) );

// lecture d'un compte
$c = AV_Inspire::ajouter( '@tiny.shops' ); $ok( 'compte lu', 184300 === $c['followers'] && 10 === count( $c['medias'] ) && 1840000 === $c['medias'][0]['views'], $c );
$ok( 'photo et couvertures copiées', $c['img'] && 9 === count( array_filter( array_column( $c['medias'], 'img' ) ) ), array_column( $c['medias'], 'img' ) );
$ok( 'adresse du fichier jamais renvoyée', false === strpos( json_encode( AV_Inspire::tout() ), 'v.mp4' ) && $c['medias'][0]['file'] && ! $c['medias'][2]['file'] );
$im = $c['medias'][0]['img']; $c2 = AV_Inspire::ajouter( 'tiny.shops' ); $ok( 'relire ne crée pas de doublon et garde les images', $c2['id'] === $c['id'] && $im === $c2['medias'][0]['img'] );
$s = AV_Inspire::ajouter( 'sans.vues' ); $ok( 'compte sans nombre de vues : lu quand même', null === $s['medias'][0]['views'] && 91000 === $s['medias'][0]['likes'] );
$ok( 'compte personnel expliqué', false !== strpos( $dit( function () { AV_Inspire::ajouter( 'compte.perso' ); } ), 'professionnels' ) );
$ok( 'son propre compte refusé', false !== strpos( $dit( function () { AV_Inspire::ajouter( 'studio.demo' ); } ), 'propre compte' ) );
$faux( array( 'droit' => 1 ) ); $ok( 'droit manquant expliqué', false !== strpos( $dit( function () { AV_Inspire::ajouter( 'autre' ); } ), 'instagram_manage_insights' ) );
$faux( array( 'expire' => 1 ) ); $ok( 'clé Meta expirée expliquée', false !== strpos( $dit( function () { AV_Inspire::ajouter( 'autre' ); } ), 'expiré' ) ); $faux( array() );

// clé Claude
$cle = function ( $v ) { AV_Store::save_secret( 'claude', $v ); AV_Inspire::essayer(); };
$ok( 'clé refusée expliquée', false !== strpos( $dit( function () use ( $cle ) { $cle( 'sk-ant-mauvaise-cle-0000' ); } ), 'refusée' ) ); $ok( 'clé acceptée', '' === $dit( function () use ( $cle ) { $cle( 'sk-ant-demonstration-0001' ); } ) );
$ok( 'clé chiffrée et jamais renvoyée', false === strpos( json_encode( AV_Store::all() ) . get_option( 'aurea_videos_k_claude' ), 'sk-ant' ) && true === AV_Store::all()['keys']['claude'] );

// une fiche
$g = imagecreatetruecolor( 1280, 1704 ); ob_start(); imagejpeg( $g ); $j = base64_encode( ob_get_clean() ); $tick = function () {}; $ext = $c['medias'][0]['id'];
$r = AV_Inspire::fiche( array( 'ext' => $ext, 'sheets' => array( $j, $j ), 'dur' => 21.04, 'full' => true, 'say' => 'Bonjour' ), $tick ); $q = $recu();
$ok( 'fiche reçue et enregistrée', 'mise en situation' === $r['fiche']['accroche']['type'] && 21.0 === $r['fiche']['duree'] && 1 === (int) $wpdb->get_var( "SELECT full FROM {$t}fiches WHERE ext='$ext'" ), $r );
$ok( 'images transmises dans la bonne forme', array( '1280x1704', '1280x1704' ) === $q['images'] && 'image/jpeg' === $q['media'], $q ); $ok( 'demande conforme', 'claude-opus-5-6' === $q['model'] && 'low' === $q['effort'] && 'default' === $q['fallbacks'] && null === $q['thinking'] && false !== strpos( $q['beta'], 'server-side-fallback' ), $q );
$ok( 'légende, chiffres et paroles transmis', false !== strpos( $q['texte'], 'Comment ROSE' ) && false !== strpos( $q['texte'], '1840000' ) && false !== strpos( $q['texte'], 'Bonjour' ), $q['texte'] );
$ok( 'coût calculé', abs( $r['cost'] - ( 7100 * 4 + 1800 * 20 ) / 1e6 ) < 1e-6 && abs( AV_Inspire::tout()['list'][1]['cost'] - $r['cost'] ) < 1e-6, $r['cost'] );
$ok( 'image illisible refusée', '' !== $dit( function () use ( $ext, $tick ) { AV_Inspire::fiche( array( 'ext' => $ext, 'sheets' => array( base64_encode( '<svg/>' ) ) ), $tick ); } ) ); $ok( 'vidéo inconnue refusée', '' !== $dit( function () use ( $j, $tick ) { AV_Inspire::fiche( array( 'ext' => '1 OR 1=1', 'sheets' => array( $j ) ), $tick ); } ) );
AV_Sync::lock( 'aurea_videos_ia_' . md5( $ext ), 300 ); $ok( 'jamais deux analyses payées en même temps', array( 'attente' => true ) === AV_Inspire::fiche( array( 'ext' => $ext, 'sheets' => array( $j ) ), $tick ) ); delete_option( 'aurea_videos_ia_' . md5( $ext ) );
$une = function () use ( $ext, $j, $tick ) { AV_Inspire::fiche( array( 'ext' => $ext, 'sheets' => array( $j ), 'full' => true ), $tick ); };
$claude( array( 'credit' => 1 ) ); $ok( 'crédit épuisé expliqué', false !== strpos( $dit( $une ), 'crédit' ) ); $claude( array( 'refus' => 1 ) ); $ok( 'refus expliqué', false !== strpos( $dit( $une ), 'préféré' ) );
$claude( array( 'casse' => 1 ) ); $a = count( file( "$dir/claude.jsonl" ) ); $ok( 'réponse illisible : redemandée une fois', false !== strpos( $dit( $une ), 'illisible' ) && 2 === count( file( "$dir/claude.jsonl" ) ) - $a );
$claude( array( 'limite' => 1 ) ); $ok( 'limite de débit expliquée', false !== strpos( $dit( $une ), 'patienter' ) ); $claude( array() ); $ok( 'la fiche précédente est gardée et le verrou rendu', 1 === (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$t}fiches" ) && ! get_option( 'aurea_videos_ia_' . md5( $ext ) ) );

// comparaison
$ok( 'comparer demande vos propres vidéos', false !== strpos( $dit( function () use ( $c, $tick ) { AV_Inspire::comparer( $c['id'], $tick ); } ), 'vos vidéos' ) );
$r = AV_Inspire::fiche( array( 'ext' => 'ig2', 'sheets' => array( $j ), 'full' => false, 'compte' => $c['id'] ), $tick ); $ok( 'votre vidéo analysée depuis sa couverture', $r['fiche']['mine'] && ! $r['fiche']['full'] && false !== strpos( $recu()['system'], 'image de couverture' ) );
AV_Inspire::comparer( $c['id'], $tick ); $x = AV_Inspire::tout()['list'][1]; $q = $recu(); $ok( 'comparaison enregistrée', 7 === count( $x['result']['axes'] ) && array( 1, 1 ) === $x['result']['n'] && 'medium' === $q['effort'], $x['result'] );
$ok( 'les deux côtés et leurs légendes sont transmis', false !== strpos( $q['texte'], 'compte_etudie' ) && false !== strpos( $q['texte'], 'mon_compte' ) && false !== strpos( $q['texte'], "Si j'étais" ) && ! $q['images'] ); $ok( 'coût cumulé', $x['cost'] > $r['cost'] );

// retrait
$d = AV_Store::thumb_dir()[0]; $f = basename( $im ); $ok( 'image présente', is_file( "$d/$f" ) ); AV_Inspire::retirer( $c['id'] );
$ok( 'compte retiré avec ses images et ses fiches, les vôtres restent', ! is_file( "$d/$f" ) && array( 'ig2' ) === $wpdb->get_col( "SELECT ext FROM {$t}fiches" ) ); $ok( 'vos miniatures sont intactes', count( glob( "$d/v*.jpg" ) ) > 0 );
echo "{$n[0]} réussis, {$n[1]} en échec\n"; exit( $n[1] ? 1 : 0 );
