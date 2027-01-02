<?php
/** Base de données et réglages. Les clés des réseaux sont chiffrées et ne ressortent jamais vers l'application. */
defined( 'ABSPATH' ) || exit;

class AV_Error extends Exception {}

class AV_Store {

	const SCHEMA = 3;
	const NETS   = array( 'instagram', 'facebook', 'tiktok', 'youtube', 'google' );
	const COUNTS = array( 'views', 'reach', 'likes', 'comments', 'shares', 'saves' );
	const DEFAUT = array( 'n_comment' => true, 'n_published' => true, 'n_problem' => true, 'n_milestone' => true, 'n_hot' => true, 'youtube' => '', 'days' => 30, 'reply' => "C'est noté ! Je t'envoie un message privé 👌" );

	public static function t( string $n ): string {
		global $wpdb;
		return $wpdb->prefix . 'aurea_videos_' . $n;
	}

	public static function opt( string $k ): string {
		return 'aurea_videos_' . $k;
	}

	public static function maybe_install(): void {
		if ( (int) get_option( self::opt( 'schema' ) ) !== self::SCHEMA ) {
			self::install();
		}
		if ( is_admin() && ! wp_next_scheduled( 'aurea_videos_sync' ) ) { // tâche perdue (nettoyage de la base, autre extension) : elle est remise
			wp_schedule_event( time() + 60, 'aurea_videos_15', 'aurea_videos_sync' );
		}
	}

	/** Seules les vraies adresses web sont gardées. */
	public static function link( $u ): string {
		return is_string( $u ) && preg_match( '~^https?://~i', $u ) ? $u : '';
	}

	public static function install(): void {
		global $wpdb;
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		$c = $wpdb->get_charset_collate();
		$n = '';
		foreach ( self::COUNTS as $k ) {
			$n .= "$k bigint(20) NOT NULL DEFAULT 0,\n";
		}
		dbDelta( 'CREATE TABLE ' . self::t( 'videos' ) . " (
id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
skey varchar(120) NOT NULL DEFAULT '',
title varchar(200) NOT NULL DEFAULT '',
renamed tinyint(1) NOT NULL DEFAULT 0,
hidden tinyint(1) NOT NULL DEFAULT 0,
img varchar(80) NOT NULL DEFAULT '',
PRIMARY KEY  (id),
KEY skey (skey)
) $c;" );
		dbDelta( 'CREATE TABLE ' . self::t( 'posts' ) . " (
id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
video_id bigint(20) unsigned NOT NULL DEFAULT 0,
net varchar(12) NOT NULL,
ext varchar(100) NOT NULL,
url text NOT NULL,
thumb text NOT NULL,
caption text NOT NULL,
at datetime NOT NULL,
status varchar(12) NOT NULL DEFAULT 'published',
error text NOT NULL,
{$n}extra longtext NOT NULL,
goal bigint(20) NOT NULL DEFAULT 0,
alerted tinyint(1) NOT NULL DEFAULT 0,
updated datetime NOT NULL DEFAULT '2000-01-01 00:00:00',
PRIMARY KEY  (id),
UNIQUE KEY ext (net,ext),
KEY video (video_id)
) $c;" );
		dbDelta( 'CREATE TABLE ' . self::t( 'days' ) . " (
post_id bigint(20) unsigned NOT NULL,
day date NOT NULL,
{$n}PRIMARY KEY  (post_id,day)
) $c;" );
		dbDelta( 'CREATE TABLE ' . self::t( 'comments' ) . " (
id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
post_id bigint(20) unsigned NOT NULL DEFAULT 0,
net varchar(12) NOT NULL,
ext varchar(140) NOT NULL,
parent varchar(140) NOT NULL DEFAULT '',
full_id varchar(190) NOT NULL DEFAULT '',
author varchar(190) NOT NULL DEFAULT '',
body text NOT NULL,
url text NOT NULL,
at datetime NOT NULL,
mine tinyint(1) NOT NULL DEFAULT 0,
state varchar(8) NOT NULL DEFAULT 'todo',
PRIMARY KEY  (id),
UNIQUE KEY ext (net,ext),
KEY post (post_id)
) $c;" );
		dbDelta( 'CREATE TABLE ' . self::t( 'comptes' ) . " (
id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
username varchar(40) NOT NULL,
name varchar(150) NOT NULL DEFAULT '',
followers bigint(20) NOT NULL DEFAULT 0,
posts bigint(20) NOT NULL DEFAULT 0,
img varchar(80) NOT NULL DEFAULT '',
medias longtext NOT NULL,
result longtext NOT NULL,
cost double NOT NULL DEFAULT 0,
at datetime NOT NULL,
done datetime NOT NULL DEFAULT '2000-01-01 00:00:00',
PRIMARY KEY  (id),
UNIQUE KEY username (username)
) $c;" );
		dbDelta( 'CREATE TABLE ' . self::t( 'fiches' ) . " (
ext varchar(100) NOT NULL,
mine tinyint(1) NOT NULL DEFAULT 0,
full tinyint(1) NOT NULL DEFAULT 0,
data longtext NOT NULL,
cost double NOT NULL DEFAULT 0,
at datetime NOT NULL,
PRIMARY KEY  (ext)
) $c;" );
		dbDelta( 'CREATE TABLE ' . self::t( 'images' ) . " (
ext varchar(100) NOT NULL,
n tinyint(3) unsigned NOT NULL DEFAULT 1,
data mediumtext NOT NULL,
full tinyint(1) NOT NULL DEFAULT 0,
dur double NOT NULL DEFAULT 0,
say text NOT NULL,
at datetime NOT NULL,
PRIMARY KEY  (ext,n)
) $c;" );
		update_option( self::opt( 'schema' ), self::SCHEMA, false );
		if ( ! wp_next_scheduled( 'aurea_videos_sync' ) ) {
			wp_schedule_event( time() + 60, 'aurea_videos_15', 'aurea_videos_sync' );
		}
	}

	public static function run( string $sql, array $p = array() ): int {
		global $wpdb;
		$r = $wpdb->query( $p ? $wpdb->prepare( $sql, $p ) : $sql ); // phpcs:ignore
		if ( false === $r ) {
			throw new AV_Error( 'Erreur de base de données : ' . $wpdb->last_error );
		}
		return (int) $r;
	}

	public static function rows( string $sql, array $p = array() ): array {
		global $wpdb;
		$r = $wpdb->get_results( $p ? $wpdb->prepare( $sql, $p ) : $sql, ARRAY_A ); // phpcs:ignore
		if ( $wpdb->last_error ) {
			throw new AV_Error( 'Erreur de base de données : ' . $wpdb->last_error );
		}
		return (array) $r;
	}

	public static function row( string $sql, array $p = array() ): ?array {
		return self::rows( $sql, $p )[0] ?? null;
	}

	// ------------------------------------------------------------ réglages et clés

	public static function settings(): array {
		return array_merge( self::DEFAUT, array_intersect_key( (array) get_option( self::opt( 'settings' ), array() ), self::DEFAUT ) );
	}

	public static function save_settings( array $d ): void {
		$s = self::settings();
		foreach ( array( 'n_comment', 'n_published', 'n_problem', 'n_milestone', 'n_hot' ) as $k ) {
			if ( array_key_exists( $k, $d ) ) {
				$s[ $k ] = (bool) $d[ $k ];
			}
		}
		if ( isset( $d['days'] ) ) {
			$s['days'] = in_array( (int) $d['days'], array( 1, 7, 30 ), true ) ? (int) $d['days'] : 30;
		}
		if ( isset( $d['youtube'] ) ) {
			$y = trim( (string) $d['youtube'] );
			if ( '' !== $y && ! preg_match( '~(?:^|/channel/)(UC[\w-]{22})(?:$|[/?#])~', $y, $m ) ) {
				throw new AV_Error( "Cet identifiant de chaîne n'est pas valable : il commence par UC et compte 24 caractères." );
			}
			$s['youtube'] = '' === $y ? '' : $m[1];
		}
		if ( isset( $d['reply'] ) ) {
			$s['reply'] = mb_substr( trim( sanitize_textarea_field( (string) $d['reply'] ) ), 0, 500 );
		}
		update_option( self::opt( 'settings' ), $s, false );
	}

	/** Idées de vidéos gardées et refusées : seulement des noms, choisis dans l'application. */
	public static function ideas(): array {
		$i = (array) get_option( self::opt( 'ideas' ), array() );
		return array( 'keep' => array_values( (array) ( $i['keep'] ?? array() ) ), 'drop' => array_values( (array) ( $i['drop'] ?? array() ) ) );
	}

	/** Range une idée : « keep » la garde, « drop » ne la propose plus, vide l'oublie. */
	public static function save_idea( string $name, string $to ): array {
		$name = mb_substr( trim( sanitize_text_field( $name ) ), 0, 80 );
		if ( '' === $name ) {
			throw new AV_Error( 'Donnez un nom à cette idée.' );
		}
		$i = self::ideas();
		foreach ( $i as $k => $l ) {
			$i[ $k ] = array_values( array_filter( $l, function ( $n ) use ( $name ) { return mb_strtolower( $n ) !== mb_strtolower( $name ); } ) );
		}
		if ( isset( $i[ $to ] ) ) {
			array_unshift( $i[ $to ], $name );
			$i[ $to ] = array_slice( $i[ $to ], 0, 'keep' === $to ? 100 : 300 );
		}
		update_option( self::opt( 'ideas' ), $i, false );
		return $i;
	}

	private static function cle(): string {
		return hash( 'sha256', 'aurea-videos|' . wp_salt( 'auth' ), true );
	}

	/** Les clés peuvent aussi être placées dans wp-config.php : AV_META_TOKEN, AV_BUFFER_TOKEN et AV_CLAUDE_TOKEN. */
	public static function secret( string $k ): string {
		$c = 'AV_' . strtoupper( $k ) . '_TOKEN';
		if ( defined( $c ) ) {
			return (string) constant( $c );
		}
		$b = base64_decode( (string) get_option( self::opt( "k_$k" ), '' ), true );
		if ( ! $b || strlen( $b ) < 29 ) {
			return '';
		}
		$v = openssl_decrypt( substr( $b, 28 ), 'aes-256-gcm', self::cle(), OPENSSL_RAW_DATA, substr( $b, 0, 12 ), substr( $b, 12, 16 ), $k );
		return false === $v ? '' : $v;
	}

	public static function save_secret( string $k, string $v ): void {
		$v = trim( $v );
		if ( '' === $v ) {
			delete_option( self::opt( "k_$k" ) );
			return;
		}
		if ( ! preg_match( '/^[\x21-\x7e]{16,2100}$/', $v ) ) {
			throw new AV_Error( 'Cette clé ne semble pas complète. Copiez-la en entier, sans espace.' );
		}
		$iv = random_bytes( 12 );
		$c  = openssl_encrypt( $v, 'aes-256-gcm', self::cle(), OPENSSL_RAW_DATA, $iv, $tag, $k );
		update_option( self::opt( "k_$k" ), base64_encode( $iv . $tag . $c ), false );
	}

	// ------------------------------------------------------------ vidéos et publications

	/** Une même vidéo sur plusieurs réseaux : « Si j'étais X », sinon le début du texte. */
	public static function key( string $text ): array {
		$text = trim( str_replace( array( '’', "\u{00a0}" ), array( "'", ' ' ), $text ) );
		if ( preg_match( "/si j'étais\s+(?:une?\s+)?([^,.\n!?:;]{2,40})/iu", $text, $m ) ) {
			$n = trim( preg_replace( '/[^\p{L}\p{N}\' -]+/u', '', $m[1] ) );
			return array( 'm:' . sanitize_title( $n ), mb_strtoupper( mb_substr( $n, 0, 1 ) ) . mb_substr( $n, 1 ) );
		}
		$l = trim( strtok( $text, "\n" ) ?: '' );
		return array( '' === $l ? '' : 't:' . substr( sanitize_title( mb_substr( $l, 0, 60 ) ), 0, 100 ), mb_strlen( $l ) > 70 ? rtrim( mb_substr( $l, 0, 68 ) ) . '…' : $l );
	}

	private static function video_for( array $p ): int {
		list( $k, $title ) = self::key( ( $p['title'] ?? '' ) . "\n" . $p['caption'] );
		$v = AV_Groupe::pour( $p );
		if ( $v ) {
			return $v;
		}
		self::run( 'INSERT INTO ' . self::t( 'videos' ) . ' (skey,title) VALUES (%s,%s)', array( $k, $title ?: 'Vidéo du ' . get_date_from_gmt( $p['at'], 'd/m/Y' ) ) );
		global $wpdb;
		return (int) $wpdb->insert_id;
	}

	/** Enregistre une publication. Renvoie l'ancien état (null si elle est nouvelle). */
	public static function save_post( array $p ): array {
		$old = self::row( 'SELECT * FROM ' . self::t( 'posts' ) . ' WHERE net=%s AND ext=%s', array( $p['net'], $p['ext'] ) );
		$f   = array( 'url' => self::link( $p['url'] ?? '' ), 'thumb' => self::link( $p['thumb'] ?? '' ), 'caption' => mb_substr( $p['caption'], 0, 3000 ), 'at' => $p['at'], 'status' => $p['status'], 'error' => mb_substr( $p['error'] ?? '', 0, 500 ) );
		if ( $old ) {
			foreach ( array( 'url', 'thumb' ) as $k ) {
				$f[ $k ] = $f[ $k ] ?: $old[ $k ];
			}
			if ( ! empty( $p['at_doubt'] ) ) {
				unset( $f['at'] );
			}
			self::run( 'UPDATE ' . self::t( 'posts' ) . ' SET ' . implode( ',', array_map( function ( $k ) { return "$k=%s"; }, array_keys( $f ) ) ) . ' WHERE id=%d', array_merge( array_values( $f ), array( $old['id'] ) ) );
			return array( (int) $old['id'], $old );
		}
		$v = self::video_for( $p );
		self::run( 'INSERT INTO ' . self::t( 'posts' ) . ' (video_id,net,ext,url,thumb,caption,at,status,error,extra) VALUES (%d,%s,%s,%s,%s,%s,%s,%s,%s,%s)', array( $v, $p['net'], $p['ext'], $f['url'], $f['thumb'], $f['caption'], $f['at'], $f['status'], $f['error'], '{}' ) );
		global $wpdb;
		return array( (int) $wpdb->insert_id, null );
	}

	/** Buffer annonce une vidéo YouTube déjà connue par le flux de la chaîne : les deux fiches n'en font plus qu'une. */
	public static function adopt( string $ext, string $vid ): void {
		$p = self::t( 'posts' );
		$d = self::t( 'days' );
		$a = self::row( "SELECT id,views,likes FROM $p WHERE net='youtube' AND ext=%s", array( 'yt:' . $vid ) );
		if ( ! $a ) {
			return;
		}
		$b = self::row( "SELECT id FROM $p WHERE net='youtube' AND ext=%s", array( $ext ) );
		if ( ! $b ) {
			self::run( "UPDATE $p SET ext=%s WHERE id=%d", array( $ext, $a['id'] ) );
			return;
		}
		self::run( "UPDATE IGNORE $d SET post_id=%d WHERE post_id=%d", array( $b['id'], $a['id'] ) );
		self::run( "DELETE FROM $d WHERE post_id=%d", array( $a['id'] ) );
		self::run( "UPDATE $p SET views=GREATEST(views,%d),likes=GREATEST(likes,%d) WHERE id=%d", array( $a['views'], $a['likes'], $b['id'] ) );
		self::run( "DELETE FROM $p WHERE id=%d", array( $a['id'] ) );
		self::clean();
	}

	/** Compteurs d'une publication. Une valeur absente ne remplace jamais une valeur connue. */
	public static function save_metrics( int $id, array $counts, array $extra ): void {
		$set = array( 'updated=%s' );
		$val = array( gmdate( 'Y-m-d H:i:s' ) );
		foreach ( self::COUNTS as $k ) {
			if ( isset( $counts[ $k ] ) && is_numeric( $counts[ $k ] ) ) {
				$set[] = in_array( $k, array( 'views', 'likes' ), true ) ? "$k=IF(net='youtube',GREATEST($k,%d),%d)" : "$k=%d"; // YouTube est lu à deux endroits : le chiffre en retard ne remplace pas l'autre
				if ( in_array( $k, array( 'views', 'likes' ), true ) ) {
					$val[] = max( 0, (int) $counts[ $k ] );
				}
				$val[] = max( 0, (int) $counts[ $k ] );
			}
		}
		$old   = json_decode( (string) ( self::row( 'SELECT extra FROM ' . self::t( 'posts' ) . ' WHERE id=%d', array( $id ) )['extra'] ?? '' ), true );
		$set[] = 'extra=%s';
		$val[] = wp_json_encode( array_merge( (array) $old, array_filter( $extra, function ( $v ) { return null !== $v; } ) ) );
		$val[] = $id;
		self::run( 'UPDATE ' . self::t( 'posts' ) . ' SET ' . implode( ',', $set ) . ' WHERE id=%d', $val );
	}

	/** Photo du jour des compteurs, pour tracer l'évolution. */
	public static function snapshot(): void {
		$c = implode( ',', self::COUNTS );
		self::run( 'REPLACE INTO ' . self::t( 'days' ) . " (post_id,day,$c) SELECT id,%s,$c FROM " . self::t( 'posts' ) . " WHERE status='published' AND updated>'2000-01-02'", array( current_time( 'Y-m-d' ) ) );
	}

	/** Retire une publication programmée qui n'existe plus, et la vidéo si elle devient vide. */
	public static function drop_scheduled( string $net, array $keep, string $before = '' ): void {
		foreach ( self::rows( 'SELECT id,ext,at FROM ' . self::t( 'posts' ) . " WHERE net=%s AND status='scheduled'", array( $net ) ) as $p ) {
			if ( ! in_array( $p['ext'], $keep, true ) && ( ! $before || $p['at'] > $before ) ) {
				self::run( 'DELETE FROM ' . self::t( 'posts' ) . ' WHERE id=%d', array( $p['id'] ) );
			}
		}
		self::clean();
	}

	public static function clean(): void {
		self::run( 'DELETE FROM ' . self::t( 'images' ) . ' WHERE at<%s', array( gmdate( 'Y-m-d H:i:s', time() - 7 * DAY_IN_SECONDS ) ) );
		self::run( 'DELETE v FROM ' . self::t( 'videos' ) . ' v LEFT JOIN ' . self::t( 'posts' ) . ' p ON p.video_id=v.id WHERE p.id IS NULL' );
	}

	/** Dossier des miniatures, gardées sur le site : elles s'affichent vite et n'expirent pas. */
	public static function thumb_dir(): array {
		$u = wp_upload_dir( null, false );
		return array( $u['basedir'] . '/aurea-videos', set_url_scheme( $u['baseurl'] ) . '/aurea-videos' );
	}

	private static function thumbs(): array {
		$o = array();
		$b = self::thumb_dir()[1];
		foreach ( self::rows( 'SELECT id,img FROM ' . self::t( 'videos' ) . " WHERE img<>''" ) as $v ) {
			$o[ $v['id'] ] = "$b/{$v['img']}";
		}
		return $o;
	}

	public static function todo(): int {
		return (int) self::row( 'SELECT COUNT(*) n FROM ' . self::t( 'comments' ) . " WHERE state='todo' AND mine=0" )['n'];
	}

	/**
	 * Vues gagnées chaque jour, publication par publication. La première lecture d'une ancienne vidéo n'est pas un gain :
	 * sans cela, connecter un réseau plus tard ferait bondir la courbe de toutes ses vues passées.
	 */
	private static function gains(): array {
		$d = self::t( 'days' );
		return array_map( function ( $r ) { $r['views'] = (int) $r['views']; return $r; }, self::rows( "SELECT x.day,x.net,SUM(GREATEST(0,x.views-COALESCE(x.prev,IF(x.at>=DATE_SUB(x.day,INTERVAL 1 DAY),0,x.views)))) views FROM (SELECT d.day,p.net,p.at,d.views,(SELECT e.views FROM $d e WHERE e.post_id=d.post_id AND e.day<d.day ORDER BY e.day DESC LIMIT 1) prev FROM $d d JOIN " . self::t( 'posts' ) . " p ON p.id=d.post_id WHERE d.day>=%s AND d.day>(SELECT MIN(day) FROM $d)) x GROUP BY x.day,x.net ORDER BY x.day", array( gmdate( 'Y-m-d', time() - 100 * DAY_IN_SECONDS ) ) ) );
	}

	/**
	 * Vues de chaque publication à la fin de ses quatre premiers jours, pour comparer une vidéo récente aux autres au même âge.
	 * Seulement les publications suivies dès leur sortie : le relevé du jour J ou du lendemain doit exister.
	 */
	public static function first(): array {
		$out = array();
		$tz  = wp_timezone();
		$ps  = array();
		foreach ( self::rows( 'SELECT d.post_id,d.day,d.views,p.at FROM ' . self::t( 'days' ) . ' d JOIN ' . self::t( 'posts' ) . " p ON p.id=d.post_id WHERE p.status='published' AND d.day<=DATE_ADD(DATE(p.at),INTERVAL 5 DAY) ORDER BY d.post_id,d.day" ) as $r ) {
			$ps[ $r['post_id'] ] = $ps[ $r['post_id'] ] ?? ( new DateTimeImmutable( $r['at'], new DateTimeZone( 'UTC' ) ) )->setTimezone( $tz )->format( 'Y-m-d' );
			$k = (int) round( ( strtotime( $r['day'] . ' UTC' ) - strtotime( $ps[ $r['post_id'] ] . ' UTC' ) ) / DAY_IN_SECONDS );
			if ( $k >= 0 && $k <= 3 ) {
				$out[ (int) $r['post_id'] ][ $k ] = (int) $r['views'];
			}
		}
		$list = array();
		foreach ( $out as $id => $d ) {
			if ( isset( $d[0] ) || isset( $d[1] ) ) {
				$list[ $id ] = array( $d[0] ?? null, $d[1] ?? null, $d[2] ?? null, $d[3] ?? null );
			}
		}
		return $list;
	}

	/** Tout ce que l'application affiche, sans aucune clé. */
	public static function all(): array {
		$num   = array_merge( array( 'id', 'video_id' ), self::COUNTS );
		$first = self::first();
		$posts = array_map( function ( $p ) use ( $num, $first ) {
			foreach ( $num as $k ) {
				$p[ $k ] = (int) $p[ $k ];
			}
			$p['extra'] = (object) json_decode( $p['extra'], true );
			$p['fresh'] = $p['updated'] > '2000-01-02';
			$p['first'] = $first[ $p['id'] ] ?? null;
			return $p;
		}, self::rows( 'SELECT id,video_id,net,ext,url,thumb,caption,at,status,error,extra,updated,' . implode( ',', self::COUNTS ) . ' FROM ' . self::t( 'posts' ) . " a WHERE NOT (status='error' AND EXISTS (SELECT 1 FROM " . self::t( 'posts' ) . " b WHERE b.video_id=a.video_id AND b.net=a.net AND b.status<>'error')) ORDER BY at DESC LIMIT 2500" ) );
		$days  = self::rows( 'SELECT d.day, p.net, SUM(d.views) views FROM ' . self::t( 'days' ) . ' d JOIN ' . self::t( 'posts' ) . ' p ON p.id=d.post_id WHERE d.day>=%s GROUP BY d.day,p.net ORDER BY d.day', array( gmdate( 'Y-m-d', time() - 100 * DAY_IN_SECONDS ) ) );
		return array(
			'videos'   => array_map( function ( $v ) { return array( 'id' => (int) $v['id'], 'title' => $v['title'], 'hidden' => (bool) (int) $v['hidden'] ); }, self::rows( 'SELECT id,title,hidden FROM ' . self::t( 'videos' ) ) ),
			'posts'    => $posts,
			'days'     => array_map( function ( $d ) { return array( 'day' => $d['day'], 'net' => $d['net'], 'views' => (int) $d['views'] ); }, $days ),
			'gains'    => self::gains(),
			'comments' => array_map( function ( $c ) { $c['id'] = (int) $c['id']; $c['post_id'] = (int) $c['post_id']; $c['mine'] = (bool) (int) $c['mine']; return $c; },
				self::rows( 'SELECT id,post_id,net,ext,parent,author,body,url,at,mine,state FROM ' . self::t( 'comments' ) . ' ORDER BY at DESC LIMIT 1500' ) ),
			'ideas'    => self::ideas(),
			'settings' => self::settings(),
			'keys'     => array( 'meta' => '' !== self::secret( 'meta' ), 'buffer' => '' !== self::secret( 'buffer' ), 'claude' => '' !== self::secret( 'claude' ) ),
			'yt'       => AV_Youtube::resume(),
			'ia'       => AV_Inspire::etat(),
			'state'    => (object) get_option( self::opt( 'state' ), array() ),
			'thumbs'   => (object) self::thumbs(),
			'today'    => current_time( 'Y-m-d' ),
			'now'      => gmdate( 'Y-m-d H:i:s' ),
		);
	}
}
