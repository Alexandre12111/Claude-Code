<?php
/** Lecture des réseaux : Meta (Instagram, Facebook), Buffer (TikTok, fiche Google) et YouTube (API de Google, sinon Buffer et le flux public). Rien n'est publié ni supprimé ici, sauf une réponse demandée depuis l'application. */
defined( 'ABSPATH' ) || exit;

class AV_Sync {

	const GRAPH  = 'https://graph.facebook.com/v25.0/';
	const BUFFER = 'https://api.buffer.com';
	const NOMS   = array( 'instagram' => 'Instagram', 'facebook' => 'Facebook', 'tiktok' => 'TikTok', 'youtube' => 'YouTube', 'google' => 'Fiche Google' );
	const PALIER = array( 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000 );

	private static int $stop = 0;
	private static array $new = array();
	private static array $goals = array();
	private static array $st = array();
	private static array $mem = array();

	public static function init(): void {
		add_filter( 'cron_schedules', function ( $s ) { // phpcs:ignore
			$s['aurea_videos_15'] = array( 'interval' => 900, 'display' => 'Aurea Vidéos (15 minutes)' );
			return $s;
		} );
		add_action( 'aurea_videos_sync', array( __CLASS__, 'run' ) );
	}

	// ------------------------------------------------------------ appels

	private static function call( string $url, array $a ): array {
		$r = wp_remote_request( $url, $a + array( 'timeout' => 20, 'redirection' => 0 ) );
		if ( is_wp_error( $r ) ) {
			throw new AV_Error( 'Réseau injoignable pour le moment.' );
		}
		$d = json_decode( wp_remote_retrieve_body( $r ), true );
		if ( ! is_array( $d ) ) {
			$c = (int) wp_remote_retrieve_response_code( $r );
			throw new AV_Error( $c >= 500 ? 'Réseau en panne pour le moment, nouvel essai automatique.' : 'Réponse illisible (code ' . (int) wp_remote_retrieve_response_code( $r ) . ').' );
		}
		return $d;
	}

	public static function graph( string $path, array $q = array(), string $token = '', string $method = 'GET' ): array {
		$token = $token ?: AV_Store::secret( 'meta' );
		$a     = array( 'method' => $method, 'headers' => array( 'Authorization' => 'Bearer ' . $token ) );
		$url   = self::GRAPH . $path;
		if ( 'GET' === $method ) {
			$url .= $q ? '?' . http_build_query( $q ) : '';
		} else {
			$a['body'] = $q;
		}
		$d = self::call( $url, $a );
		if ( isset( $d['error'] ) ) {
			$c = (int) ( $d['error']['code'] ?? 0 );
			throw new AV_Error( 190 === $c ? 'La clé Meta a expiré ou a été retirée : il faut en coller une nouvelle.' : ( in_array( $c, array( 4, 17, 32, 613 ), true ) ? 'Meta demande de patienter : trop de lectures.' : 'Meta : ' . mb_substr( (string) ( $d['error']['message'] ?? 'erreur' ), 0, 200 ) ), $c );
		}
		return $d;
	}

	public static function gql( string $q, array $v = array() ): array {
		$d = self::call( self::BUFFER, array( 'method' => 'POST', 'headers' => array( 'Authorization' => 'Bearer ' . AV_Store::secret( 'buffer' ), 'Content-Type' => 'application/json' ), 'body' => wp_json_encode( array( 'query' => $q, 'variables' => (object) $v ) ) ) );
		if ( ! empty( $d['errors'] ) || ! isset( $d['data'] ) ) {
			$m = (string) ( $d['errors'][0]['message'] ?? $d['message'] ?? 'erreur' );
			throw new AV_Error( preg_match( '/unauthori|authenticat|token/i', $m ) ? 'La clé Buffer est refusée : il faut en coller une nouvelle.' : 'Buffer : ' . mb_substr( $m, 0, 200 ) );
		}
		return $d['data'];
	}

	/** Page Facebook et compte Instagram liés à la clé. */
	public static function account(): array {
		if ( isset( self::$mem['acc'] ) ) {
			return self::$mem['acc'];
		}
		$l = self::graph( 'me/accounts', array( 'fields' => 'id,name,access_token,instagram_business_account{id,username}', 'limit' => 50 ) )['data'] ?? array();
		usort( $l, function ( $a, $b ) { return (int) isset( $b['instagram_business_account'] ) - (int) isset( $a['instagram_business_account'] ); } );
		if ( ! $l || empty( $l[0]['access_token'] ) ) {
			throw new AV_Error( 'Cette clé Meta ne donne accès à aucune page Facebook.' );
		}
		return self::$mem['acc'] = array( 'page' => $l[0]['id'], 'name' => $l[0]['name'], 'token' => $l[0]['access_token'], 'ig' => $l[0]['instagram_business_account']['id'] ?? '', 'user' => $l[0]['instagram_business_account']['username'] ?? '' );
	}

	public static function org(): array {
		if ( isset( self::$mem['org'] ) ) {
			return self::$mem['org'];
		}
		$o = self::gql( 'query{account{organizations{id name}}}' )['account']['organizations'][0] ?? null;
		if ( ! $o ) {
			throw new AV_Error( 'Cette clé Buffer ne donne accès à aucun compte.' );
		}
		return self::$mem['org'] = $o;
	}

	private static function utc( $s ): string {
		$t = is_numeric( $s ) ? (int) $s : strtotime( (string) $s );
		return gmdate( 'Y-m-d H:i:s', $t ?: time() );
	}

	private static function late(): bool {
		return time() >= self::$stop;
	}

	// ------------------------------------------------------------ passage complet

	public static function run( $budget = 45 ): array {
		$budget = is_numeric( $budget ) ? (int) $budget : 45;
		$lock   = AV_Store::opt( 'lock' );
		if ( ! self::lock( $lock ) ) {
			return array( 'busy' => true );
		}
		if ( function_exists( 'set_time_limit' ) ) {
			@set_time_limit( $budget + 60 ); // phpcs:ignore
		}
		self::$stop = time() + $budget;
		self::$new  = array();
		self::$goals = array();
		self::$mem  = array();
		self::$st   = (array) get_option( AV_Store::opt( 'state' ), array() );
		try {
			if ( AV_Store::secret( 'meta' ) ) {
				self::step( 'instagram', array( __CLASS__, 'instagram' ) );
				self::step( 'facebook', array( __CLASS__, 'facebook' ) );
			}
			if ( AV_Store::secret( 'buffer' ) ) {
				self::step( 'buffer', array( __CLASS__, 'buffer' ) );
			}
			if ( AV_Youtube::relie() || AV_Store::secret( 'buffer' ) || AV_Store::settings()['youtube'] ) {
				self::step( 'youtube', array( __CLASS__, 'youtube' ) );
			}
			AV_Groupe::ranger();
			AV_Store::snapshot();
			self::thumbs();
			self::$st['last'] = gmdate( 'Y-m-d H:i:s' );
			self::events();
		} finally {
			update_option( AV_Store::opt( 'state' ), self::$st, false );
			$GLOBALS['wpdb']->delete( $GLOBALS['wpdb']->options, array( 'option_name' => $lock ) );
		}
		return self::$st;
	}

	/** Une seule lecture à la fois, même si la tâche planifiée et l'application démarrent ensemble. Un verrou trop vieux est abandonné. */
	public static function lock( string $k, int $age = 180 ): bool {
		global $wpdb;
		$o = $wpdb->options;
		if ( $wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO $o (option_name,option_value,autoload) VALUES (%s,%d,'no')", $k, time() ) ) ) { // phpcs:ignore
			return true;
		}
		$t = (int) $wpdb->get_var( $wpdb->prepare( "SELECT option_value FROM $o WHERE option_name=%s", $k ) ); // phpcs:ignore
		return time() - $t >= $age && (bool) $wpdb->query( $wpdb->prepare( "UPDATE $o SET option_value=%d WHERE option_name=%s AND option_value=%d", time(), $k, $t ) ); // phpcs:ignore
	}

	private static function step( string $k, callable $f ): void {
		$o = (array) ( self::$st[ $k ] ?? array() );
		try {
			call_user_func( $f, empty( $o['base'] ) );
			self::$st[ $k ] = array( 'ok' => gmdate( 'Y-m-d H:i:s' ), 'base' => 1, 'fail' => 0, 'error' => '' );
		} catch ( AV_Error $e ) {
			self::$st[ $k ] = array_merge( array( 'ok' => '', 'base' => 0 ), $o, array( 'error' => $e->getMessage(), 'fail' => 1 + (int) ( $o['fail'] ?? 0 ) ) );
		} catch ( Throwable $e ) { // réponse d'une forme inattendue : les autres réseaux continuent
			error_log( 'Aurea Vidéos, ' . $k . ' : ' . $e->getMessage() . ' ' . basename( $e->getFile() ) . ':' . $e->getLine() ); // phpcs:ignore
			self::$st[ $k ] = array_merge( array( 'ok' => '', 'base' => 0 ), $o, array( 'error' => 'Réponse inattendue du réseau, nouvel essai automatique.', 'fail' => 1 + (int) ( $o['fail'] ?? 0 ) ) );
		}
	}

	/** Enregistre une publication, note sa mise en ligne pour la notification. */
	private static function post( array $p, bool $first ): int {
		list( $id, $old ) = AV_Store::save_post( $p );
		if ( ! $first && 'published' === $p['status'] && ( $old ? 'scheduled' === $old['status'] : strtotime( $p['at'] . ' UTC' ) > time() - 6 * HOUR_IN_SECONDS ) ) {
			self::$new[ $id ] = $p['net'];
		}
		if ( 'error' === $p['status'] && ( ! $old || 'error' !== $old['status'] ) && ! $first ) {
			self::notify( 'n_problem', 'Publication refusée', self::NOMS[ $p['net'] ] . ' : ' . self::title( $id ) . '. ' . ( $p['error'] ?? '' ), "#/video?p=$id", "err$id" );
		}
		return $id;
	}

	private static function title( int $post ): string {
		return AV_Store::row( 'SELECT v.title FROM ' . AV_Store::t( 'videos' ) . ' v JOIN ' . AV_Store::t( 'posts' ) . ' p ON p.video_id=v.id WHERE p.id=%d', array( $post ) )['title'] ?? 'vidéo';
	}

	private static function notify( string $kind, string $title, string $body, string $url, string $tag ): void {
		if ( AV_Store::settings()[ $kind ] ) {
			AV_Push::send( $title, $body, $url, $tag );
		}
	}

	/** Les vidéos récentes sont relues à chaque passage, les anciennes une fois par jour. */
	private static function due( string $net ): array {
		$n = time();
		return array_filter( AV_Store::rows( 'SELECT id,ext,at,updated,views,goal FROM ' . AV_Store::t( 'posts' ) . " WHERE net=%s AND status='published' ORDER BY updated", array( $net ) ), function ( $p ) use ( $n ) {
			$age = $n - strtotime( $p['at'] . ' UTC' );
			return $n - strtotime( $p['updated'] . ' UTC' ) >= ( $age < 3 * DAY_IN_SECONDS ? 600 : ( $age < 30 * DAY_IN_SECONDS ? 3 * HOUR_IN_SECONDS : 20 * HOUR_IN_SECONDS ) );
		} );
	}

	private static function metrics( array $p, array $counts, array $extra, bool $first ): void {
		AV_Store::save_metrics( (int) $p['id'], $counts, $extra );
		$g = 0;
		foreach ( self::PALIER as $x ) {
			$g = (int) ( $counts['views'] ?? 0 ) >= $x ? $x : $g;
		}
		if ( $g > (int) $p['goal'] ) {
			AV_Store::run( 'UPDATE ' . AV_Store::t( 'posts' ) . ' SET goal=%d WHERE id=%d', array( $g, $p['id'] ) );
			if ( ! $first && $p['updated'] > '2000-01-02' ) {
				self::$goals[] = array( number_format( $g, 0, ',', "\u{202f}" ) . ' vues dépassées', self::title( (int) $p['id'] ) . ' sur ' . ( self::NOMS[ $p['net'] ?? '' ] ?? '' ), "#/video?p={$p['id']}", "goal{$p['id']}" );
			}
		}
	}

	private static function values( array $d ): array {
		$o = array();
		foreach ( $d['data'] ?? array() as $x ) {
			$o[ $x['name'] ] = $x['values'][0]['value'] ?? $x['total_value']['value'] ?? null;
		}
		return $o;
	}

	/** Copie sur le site une petite miniature par vidéo. */
	private static function thumbs(): void {
		$l = AV_Store::rows( 'SELECT v.id,p.thumb FROM ' . AV_Store::t( 'videos' ) . ' v JOIN ' . AV_Store::t( 'posts' ) . " p ON p.video_id=v.id WHERE v.img='' AND p.thumb<>'' ORDER BY v.id DESC, FIELD(p.net,'instagram','facebook','tiktok','youtube','google')" );
		$done = array();
		foreach ( $l as $r ) {
			if ( self::late() || count( $done ) >= 40 ) {
				break;
			}
			$n = isset( $done[ $r['id'] ] ) ? '' : self::image( $r['thumb'], 'v' . $r['id'], 270 );
			if ( $n ) {
				AV_Store::run( 'UPDATE ' . AV_Store::t( 'videos' ) . ' SET img=%s WHERE id=%d', array( $n, $r['id'] ) );
				$done[ $r['id'] ] = 1;
			}
		}
	}

	/** Copie une image réduite et renvoie le nom du fichier, vide en cas d'échec. Seuls les serveurs d'images des réseaux sont acceptés. */
	public static function image( string $url, string $nom, int $large ): string {
		if ( ! function_exists( 'wp_tempnam' ) ) {
			require_once ABSPATH . 'wp-admin/includes/file.php';
		}
		$dir = AV_Store::thumb_dir()[0];
		if ( 0 !== strpos( $url, 'https://' ) || ! preg_match( '/(^|\.)(cdninstagram\.com|fbcdn\.net|ytimg\.com|buffer\.com|buffer-media-uploads\.s3\.amazonaws\.com)$/', (string) wp_parse_url( $url, PHP_URL_HOST ) ) ) {
			return '';
		}
		$x = wp_safe_remote_get( $url, array( 'timeout' => 10, 'redirection' => 2, 'limit_response_size' => 8 * MB_IN_BYTES ) );
		if ( is_wp_error( $x ) || 200 !== (int) wp_remote_retrieve_response_code( $x ) || ! wp_mkdir_p( $dir ) ) {
			return '';
		}
		$tmp = wp_tempnam( 'aurea' );
		file_put_contents( $tmp, wp_remote_retrieve_body( $x ) ); // phpcs:ignore
		$e = @getimagesize( $tmp ) ? wp_get_image_editor( $tmp ) : null; // phpcs:ignore
		$n = '';
		if ( $e && ! is_wp_error( $e ) ) {
			$n = $nom . '-' . bin2hex( random_bytes( 6 ) ) . '.jpg';
			$e->resize( $large, null );
			$e->set_quality( 80 );
			$n = is_wp_error( $e->save( "$dir/$n", 'image/jpeg' ) ) ? '' : $n;
		}
		unlink( $tmp ); // phpcs:ignore
		return $n;
	}

	// ------------------------------------------------------------ Instagram

	private static function instagram( bool $first ): void {
		$a = self::account();
		if ( ! $a['ig'] ) {
			throw new AV_Error( 'Aucun compte Instagram professionnel n\'est relié à la page Facebook.' );
		}
		$after = '';
		for ( $i = 0; $i < 6; $i++ ) {
			$d = self::graph( $a['ig'] . '/media', array_filter( array( 'limit' => 50, 'after' => $after, 'fields' => 'id,permalink,caption,timestamp,media_type,thumbnail_url,like_count,comments_count' ) ) );
			foreach ( $d['data'] ?? array() as $m ) {
				if ( 'VIDEO' === ( $m['media_type'] ?? '' ) ) {
					self::post( array( 'net' => 'instagram', 'ext' => $m['id'], 'url' => $m['permalink'] ?? '', 'thumb' => $m['thumbnail_url'] ?? '', 'caption' => $m['caption'] ?? '', 'at' => self::utc( $m['timestamp'] ), 'status' => 'published' ), $first );
				}
			}
			$after = isset( $d['paging']['next'] ) ? ( $d['paging']['cursors']['after'] ?? '' ) : '';
			if ( ! $after || self::late() ) {
				break;
			}
		}
		foreach ( self::due( 'instagram' ) as $p ) {
			if ( self::late() ) {
				break;
			}
			try {
				$v = self::values( self::graph( $p['ext'] . '/insights', array( 'metric' => 'views,reach,saved,shares,likes,comments,total_interactions,ig_reels_avg_watch_time,ig_reels_video_view_total_time' ) ) );
			} catch ( AV_Error $e ) {
				if ( 100 !== $e->getCode() && 10 !== $e->getCode() ) {
					throw $e;
				}
				$v = array(); // publication sans statistiques (trop ancienne) : on passe à la suivante
			}
			try {
				$v += self::values( self::graph( $p['ext'] . '/insights', array( 'metric' => 'reels_skip_rate' ) ) );
			} catch ( AV_Error $e ) {
				unset( $e ); // mesure récente, absente sur certaines vidéos
			}
			self::metrics( $p + array( 'net' => 'instagram' ), array( 'views' => $v['views'] ?? null, 'reach' => $v['reach'] ?? null, 'likes' => $v['likes'] ?? null, 'comments' => $v['comments'] ?? null, 'shares' => $v['shares'] ?? null, 'saves' => $v['saved'] ?? null ),
				array( 'avg' => isset( $v['ig_reels_avg_watch_time'] ) ? $v['ig_reels_avg_watch_time'] / 1000 : null, 'total' => isset( $v['ig_reels_video_view_total_time'] ) ? $v['ig_reels_video_view_total_time'] / 1000 : null, 'skip' => $v['reels_skip_rate'] ?? null ), $first );
		}
		$d = self::graph( $a['ig'] . '/media', array( 'limit' => 50, 'fields' => 'id,permalink,comments.limit(50){id,username,text,timestamp,replies.limit(50){id,username,text,timestamp}}' ) );
		foreach ( $d['data'] ?? array() as $m ) {
			foreach ( $m['comments']['data'] ?? array() as $c ) {
				foreach ( array_merge( array( $c + array( 'parent' => '' ) ), array_map( function ( $r ) use ( $c ) { return $r + array( 'parent' => $c['id'] ); }, $c['replies']['data'] ?? array() ) ) as $x ) {
					self::comment( array( 'net' => 'instagram', 'ext' => $x['id'], 'post' => $m['id'], 'parent' => $x['parent'], 'author' => '@' . ( $x['username'] ?? '?' ), 'body' => $x['text'] ?? '', 'url' => $m['permalink'] ?? '', 'at' => $x['timestamp'], 'mine' => ( $x['username'] ?? '' ) === $a['user'] ), $first );
				}
			}
		}
	}

	// ------------------------------------------------------------ Facebook

	private static function facebook( bool $first ): void {
		$a = self::account();
		$l = self::graph( $a['page'] . '/scheduled_posts', array( 'limit' => 100, 'fields' => 'id,scheduled_publish_time,message,permalink_url,full_picture,attachments{target{id},media_type}' ), $a['token'] )['data'] ?? array();
		$k = array();
		foreach ( $l as $p ) {
			$k[] = $e = (string) ( $p['attachments']['data'][0]['target']['id'] ?? $p['id'] );
			self::post( array( 'net' => 'facebook', 'ext' => $e, 'url' => $p['permalink_url'] ?? '', 'thumb' => $p['full_picture'] ?? '', 'caption' => $p['message'] ?? '', 'at' => self::utc( $p['scheduled_publish_time'] ), 'status' => 'scheduled' ), $first );
		}
		$after = '';
		for ( $i = 0; $i < 6; $i++ ) {
			$d = self::graph( $a['page'] . '/video_reels', array_filter( array( 'limit' => 50, 'after' => $after, 'fields' => 'id,description,permalink_url,created_time,length,picture' ) ), $a['token'] );
			foreach ( $d['data'] ?? array() as $m ) {
				if ( in_array( (string) $m['id'], $k, true ) ) {
					continue;
				}
				$u = $m['permalink_url'] ?? '';
				self::post( array( 'net' => 'facebook', 'ext' => $m['id'], 'url' => 0 === strpos( $u, '/' ) ? 'https://www.facebook.com' . $u : $u, 'thumb' => $m['picture'] ?? '', 'caption' => $m['description'] ?? '', 'at' => self::utc( $m['created_time'] ), 'at_doubt' => true, 'status' => 'published' ), $first );
			}
			$after = isset( $d['paging']['next'] ) ? ( $d['paging']['cursors']['after'] ?? '' ) : '';
			if ( ! $after || self::late() ) {
				break;
			}
		}
		AV_Store::drop_scheduled( 'facebook', $k, gmdate( 'Y-m-d H:i:s', time() - 2 * HOUR_IN_SECONDS ) );
		foreach ( self::due( 'facebook' ) as $p ) {
			if ( self::late() ) {
				break;
			}
			try {
				$v = self::values( self::graph( $p['ext'] . '/video_insights', array(), $a['token'] ) );
				$r = self::graph( $p['ext'], array( 'fields' => 'length,likes.summary(true).limit(0),comments.summary(true).limit(0)' ), $a['token'] );
			} catch ( AV_Error $e ) {
				if ( 100 !== $e->getCode() && 10 !== $e->getCode() ) {
					throw $e;
				}
				$v = $v ?? array(); // vidéo supprimée ou sans statistiques : elle ne doit pas bloquer les autres
				$r = array();
			}
			$g = array();
			foreach ( (array) ( $v['post_video_retention_graph'] ?? array() ) as $s => $x ) {
				$g[ (int) $s ] = round( (float) $x, 3 );
			}
			ksort( $g );
			$views = $v['blue_reels_play_count'] ?? null;
			self::metrics( $p + array( 'net' => 'facebook' ), array( 'views' => $views, 'likes' => $r['likes']['summary']['total_count'] ?? null, 'comments' => $r['comments']['summary']['total_count'] ?? null, 'shares' => is_array( $v['post_video_social_actions'] ?? null ) ? ( $v['post_video_social_actions']['SHARE'] ?? 0 ) : null ),
				array( 'avg' => isset( $v['post_video_avg_time_watched'] ) ? $v['post_video_avg_time_watched'] / 1000 : null, 'total' => isset( $v['post_video_view_time'] ) ? $v['post_video_view_time'] / 1000 : null, 'replays' => $v['fb_reels_replay_count'] ?? null, 'followers' => $v['post_video_followers'] ?? null, 'retention' => $g ? array_values( $g ) : null, 'length' => $r['length'] ?? null ), $first );
		}
		foreach ( array( 'feed', 'video_reels' ) as $s ) {
			$d = self::graph( $a['page'] . "/$s", array( 'limit' => 25, 'fields' => ( 'feed' === $s ? 'id,attachments{target{id}}' : 'id' ) . ',comments.filter(stream).limit(50){id,message,created_time,from,permalink_url,parent{id}}' ), $a['token'] );
			foreach ( $d['data'] ?? array() as $m ) {
				foreach ( $m['comments']['data'] ?? array() as $c ) {
					$e = explode( '_', $c['id'] );
					$q = explode( '_', $c['parent']['id'] ?? '' );
					self::comment( array( 'net' => 'facebook', 'ext' => end( $e ), 'full' => $c['id'], 'post' => 'feed' === $s ? ( $m['attachments']['data'][0]['target']['id'] ?? '' ) : $m['id'], 'parent' => (string) end( $q ), 'author' => $c['from']['name'] ?? 'Nom masqué par Facebook', 'body' => $c['message'] ?? '', 'url' => $c['permalink_url'] ?? '', 'at' => $c['created_time'], 'mine' => ( $c['from']['id'] ?? '' ) === $a['page'] ), $first );
				}
			}
		}
	}

	// ------------------------------------------------------------ TikTok, YouTube et fiche Google (Buffer)

	private static function buffer( bool $first ): void {
		$o    = self::org()['id'];
		$map  = array( 'tiktok' => 'tiktok', 'youtube' => 'youtube', 'googlebusiness' => 'google' );
		$l    = array();
		$ch   = array();
		$next = null;
		for ( $i = 0; $i < 12; $i++ ) {
			$d = self::gql( 'query($o:OrganizationId!,$a:String){posts(first:100,after:$a,input:{organizationId:$o}){edges{node{id channelId channelService status dueAt sentAt externalLink text error{message} assets{thumbnail type} metrics{type value unit} metadata{... on YoutubePostMetadata{title}}}}pageInfo{hasNextPage endCursor}}}', array( 'o' => $o, 'a' => $next ) )['posts'] ?? null;
			if ( ! is_array( $d ) || ! is_array( $d['edges'] ?? null ) || ! isset( $d['pageInfo'] ) ) { // jamais prise pour une liste vide : les vidéos programmées disparaîtraient
				throw new AV_Error( 'Réponse incomplète de Buffer, nouvel essai automatique.' );
			}
			foreach ( $d['edges'] as $e ) {
				$l[] = $e['node'];
			}
			$next = $d['pageInfo']['hasNextPage'] ? $d['pageInfo']['endCursor'] : null;
			if ( ! $next ) {
				break;
			}
		}
		usort( $l, function ( $a, $b ) { return (int) ( 'googlebusiness' === $a['channelService'] ) - (int) ( 'googlebusiness' === $b['channelService'] ); } ); // la fiche Google se range par heure, donc en dernier
		$st   = array( 'sent' => 'published', 'scheduled' => 'scheduled', 'sending' => 'scheduled', 'error' => 'error' );
		$keep = array( 'tiktok' => array(), 'youtube' => array(), 'google' => array() );
		foreach ( $l as $p ) {
			$net = $map[ $p['channelService'] ] ?? '';
			if ( ! $net || ! isset( $st[ $p['status'] ] ) || ! ( $p['sentAt'] ?: $p['dueAt'] ) ) {
				continue;
			}
			$ch[ $p['channelId'] ] = 1;
			$keep[ $net ][]        = $p['id'];
			$u     = (string) $p['externalLink'];
			$thumb = (string) ( $p['assets'][0]['thumbnail'] ?? '' );
			if ( 'youtube' === $net && preg_match( '~(?:shorts/|v=|youtu\.be/)([\w-]{11})~', $u, $m ) ) {
				$thumb = "https://i.ytimg.com/vi/{$m[1]}/hqdefault.jpg";
				AV_Store::adopt( $p['id'], $m[1] );
			}
			$s  = $st[ $p['status'] ];
			$id = self::post( array( 'net' => $net, 'ext' => $p['id'], 'url' => $u, 'thumb' => $thumb, 'title' => $p['metadata']['title'] ?? '', 'caption' => (string) $p['text'], 'at' => self::utc( 'published' === $s && $p['sentAt'] ? $p['sentAt'] : $p['dueAt'] ), 'status' => $s, 'error' => $p['error']['message'] ?? '' ), $first );
			if ( 'published' === $s && $p['metrics'] ) {
				$v = array_column( $p['metrics'], 'value', 'type' );
				self::metrics( AV_Store::row( 'SELECT id,net,updated,goal FROM ' . AV_Store::t( 'posts' ) . ' WHERE id=%d', array( $id ) ), array( 'views' => $v['views'] ?? $v['impressions'] ?? null, 'reach' => $v['reach'] ?? $v['viewers'] ?? null, 'likes' => $v['likes'] ?? $v['reactions'] ?? null, 'comments' => $v['comments'] ?? null, 'shares' => $v['shares'] ?? null, 'saves' => $v['saves'] ?? null ),
					array( 'avg' => $v['averageTimeWatched'] ?? null, 'total' => $v['totalTimeWatched'] ?? null, 'clicks' => $v['clicks'] ?? null, 'followers' => $v['follows'] ?? null ), $first );
			}
		}
		foreach ( $keep as $net => $ids ) {
			AV_Store::drop_scheduled( $net, 'youtube' === $net ? array_merge( $ids, self::youtube_prevues( true ) ) : $ids );
		}
		if ( ! $ch ) {
			return;
		}
		$d = self::gql( 'query($i:EngagementInboxByChannelIdsInput!){engagementInboxByChannelIds(first:100,input:$i){edges{node{id serviceType publishedAt isOwnEngagement parentId publicUrl author{username name} ... on Comment{text postId}}}}}', array( 'i' => array( 'organizationId' => $o, 'engagementType' => 'comment', 'channelIds' => array_keys( $ch ) ) ) );
		foreach ( $d['engagementInboxByChannelIds']['edges'] ?? array() as $e ) {
			$n = $e['node'];
			if ( isset( $map[ $n['serviceType'] ] ) && $n['publishedAt'] && ! ( 'youtube' === $n['serviceType'] && AV_Youtube::relie() ) ) {
				self::comment( array( 'net' => $map[ $n['serviceType'] ], 'ext' => $n['id'], 'post' => (string) ( $n['postId'] ?? '' ), 'parent' => (string) $n['parentId'], 'author' => $n['author']['name'] ?: (string) $n['author']['username'], 'body' => explode( "\n\n(Translated by Google)", (string) ( $n['text'] ?? '' ) )[0], 'url' => (string) $n['publicUrl'], 'at' => $n['publishedAt'], 'mine' => (bool) $n['isOwnEngagement'] ), $first );
			}
		}
	}

	// ------------------------------------------------------------ YouTube (flux public officiel de la chaîne)

	/** Chaînes YouTube reliées à Buffer, ou celle indiquée dans les réglages. */
	private static function channels(): array {
		$own = AV_Store::settings()['youtube'];
		if ( $own ) {
			return array( $own );
		}
		$c = get_option( AV_Store::opt( 'chaines' ), array() );
		if ( ! empty( $c['ids'] ) && $c['at'] > time() - DAY_IN_SECONDS ) {
			return $c['ids'];
		}
		$ids = array();
		$has = false;
		foreach ( self::gql( 'query($o:OrganizationId!){channels(input:{organizationId:$o}){id service serviceId externalLink}}', array( 'o' => self::org()['id'] ) )['channels'] ?? array() as $x ) {
			if ( 'youtube' === ( $x['service'] ?? '' ) ) {
				$has = true;
				if ( preg_match( '~(?:^|[/ ])(UC[\w-]{22})(?![\w-])~', ( $x['serviceId'] ?? '' ) . ' ' . ( $x['externalLink'] ?? '' ), $m ) ) {
					$ids[] = $m[1];
				}
			}
		}
		if ( $has && ! $ids ) {
			throw new AV_Error( 'Chaîne YouTube non reconnue : indiquez son identifiant dans les réglages.' );
		}
		update_option( AV_Store::opt( 'chaines' ), array( 'ids' => $ids, 'at' => time() ), false );
		return $ids;
	}

	/** Buffer ne rafraîchit les vues qu'une fois par jour et ignore ce qui est publié directement sur YouTube : le flux public complète les 15 dernières vidéos. */
	private static function youtube( bool $first ): void {
		if ( ! AV_Youtube::relie() ) {
			foreach ( self::channels() as $c ) {
				foreach ( self::flux( $c ) as $v ) {
					self::youtube_une( $v, $first );
				}
			}
			return;
		}
		$k = array();
		foreach ( AV_Youtube::videos() as $v ) {
			if ( $v['etat'] && $v['at'] ) {
				self::youtube_une( $v, $first );
				$k[] = 'yt:' . $v['vid'];
			}
		}
		AV_Store::drop_scheduled( 'youtube', array_merge( $k, self::youtube_prevues( false ) ) );
		$neuf = AV_Youtube::premier_fil();
		$t    = AV_Store::t( 'comments' );
		foreach ( AV_Youtube::commentaires() as $c ) {
			// Déjà reçu par Buffer, avec un autre identifiant : même texte, même minute.
			if ( AV_Store::row( "SELECT id FROM $t WHERE net='youtube' AND ext NOT LIKE 'yt:%%' AND body=%s AND ABS(TIMESTAMPDIFF(SECOND,at,%s))<=120", array( mb_substr( $c['texte'], 0, 4000 ), self::utc( $c['at'] ) ) ) ) {
				continue;
			}
			$p = $c['video'] ? self::youtube_connue( $c['video'] ) : null;
			self::comment( array( 'net' => 'youtube', 'ext' => 'yt:' . $c['id'], 'post' => $p['ext'] ?? '', 'parent' => $c['parent'] ? 'yt:' . $c['parent'] : '', 'author' => $c['auteur'], 'body' => $c['texte'], 'url' => $c['url'], 'at' => $c['at'], 'mine' => $c['moi'] ), $first || $neuf );
		}
	}

	/** Publications YouTube programmées : par l'API de Google (true) ou par Buffer (false). Chaque lecture ne range que les siennes. */
	private static function youtube_prevues( bool $api ): array {
		return array_column( AV_Store::rows( 'SELECT ext FROM ' . AV_Store::t( 'posts' ) . " WHERE net='youtube' AND status='scheduled' AND ext " . ( $api ? '' : 'NOT ' ) . "LIKE 'yt:%'" ), 'ext' );
	}

	private static function youtube_connue( string $vid ): ?array {
		return AV_Store::row( 'SELECT id,net,ext,status,updated,goal FROM ' . AV_Store::t( 'posts' ) . " WHERE net='youtube' AND (ext=%s OR url LIKE %s) ORDER BY ext=%s LIMIT 1", array( "yt:$vid", '%' . $GLOBALS['wpdb']->esc_like( $vid ) . '%', "yt:$vid" ) );
	}

	/** Flux public de la chaîne : les 15 dernières vidéos, sans connexion. */
	private static function flux( string $c ): array {
		$r = wp_remote_get( "https://www.youtube.com/feeds/videos.xml?channel_id=$c", array( 'timeout' => 15, 'redirection' => 2, 'limit_response_size' => 1500000 ) );
		$x = is_wp_error( $r ) || 200 !== (int) wp_remote_retrieve_response_code( $r ) ? '' : wp_remote_retrieve_body( $r );
		if ( false === strpos( $x, '<feed' ) ) {
			throw new AV_Error( 'YouTube ne répond pas pour le moment, nouvel essai automatique.' );
		}
		preg_match_all( '~<entry>(.*?)</entry>~s', $x, $all );
		$get = function ( string $e, string $re ) { return preg_match( $re, $e, $m ) ? trim( html_entity_decode( $m[1], ENT_QUOTES | ENT_XML1, 'UTF-8' ) ) : ''; };
		$o   = array();
		foreach ( array_reverse( $all[1] ) as $e ) {
			$vid = $get( $e, '~<yt:videoId>([\w-]{11})</yt:videoId>~' );
			$at  = strtotime( $get( $e, '~<published>([^<]+)</published>~' ) );
			if ( ! $vid || ! $at || $at > time() ) {
				continue;
			}
			$v   = $get( $e, '~<media:statistics views="(\d+)"~' );
			$l   = $get( $e, '~<media:starRating count="(\d+)"~' );
			$o[] = array( 'vid' => $vid, 'at' => $at, 'etat' => 'published', 'titre' => $get( $e, '~<title>(.*?)</title>~s' ), 'texte' => $get( $e, '~<media:description>(.*?)</media:description>~s' ), 'views' => '' === $v ? null : (int) $v, 'likes' => '' === $v || '' === $l ? null : (int) $l, 'comments' => null, 'erreur' => '' );
		}
		return $o;
	}

	private static function youtube_une( array $v, bool $first ): void {
		$vid = $v['vid'];
		$at  = $v['at'];
		$p   = self::youtube_connue( $vid );
		if ( ! $p && 'published' === $v['etat'] ) { // connue de Buffer, mais sans son adresse : même heure et même sujet
			$t = AV_Groupe::trait_de( $v['titre'], $v['texte'], self::utc( $at ), 'youtube' );
			foreach ( AV_Store::rows( 'SELECT id,net,ext,status,updated,goal,caption,at FROM ' . AV_Store::t( 'posts' ) . " WHERE net='youtube' AND status<>'error' AND ext NOT LIKE 'yt:%%' AND url NOT REGEXP %s AND at BETWEEN %s AND %s ORDER BY ABS(TIMESTAMPDIFF(SECOND,at,%s))", array( '(shorts/|v=|youtu[.]be/)', self::utc( $at - 3 * HOUR_IN_SECONDS ), self::utc( $at + 3 * HOUR_IN_SECONDS ), self::utc( $at ) ) ) as $o ) {
				if ( AV_Groupe::rang( $t, AV_Groupe::trait_de( '', $o['caption'], $o['at'], 'youtube' ) ) ) {
					$p = $o;
					AV_Store::run( 'UPDATE ' . AV_Store::t( 'posts' ) . " SET url=%s,thumb=%s,at=%s WHERE id=%d", array( "https://www.youtube.com/watch?v=$vid", "https://i.ytimg.com/vi/$vid/hqdefault.jpg", self::utc( $at ), $p['id'] ) );
					break;
				}
			}
		}
		if ( $p && 0 !== strpos( $p['ext'], 'yt:' ) ) { // en ligne sur YouTube, même si Buffer ne l'a pas encore noté
			if ( 'published' === $v['etat'] ) {
				AV_Store::run( 'UPDATE ' . AV_Store::t( 'posts' ) . " SET status='published',error='' WHERE id=%d AND status<>'published'", array( $p['id'] ) );
			}
		} elseif ( ! $p || $p['status'] !== $v['etat'] || 'published' !== $v['etat'] ) {
			$id = self::post( array( 'net' => 'youtube', 'ext' => "yt:$vid", 'url' => "https://www.youtube.com/watch?v=$vid", 'thumb' => "https://i.ytimg.com/vi/$vid/hqdefault.jpg", 'title' => $v['titre'], 'caption' => $v['texte'] ?: $v['titre'], 'at' => self::utc( $at ), 'status' => $v['etat'], 'error' => $v['erreur'] ), $first );
			$p  = AV_Store::row( 'SELECT id,net,updated,goal FROM ' . AV_Store::t( 'posts' ) . ' WHERE id=%d', array( $id ) );
		}
		if ( 'published' === $v['etat'] && null !== $v['views'] ) {
			self::metrics( $p, array( 'views' => $v['views'], 'likes' => $v['likes'], 'comments' => $v['comments'] ), array(), $first );
		}
	}

	// ------------------------------------------------------------ commentaires

	private static function comment( array $c, bool $first ): void {
		$t = AV_Store::t( 'comments' );
		if ( AV_Store::row( "SELECT id FROM $t WHERE net=%s AND ext=%s", array( $c['net'], $c['ext'] ) ) ) {
			return;
		}
		$at = self::utc( $c['at'] );
		$p  = $c['post'] ? AV_Store::row( 'SELECT id FROM ' . AV_Store::t( 'posts' ) . ' WHERE net=%s AND ext=%s', array( $c['net'], $c['post'] ) ) : null;
		$st = $c['mine'] || ( $first && strtotime( "$at UTC" ) < time() - 40 * DAY_IN_SECONDS ) ? 'done' : 'todo';
		AV_Store::run( "INSERT IGNORE INTO $t (post_id,net,ext,parent,full_id,author,body,url,at,mine,state) VALUES (%d,%s,%s,%s,%s,%s,%s,%s,%s,%d,%s)", array( $p['id'] ?? 0, $c['net'], $c['ext'], $c['parent'], $c['full'] ?? '', mb_substr( $c['author'], 0, 190 ), mb_substr( $c['body'], 0, 4000 ), AV_Store::link( $c['url'] ), $at, $c['mine'] ? 1 : 0, $st ) );
		if ( $c['mine'] ) { // déjà répondu depuis le réseau : le commentaire est traité
			if ( $c['parent'] ) {
				AV_Store::run( "UPDATE $t SET state='done' WHERE net=%s AND state='todo' AND at<=%s AND (ext=%s OR parent=%s)", array( $c['net'], $at, $c['parent'], $c['parent'] ) );
			}
			return;
		}
		if ( $c['parent'] && AV_Store::row( "SELECT id FROM $t WHERE net=%s AND parent=%s AND mine=1 AND at>=%s", array( $c['net'], $c['parent'], $at ) ) ) {
			AV_Store::run( "UPDATE $t SET state='done' WHERE net=%s AND ext=%s", array( $c['net'], $c['ext'] ) );
			return;
		}
		if ( ! $first && 'todo' === $st ) {
			self::notify( 'n_comment', $c['author'] . ' sur ' . self::NOMS[ $c['net'] ], $c['body'] ?: 'Nouveau commentaire', '#/commentaires', 'c' . $c['net'] . $c['ext'] );
		}
	}

	/** Réponse envoyée depuis l'application, après le délai d'annulation. */
	public static function reply( int $id, string $text ): void {
		$t = AV_Store::t( 'comments' );
		$c = AV_Store::row( "SELECT * FROM $t WHERE id=%d AND mine=0", array( $id ) );
		if ( ! $c ) {
			throw new AV_Error( 'Commentaire introuvable.' );
		}
		$text = trim( $text );
		if ( '' === $text || mb_strlen( $text ) > 1000 ) {
			throw new AV_Error( 'Écrivez une réponse de 1 000 caractères au plus.' );
		}
		if ( 'instagram' === $c['net'] ) {
			$r = self::graph( ( $c['parent'] ?: $c['ext'] ) . '/replies', array( 'message' => $text ), '', 'POST' )['id'] ?? '';
		} elseif ( 'facebook' === $c['net'] ) {
			$a = self::account();
			$f = $c['full_id'] ?: $c['ext']; // une réponse se place sous le premier commentaire du fil
			$f = $c['parent'] && strpos( $f, '_' ) ? strtok( $f, '_' ) . '_' . $c['parent'] : $f;
			$r = self::graph( $f . '/comments', array( 'message' => $text ), $a['token'], 'POST' )['id'] ?? '';
			$r = explode( '_', $r );
			$r = end( $r );
		} elseif ( 'youtube' === $c['net'] && 0 === strpos( $c['ext'], 'yt:' ) ) {
			$r = AV_Youtube::repondre( substr( $c['parent'] ?: $c['ext'], 3 ), $text );
			$r = $r ? "yt:$r" : '';
		} else {
			$x = self::gql( 'mutation($i:ReplyToEngagementInput!){replyToEngagement(input:$i){__typename ... on LimitReachedError{message} ... on VoidMutationError{message}}}', array( 'i' => array( 'engagementId' => $c['ext'], 'engagementType' => 'comment', 'text' => $text ) ) )['replyToEngagement'];
			if ( ! empty( $x['message'] ) ) {
				throw new AV_Error( 'Buffer : ' . $x['message'] );
			}
			$r = '';
		}
		if ( $r ) {
			AV_Store::run( "INSERT IGNORE INTO $t (post_id,net,ext,parent,author,body,url,at,mine,state) VALUES (%d,%s,%s,%s,%s,%s,%s,%s,1,'done')", array( $c['post_id'], $c['net'], $r, $c['parent'] ?: $c['ext'], 'Aurea Media', $text, $c['url'], gmdate( 'Y-m-d H:i:s' ) ) );
		}
		AV_Store::run( "UPDATE $t SET state='done' WHERE id=%d", array( $id ) );
	}

	// ------------------------------------------------------------ notifications

	private static function events(): void {
		$by = array();
		foreach ( self::$new as $id => $net ) {
			$v = AV_Store::row( 'SELECT v.id,v.title FROM ' . AV_Store::t( 'videos' ) . ' v JOIN ' . AV_Store::t( 'posts' ) . ' p ON p.video_id=v.id WHERE p.id=%d', array( $id ) );
			if ( $v ) {
				$by[ $v['id'] ]['t']   = $v['title'];
				$by[ $v['id'] ]['n'][] = self::NOMS[ $net ];
			}
		}
		foreach ( $by as $id => $x ) {
			self::notify( 'n_published', $x['t'] . ' est en ligne', 'Publiée sur ' . implode( ', ', array_unique( $x['n'] ) ), "#/video?id=$id", "pub$id" );
		}
		if ( count( self::$goals ) > 2 ) { // plusieurs paliers d'un coup : un seul message
			self::notify( 'n_milestone', count( self::$goals ) . ' paliers de vues dépassés', implode( ', ', array_column( self::$goals, 1 ) ), '#/videos?tri=views', 'goals' );
		} else {
			foreach ( self::$goals as $g ) {
				self::notify( 'n_milestone', ...$g );
			}
		}
		$p   = AV_Store::t( 'posts' );
		$ago = function ( $m ) { return gmdate( 'Y-m-d H:i:s', time() - $m * 60 ); };
		if ( ! empty( self::$st['instagram']['ok'] ) && ! self::$st['instagram']['fail'] ) { // en ligne ailleurs depuis 45 minutes, mais pas sur Instagram
			foreach ( AV_Store::rows( "SELECT MIN(a.id) id,a.video_id FROM $p a WHERE a.status='published' AND a.net<>'instagram' AND a.at BETWEEN %s AND %s AND a.alerted=0 AND NOT EXISTS (SELECT 1 FROM $p b WHERE b.video_id=a.video_id AND (b.net='instagram' OR b.alerted=1)) GROUP BY a.video_id", array( $ago( 720 ), $ago( 45 ) ) ) as $r ) {
				AV_Store::run( "UPDATE $p SET alerted=1 WHERE id=%d", array( $r['id'] ) );
				self::notify( 'n_problem', 'Pas encore sur Instagram', self::title( (int) $r['id'] ) . ' est en ligne ailleurs depuis plus de 45 minutes.', "#/video?id={$r['video_id']}", "ig{$r['video_id']}" );
			}
		}
		foreach ( AV_Store::rows( "SELECT id,net FROM $p WHERE status='scheduled' AND alerted=0 AND at BETWEEN %s AND %s", array( $ago( 1440 ), $ago( 45 ) ) ) as $r ) {
			AV_Store::run( "UPDATE $p SET alerted=1 WHERE id=%d", array( $r['id'] ) );
			self::notify( 'n_problem', 'Publication en retard', self::title( (int) $r['id'] ) . ' devait sortir sur ' . self::NOMS[ $r['net'] ] . '.', "#/video?p={$r['id']}", "late{$r['id']}" );
		}
		self::hot();
		foreach ( array( 'instagram', 'facebook', 'buffer', 'youtube' ) as $k ) {
			if ( 3 === (int) ( self::$st[ $k ]['fail'] ?? 0 ) ) {
				self::notify( 'n_problem', 'Connexion ' . ( 'buffer' === $k ? 'Buffer' : self::NOMS[ $k ] ) . ' interrompue', self::$st[ $k ]['error'], '#/reglages', "net$k" );
			}
		}
	}

	/**
	 * Une vidéo de moins de trois jours qui fait au moins deux fois et demie les vues des autres au même âge : un message, une seule fois par vidéo.
	 * La comparaison se fait réseau par réseau, avec la médiane des seize publications d'avant.
	 */
	private static function hot(): void {
		if ( ! AV_Store::settings()['n_hot'] ) {
			return;
		}
		$tz    = wp_timezone();
		$local = function ( $s ) use ( $tz ) { return strtotime( ( new DateTimeImmutable( $s, new DateTimeZone( 'UTC' ) ) )->setTimezone( $tz )->format( 'Y-m-d' ) . ' UTC' ); };
		$ps    = AV_Store::rows( 'SELECT p.id,p.video_id,p.net,p.at,p.views FROM ' . AV_Store::t( 'posts' ) . ' p JOIN ' . AV_Store::t( 'videos' ) . " v ON v.id=p.video_id WHERE p.status='published' AND p.net<>'google' AND v.hidden=0 AND p.updated>'2000-01-02' ORDER BY p.at DESC LIMIT 600" );
		$new   = array_filter( $ps, function ( $p ) { $a = time() - strtotime( $p['at'] . ' UTC' ); return $a >= 2 * HOUR_IN_SECONDS && $a < 3 * DAY_IN_SECONDS; } );
		if ( ! $new ) {
			return;
		}
		$told  = array_map( 'intval', (array) get_option( AV_Store::opt( 'hot' ), array() ) );
		$first = AV_Store::first();
		$by    = array();
		foreach ( $new as $p ) {
			if ( in_array( (int) $p['video_id'], $told, true ) ) {
				continue;
			}
			$k   = (int) round( ( $local( gmdate( 'Y-m-d H:i:s' ) ) - $local( $p['at'] ) ) / DAY_IN_SECONDS );
			$ref = array();
			foreach ( $ps as $o ) {
				if ( $o['net'] === $p['net'] && $o['at'] < $p['at'] && ! empty( $first[ (int) $o['id'] ][ $k ] ) && count( $ref ) < 16 ) {
					$ref[] = $first[ (int) $o['id'] ][ $k ];
				}
			}
			$n = count( $ref );
			if ( $n < 5 ) {
				continue;
			}
			sort( $ref );
			$m = $n % 2 ? $ref[ intdiv( $n, 2 ) ] : ( $ref[ $n / 2 - 1 ] + $ref[ $n / 2 ] ) / 2;
			$by[ (int) $p['video_id'] ][] = array( log( ( $p['views'] + 5 ) / ( $m + 5 ) ), (int) $p['views'], $p['net'], (int) $p['id'] );
		}
		foreach ( $by as $id => $l ) {
			$x = exp( array_sum( array_column( $l, 0 ) ) / count( $l ) );
			if ( $x < 2.5 || array_sum( array_column( $l, 1 ) ) < 200 ) {
				continue;
			}
			rsort( $l );
			$told[] = $id;
			self::notify( 'n_hot', self::title( $l[0][3] ) . ' décolle', number_format( $x, 1, ',', '' ) . ' fois plus de vues que vos autres vidéos au même âge, surtout sur ' . self::NOMS[ $l[0][2] ] . '. Répondez aux commentaires pendant que ça monte.', "#/video?id=$id", "hot$id" );
			update_option( AV_Store::opt( 'hot' ), array_slice( $told, -200 ), false );
		}
	}
}
