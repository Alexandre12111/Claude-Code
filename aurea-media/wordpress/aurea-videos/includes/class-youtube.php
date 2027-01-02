<?php
/**
 * YouTube relié en direct par l'API de Google, avec le projet Google de l'utilisateur (quota pour lui seul).
 * L'application lit ses vidéos et ses commentaires. La conversation Claude déjà reliée au site (mot de passe d'application) peut envoyer une vidéo,
 * tout de suite ou programmée : YouTube la publie lui même à l'heure dite. Aucune route ne supprime une vidéo et aucune clé ne ressort d'ici.
 */
defined( 'ABSPATH' ) || exit;

class AV_Youtube {

	const API    = 'https://www.googleapis.com/youtube/v3/';
	const DEPOT  = 'https://www.googleapis.com/upload/youtube/v3/';
	const JETON  = 'https://oauth2.googleapis.com/token';
	const PORTEE = 'https://www.googleapis.com/auth/youtube.force-ssl'; // envoi, lecture, commentaires et réponses
	const BLOC   = 262144; // un morceau d'envoi est un multiple de 256 Ko

	private static string $acces = '';

	public static function init(): void {
		add_action( 'rest_api_init', function () {
			foreach ( array( '' => 'GET etat', '/videos' => 'GET liste', '/commentaires' => 'GET fil', '/envoi' => 'POST envoi', '/morceau' => 'POST morceau', '/suite' => 'POST suite', '/miniature' => 'POST miniature' ) as $r => $x ) {
				list( $m, $f ) = explode( ' ', $x );
				register_rest_route( AV_Lien::ESPACE, "/youtube$r", array( 'methods' => $m, 'permission_callback' => array( __CLASS__, 'autorise' ), 'callback' => function ( $q ) use ( $f ) { return self::servir( $f, $q ); } ) );
			}
		} );
	}

	// ------------------------------------------------------------ connexion

	public static function relie(): bool {
		return '' !== AV_Store::secret( 'yt_renouv' );
	}

	private static function chaine_connue(): array {
		return (array) get_option( AV_Store::opt( 'yt_chaine' ), array() );
	}

	public static function retour_url(): string {
		return home_url( '/' . AV_SLUG . '/youtube/retour' );
	}

	/** Ce que l'application affiche, sans aucune clé. */
	public static function resume(): array {
		return array( 'relie' => self::relie(), 'nom' => self::chaine_connue()['nom'] ?? '', 'retour' => self::retour_url(), 'cle' => '' !== AV_Store::secret( 'yt_id_neuf' ) || self::relie(), 'erreur' => (string) get_transient( 'av_yt_erreur' ) );
	}

	/** Garde les clés du projet Google et donne l'adresse de la page d'accord de Google. Les anciennes clés servent jusqu'à la réussite. */
	public static function preparer( string $id, string $cle ): string {
		$id  = trim( $id );
		$cle = trim( $cle );
		if ( '' !== $id || '' !== $cle ) {
			if ( ! preg_match( '/^[\w-]+(\.[\w-]+)*\.apps\.googleusercontent\.com$/', $id ) ) {
				throw new AV_Error( 'L\'ID client se termine par « .apps.googleusercontent.com ». Copiez le en entier.' );
			}
			AV_Store::save_secret( 'yt_id_neuf', $id );
			AV_Store::save_secret( 'yt_cle_neuf', $cle );
		}
		$id = AV_Store::secret( 'yt_id_neuf' ) ?: AV_Store::secret( 'yt_id' );
		if ( ! $id || ! ( AV_Store::secret( 'yt_cle_neuf' ) ?: AV_Store::secret( 'yt_cle' ) ) ) {
			throw new AV_Error( 'Collez l\'ID client et le code secret du client.' );
		}
		delete_transient( 'av_yt_erreur' );
		$etat = AV_Auth::b64( random_bytes( 32 ) );
		$preuve = AV_Auth::b64( random_bytes( 48 ) );
		set_transient( 'av_yt_' . substr( hash( 'sha256', $etat ), 0, 40 ), $preuve, 15 * MINUTE_IN_SECONDS );
		return 'https://accounts.google.com/o/oauth2/v2/auth?' . http_build_query( array( 'client_id' => $id, 'redirect_uri' => self::retour_url(), 'response_type' => 'code', 'scope' => self::PORTEE, 'access_type' => 'offline', 'prompt' => 'consent select_account', 'state' => $etat, 'code_challenge' => AV_Auth::b64( hash( 'sha256', $preuve, true ) ), 'code_challenge_method' => 'S256' ), '', '&', PHP_QUERY_RFC3986 );
	}

	/** Retour de Google. « state » est un secret à usage unique créé par une session ouverte de l'application : sans lui, rien n'est accepté. */
	public static function revenir(): void {
		nocache_headers();
		$etat = is_string( $_GET['state'] ?? null ) ? $_GET['state'] : ''; // phpcs:ignore
		$code = is_string( $_GET['code'] ?? null ) ? wp_unslash( $_GET['code'] ) : ''; // phpcs:ignore
		$cle    = 'av_yt_' . substr( hash( 'sha256', $etat ), 0, 40 );
		$preuve = $etat ? get_transient( $cle ) : false;
		if ( ! $preuve ) {
			wp_safe_redirect( home_url( '/' . AV_SLUG . '/#/reglages' ) );
			exit;
		}
		delete_transient( $cle );
		try {
			if ( '' === $code ) {
				throw new AV_Error( 'L\'accord n\'a pas été donné chez Google. Vous pouvez recommencer.' );
			}
			self::conclure( $code, $preuve );
		} catch ( AV_Error $e ) {
			set_transient( 'av_yt_erreur', $e->getMessage(), HOUR_IN_SECONDS );
		}
		wp_safe_redirect( home_url( '/' . AV_SLUG . '/#/reglages?yt=1' ) );
		exit;
	}

	private static function conclure( string $code, string $preuve ): void {
		$id  = AV_Store::secret( 'yt_id_neuf' ) ?: AV_Store::secret( 'yt_id' );
		$cle = AV_Store::secret( 'yt_cle_neuf' ) ?: AV_Store::secret( 'yt_cle' );
		$d   = self::demander_jeton( array( 'grant_type' => 'authorization_code', 'code' => $code, 'client_id' => $id, 'client_secret' => $cle, 'redirect_uri' => self::retour_url(), 'code_verifier' => $preuve ) );
		if ( empty( $d['refresh_token'] ) || false === strpos( ' ' . ( $d['scope'] ?? '' ) . ' ', ' ' . self::PORTEE . ' ' ) ) {
			throw new AV_Error( 'L\'accès à YouTube n\'a pas été accordé en entier. Recommencez en laissant la case YouTube cochée.' );
		}
		$avant       = self::$acces;
		self::$acces = $d['access_token'];
		try {
			$c = self::chaine();
		} catch ( AV_Error $e ) {
			self::$acces = $avant;
			throw $e;
		}
		foreach ( array( 'yt_id' => $id, 'yt_cle' => $cle, 'yt_renouv' => $d['refresh_token'] ) as $k => $v ) {
			AV_Store::save_secret( $k, $v );
		}
		self::garder( $d );
		AV_Store::save_secret( 'yt_id_neuf', '' );
		AV_Store::save_secret( 'yt_cle_neuf', '' );
		$o = self::chaine_connue();
		update_option( AV_Store::opt( 'yt_chaine' ), $c + array( 'fil' => ( $o['id'] ?? '' ) === $c['id'] ? ( $o['fil'] ?? 0 ) : 0 ), false );
	}

	public static function couper(): void {
		$r = AV_Store::secret( 'yt_renouv' );
		if ( $r ) { // l'accès est aussi retiré chez Google ; en cas d'échec il est tout de même effacé ici
			wp_remote_post( 'https://oauth2.googleapis.com/revoke', array( 'timeout' => 10, 'body' => array( 'token' => $r ) ) );
		}
		foreach ( array( 'yt_id', 'yt_cle', 'yt_id_neuf', 'yt_cle_neuf', 'yt_renouv', 'yt_acces' ) as $k ) {
			AV_Store::save_secret( $k, '' );
		}
		delete_option( AV_Store::opt( 'yt_chaine' ) );
		delete_option( AV_Store::opt( 'yt_fin' ) );
		delete_transient( 'av_yt_erreur' );
		self::$acces = '';
	}

	private static function demander_jeton( array $q ): array {
		$r = wp_remote_post( self::JETON, array( 'timeout' => 20, 'redirection' => 0, 'body' => $q ) );
		$d = is_wp_error( $r ) ? null : json_decode( wp_remote_retrieve_body( $r ), true );
		if ( ! is_array( $d ) ) {
			throw new AV_Error( 'Google ne répond pas pour le moment, nouvel essai automatique.' );
		}
		if ( empty( $d['access_token'] ) ) {
			$m = array( 'invalid_client' => 'L\'ID client ou le code secret est refusé par Google. Vérifiez les deux.', 'invalid_grant' => 'refresh_token' === $q['grant_type'] ? 'L\'accès à YouTube a expiré ou a été retiré : reliez la chaîne de nouveau.' : 'Le lien de Google a expiré. Recommencez la connexion.', 'redirect_uri_mismatch' => 'L\'adresse de retour n\'est pas enregistrée dans votre projet Google. Copiez la telle quelle.' );
			throw new AV_Error( $m[ $d['error'] ?? '' ] ?? 'Google a refusé la connexion : ' . mb_substr( sanitize_text_field( (string) ( $d['error_description'] ?? $d['error'] ?? 'erreur' ) ), 0, 160 ) );
		}
		return $d;
	}

	private static function garder( array $d ): void {
		self::$acces = $d['access_token'];
		AV_Store::save_secret( 'yt_acces', $d['access_token'] );
		update_option( AV_Store::opt( 'yt_fin' ), time() + (int) ( $d['expires_in'] ?? 3600 ) - 120, false );
	}

	private static function jeton( bool $neuf = false ): string {
		if ( ! $neuf && self::$acces ) {
			return self::$acces;
		}
		if ( ! self::relie() ) {
			throw new AV_Error( 'YouTube n\'est pas relié : ouvrez les réglages d\'Aurea Vidéos.' );
		}
		$a = $neuf || (int) get_option( AV_Store::opt( 'yt_fin' ) ) < time() ? '' : AV_Store::secret( 'yt_acces' );
		if ( ! $a ) {
			self::garder( self::demander_jeton( array( 'grant_type' => 'refresh_token', 'refresh_token' => AV_Store::secret( 'yt_renouv' ), 'client_id' => AV_Store::secret( 'yt_id' ), 'client_secret' => AV_Store::secret( 'yt_cle' ) ) ) );
			$a = self::$acces;
		}
		return self::$acces = $a;
	}

	// ------------------------------------------------------------ appels

	/** Réponse brute de Google. Un jeton périmé est renouvelé une fois. */
	private static function brut( string $methode, string $url, $corps = null, array $tetes = array(), int $delai = 30 ): array {
		for ( $i = 0; ; $i++ ) {
			$a = array( 'method' => $methode, 'timeout' => $delai, 'redirection' => 0, 'headers' => $tetes + array( 'Authorization' => 'Bearer ' . self::jeton( $i > 0 ) ) );
			if ( null !== $corps ) {
				$a['body'] = $corps;
			}
			$r = wp_remote_request( $url, $a );
			if ( is_wp_error( $r ) ) {
				throw new AV_Error( 'YouTube est injoignable pour le moment.' );
			}
			if ( 401 !== (int) wp_remote_retrieve_response_code( $r ) || $i || ! self::relie() ) {
				break;
			}
		}
		$c = (int) wp_remote_retrieve_response_code( $r );
		$d = json_decode( (string) wp_remote_retrieve_body( $r ), true );
		if ( $c >= 400 ) {
			throw new AV_Error( self::raison( $c, is_array( $d ) ? $d : array() ), $c );
		}
		return array( $c, is_array( $d ) ? $d : array(), $r );
	}

	private static function raison( int $c, array $d ): string {
		$k = (string) ( $d['error']['errors'][0]['reason'] ?? '' );
		$t = wp_json_encode( $d['error'] ?? '' );
		if ( 'accessNotConfigured' === $k || false !== strpos( $t, 'SERVICE_DISABLED' ) ) {
			return 'Activez « YouTube Data API v3 » dans votre projet Google, attendez une minute, puis recommencez.';
		}
		$m = array(
			'quotaExceeded'         => 'Limite du jour atteinte chez Google, elle repart à zéro demain matin.',
			'dailyLimitExceeded'    => 'Limite du jour atteinte chez Google, elle repart à zéro demain matin.',
			'rateLimitExceeded'     => 'YouTube demande de patienter un peu.',
			'uploadLimitExceeded'   => 'Cette chaîne a atteint le nombre de vidéos autorisé pour aujourd\'hui.',
			'youtubeSignupRequired' => 'Ce compte Google n\'a pas de chaîne YouTube. Recommencez avec le compte propriétaire de la chaîne.',
			'invalidTitle'          => 'Titre refusé par YouTube.',
			'invalidDescription'    => 'Description refusée par YouTube.',
			'invalidPublishAt'      => 'Date de publication refusée par YouTube.',
			'authError'             => 'L\'accès à YouTube est refusé : reliez la chaîne de nouveau.',
		);
		return 'YouTube : ' . ( $m[ $k ] ?? ( $c >= 500 ? 'en panne pour le moment, nouvel essai automatique.' : mb_substr( sanitize_text_field( (string) ( $d['error']['message'] ?? "erreur $c" ) ), 0, 200 ) ) );
	}

	private static function lire( string $quoi, array $q ): array {
		return self::brut( 'GET', self::API . $quoi . '?' . http_build_query( $q ) )[1];
	}

	/** La chaîne du compte relié. */
	private static function chaine(): array {
		$c = self::lire( 'channels', array( 'part' => 'snippet,contentDetails', 'mine' => 'true' ) )['items'][0] ?? null;
		if ( ! $c ) {
			throw new AV_Error( 'Ce compte Google n\'a pas de chaîne YouTube. Recommencez avec le compte propriétaire de la chaîne.' );
		}
		return array( 'id' => $c['id'], 'nom' => sanitize_text_field( $c['snippet']['title'] ?? '' ), 'liste' => $c['contentDetails']['relatedPlaylists']['uploads'] ?? '' );
	}

	// ------------------------------------------------------------ lecture

	private static function fiches( array $ids, string $part = 'snippet,status,statistics' ): array {
		$o = array();
		foreach ( array_chunk( array_values( array_unique( $ids ) ), 50 ) as $l ) {
			$o = array_merge( $o, self::lire( 'videos', array( 'part' => $part, 'id' => implode( ',', $l ), 'maxResults' => 50 ) )['items'] ?? array() );
		}
		return $o;
	}

	/** Les dernières vidéos de la chaîne, programmées comprises, de la plus ancienne à la plus récente. */
	public static function videos( int $max = 200 ): array {
		$ids  = array_values( array_filter( array_column( self::envois(), 'id' ) ) ); // une vidéo à peine envoyée n'est pas toujours dans la liste de la chaîne
		$ids  = array_slice( $ids, -50 );
		$page = '';
		do {
			try {
				$d = self::lire( 'playlistItems', array_filter( array( 'part' => 'contentDetails', 'playlistId' => self::chaine_connue()['liste'] ?? '', 'maxResults' => 50, 'pageToken' => $page ) ) );
			} catch ( AV_Error $e ) {
				if ( 404 !== $e->getCode() ) { // chaîne encore vide : pas de liste
					throw $e;
				}
				$d = array();
			}
			foreach ( $d['items'] ?? array() as $x ) {
				$ids[] = $x['contentDetails']['videoId'];
			}
			$page = $d['nextPageToken'] ?? '';
		} while ( $page && count( $ids ) < $max );
		$o = array();
		foreach ( self::fiches( $ids ) as $v ) {
			$s  = $v['status'] ?? array();
			$le = $s['publishAt'] ?? '';
			$ko = in_array( $s['uploadStatus'] ?? '', array( 'failed', 'rejected' ), true );
			$e  = $ko ? 'error' : ( 'public' === ( $s['privacyStatus'] ?? '' ) ? 'published' : ( 'private' === ( $s['privacyStatus'] ?? '' ) && $le ? 'scheduled' : '' ) );
			$n  = $v['statistics'] ?? array();
			$o[] = array( 'vid' => $v['id'], 'titre' => $v['snippet']['title'] ?? '', 'texte' => $v['snippet']['description'] ?? '', 'at' => (int) strtotime( 'published' === $e || ! $le ? ( $v['snippet']['publishedAt'] ?? '' ) : $le ), 'etat' => $e, 'visible' => $s['privacyStatus'] ?? '', 'views' => isset( $n['viewCount'] ) ? (int) $n['viewCount'] : null, 'likes' => isset( $n['likeCount'] ) ? (int) $n['likeCount'] : null, 'comments' => isset( $n['commentCount'] ) ? (int) $n['commentCount'] : null, 'erreur' => $ko ? 'Vidéo refusée par YouTube (' . sanitize_text_field( $s['rejectionReason'] ?? $s['failureReason'] ?? 'raison inconnue' ) . ')' : '' );
		}
		usort( $o, function ( $a, $b ) { return $a['at'] <=> $b['at']; } );
		return $o;
	}

	/** Les derniers commentaires de la chaîne, réponses comprises. */
	public static function commentaires(): array {
		$moi = self::chaine_connue()['id'] ?? '';
		$o   = array();
		foreach ( self::lire( 'commentThreads', array( 'part' => 'snippet,replies', 'allThreadsRelatedToChannelId' => $moi, 'maxResults' => 100, 'order' => 'time', 'textFormat' => 'plainText' ) )['items'] ?? array() as $f ) {
			$vid = $f['snippet']['videoId'] ?? '';
			foreach ( array_merge( array( $f['snippet']['topLevelComment'] ), $f['replies']['comments'] ?? array() ) as $c ) {
				$s   = $c['snippet'];
				$o[] = array( 'id' => $c['id'], 'video' => $vid, 'parent' => $s['parentId'] ?? '', 'auteur' => $s['authorDisplayName'] ?? '?', 'texte' => $s['textOriginal'] ?? $s['textDisplay'] ?? '', 'at' => $s['publishedAt'], 'moi' => ( $s['authorChannelId']['value'] ?? '' ) === $moi, 'url' => "https://www.youtube.com/watch?v=$vid&lc={$c['id']}" );
			}
		}
		return $o;
	}

	/** Premier passage sur les commentaires de cette chaîne : ils sont rangés sans notification. */
	public static function premier_fil(): bool {
		$c = self::chaine_connue();
		if ( ! empty( $c['fil'] ) ) {
			return false;
		}
		update_option( AV_Store::opt( 'yt_chaine' ), array( 'fil' => time() ) + $c, false );
		return true;
	}

	public static function repondre( string $parent, string $texte ): string {
		return self::brut( 'POST', self::API . 'comments?part=snippet', wp_json_encode( array( 'snippet' => array( 'parentId' => $parent, 'textOriginal' => $texte ) ) ), array( 'Content-Type' => 'application/json; charset=UTF-8' ) )[1]['id'] ?? '';
	}

	// ------------------------------------------------------------ envoi depuis la conversation Claude

	/** Un compte éditeur ou administrateur du site, avec un mot de passe d'application. La clé du connecteur « Inspiration » n'ouvre pas ces routes. */
	public static function autorise() {
		return function_exists( 'rest_get_authenticated_app_password' ) && rest_get_authenticated_app_password() && current_user_can( 'edit_others_posts' ) && current_user_can( 'publish_posts' ) ? true : new WP_Error( 'acces', 'Accès refusé.', array( 'status' => 401 ) );
	}

	private static function servir( string $f, $q ) {
		try {
			return self::$f( $q );
		} catch ( AV_Error $e ) {
			$c = $e->getCode();
			return new WP_Error( 'youtube', $e->getMessage(), array( 'status' => $c >= 400 && $c < 500 ? $c : 400 ) );
		}
	}

	/** Vidéos envoyées par ici : nom de l'épisode => identifiant. Empêche un double envoi. */
	private static function envois(): array {
		return (array) get_option( AV_Store::opt( 'yt_envois' ), array() );
	}

	private static function noter( string $cle, array $x ): void {
		$l         = self::envois();
		$l[ $cle ] = $x + ( $l[ $cle ] ?? array() );
		update_option( AV_Store::opt( 'yt_envois' ), array_slice( $l, -400, null, true ), false );
	}

	private static function nom( $v ): string {
		if ( ! is_string( $v ) || ! preg_match( '/^[a-z0-9][a-z0-9-]{2,79}$/', $v ) ) {
			throw new AV_Error( 'Nom d\'épisode attendu dans « cle ».' );
		}
		return $v;
	}

	private static function etat(): array {
		$c = self::relie() ? self::chaine() : array();
		return array( 'relie' => self::relie(), 'chaine' => $c['nom'] ?? '', 'id' => $c['id'] ?? '', 'envois' => array_slice( self::envois(), -40, null, true ), 'version' => AV_VERSION );
	}

	private static function liste(): array {
		return array( 'videos' => array_reverse( array_map( function ( $v ) { unset( $v['texte'] ); $v['at'] = gmdate( 'c', $v['at'] ); return $v; }, self::videos( 100 ) ) ) );
	}

	private static function fil(): array {
		return array( 'commentaires' => self::commentaires() );
	}

	private static function envoi( $q ): array {
		$cle   = self::nom( $q['cle'] );
		$titre = trim( wp_check_invalid_utf8( (string) $q['titre'], true ) );
		$texte = trim( str_replace( "\r\n", "\n", wp_check_invalid_utf8( (string) $q['description'], true ) ) );
		$le    = (string) $q['publier_le'];
		$n     = (int) $q['taille'];
		$tags  = array_values( array_filter( array_map( 'sanitize_text_field', array_filter( (array) $q['tags'], 'is_string' ) ) ) );
		if ( '' === $titre || mb_strlen( $titre ) > 100 || preg_match( '/[<>]/', $titre . $texte ) || strlen( $texte ) > 5000 || strlen( implode( ',', $tags ) ) > 480 ) {
			throw new AV_Error( 'Titre de 1 à 100 caractères, description de 5 000 octets au plus, sans « < » ni « > ».' );
		}
		if ( $n < 1000 || $n > 2 * GB_IN_BYTES ) {
			throw new AV_Error( 'Taille du fichier attendue dans « taille ».' );
		}
		$statut = array( 'privacyStatus' => 'private' === $q['visibilite'] ? 'private' : 'public', 'selfDeclaredMadeForKids' => false, 'containsSyntheticMedia' => (bool) $q['ia'], 'embeddable' => true, 'license' => 'youtube' );
		if ( '' !== $le ) {
			$t = preg_match( '/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?(\.\d+)?(Z|[+-]\d\d:\d\d)$/', $le ) ? strtotime( $le ) : false;
			if ( ! $t || $t < time() + 300 || $t > time() + 180 * DAY_IN_SECONDS ) {
				throw new AV_Error( 'Date de publication attendue avec son fuseau, au moins cinq minutes dans le futur.' );
			}
			$statut['privacyStatus'] = 'private'; // YouTube la rend publique lui même à cette heure
			$statut['publishAt']     = gmdate( 'Y-m-d\TH:i:s\Z', $t );
		}
		$vu = self::envois()[ $cle ] ?? array();
		if ( ! empty( $vu['id'] ) ) {
			throw new AV_Error( "« $cle » est déjà sur YouTube : {$vu['id']}.", 409 );
		}
		foreach ( self::videos( 100 ) as $v ) {
			if ( mb_strtolower( $v['titre'] ) === mb_strtolower( $titre ) ) {
				throw new AV_Error( "Une vidéo porte déjà ce titre : {$v['vid']}.", 409 );
			}
		}
		$r = self::brut( 'POST', self::DEPOT . 'videos?uploadType=resumable&part=snippet,status', wp_json_encode( array( 'snippet' => array( 'title' => $titre, 'description' => $texte, 'tags' => $tags, 'categoryId' => preg_match( '/^\d{1,2}$/', (string) $q['categorie'] ) ? (string) $q['categorie'] : '27', 'defaultLanguage' => 'fr', 'defaultAudioLanguage' => 'fr' ), 'status' => $statut ), JSON_UNESCAPED_UNICODE ), array( 'Content-Type' => 'application/json; charset=UTF-8', 'X-Upload-Content-Length' => (string) $n, 'X-Upload-Content-Type' => 'video/mp4' ) )[2];
		$u = (string) wp_remote_retrieve_header( $r, 'location' );
		if ( ! preg_match( '~^https://([a-z0-9-]+\.)*googleapis\.com/~', $u ) ) {
			throw new AV_Error( 'YouTube n\'a pas ouvert l\'envoi.' );
		}
		set_transient( 'av_yt_s_' . md5( $cle ), array( 'u' => $u, 'n' => $n ), DAY_IN_SECONDS );
		self::noter( $cle, array( 'titre' => $titre, 'le' => $statut['publishAt'] ?? '', 'ouvert' => gmdate( 'c' ), 'id' => '' ) );
		return array( 'adresse' => $u, 'publier_le' => $statut['publishAt'] ?? null );
	}

	/** Envoi de secours par le site, en petits morceaux, si l'envoi direct vers YouTube est refusé. */
	private static function morceau( $q ): array {
		$cle = self::nom( $q['cle'] );
		$s   = get_transient( 'av_yt_s_' . md5( $cle ) );
		$de  = (int) $q['de'];
		$b   = $q->get_body();
		$l   = strlen( $b );
		if ( ! $s || ! $l || $de < 0 || $de + $l > $s['n'] || ( $de + $l < $s['n'] && $l % self::BLOC ) ) {
			throw new AV_Error( 'Morceau refusé : envoi non ouvert, ou taille non multiple de 256 Ko.' );
		}
		list( $c, $d, $r ) = self::brut( 'PUT', $s['u'], $b, array( 'Content-Type' => 'video/mp4', 'Content-Range' => "bytes $de-" . ( $de + $l - 1 ) . "/{$s['n']}" ), 60 );
		if ( 308 === $c ) {
			return array( 'suite' => preg_match( '/-(\d+)$/', (string) wp_remote_retrieve_header( $r, 'range' ), $m ) ? (int) $m[1] + 1 : 0 );
		}
		return self::confirmer( $cle, (string) ( $d['id'] ?? '' ) );
	}

	private static function suite( $q ): array {
		return self::confirmer( self::nom( $q['cle'] ), (string) $q['id'] );
	}

	/** Relit la vidéo chez YouTube avant de la noter : c'est cette réponse qui fait foi. */
	private static function confirmer( string $cle, string $id ): array {
		$v = preg_match( '/^[\w-]{11}$/', $id ) ? ( self::fiches( array( $id ), 'snippet,status,processingDetails' )[0] ?? null ) : null;
		if ( ! $v || ( $v['snippet']['channelId'] ?? '' ) !== ( self::chaine_connue()['id'] ?? '' ) ) {
			throw new AV_Error( 'Vidéo introuvable sur la chaîne.', 404 );
		}
		self::noter( $cle, array( 'id' => $id, 'titre' => $v['snippet']['title'], 'le' => $v['status']['publishAt'] ?? '' ) );
		delete_transient( 'av_yt_s_' . md5( $cle ) );
		return array( 'id' => $id, 'titre' => $v['snippet']['title'], 'visible' => $v['status']['privacyStatus'] ?? '', 'publier_le' => $v['status']['publishAt'] ?? null, 'depot' => $v['status']['uploadStatus'] ?? '', 'traitement' => $v['processingDetails']['processingStatus'] ?? '', 'ia' => $v['status']['containsSyntheticMedia'] ?? null, 'adresse' => "https://www.youtube.com/shorts/$id" );
	}

	private static function miniature( $q ): array {
		$id = (string) $q['id'];
		$b  = $q->get_body();
		$i  = strlen( $b ) > 100 && strlen( $b ) <= 8 * MB_IN_BYTES ? @getimagesizefromstring( $b ) : false; // phpcs:ignore
		if ( ! in_array( $id, array_column( self::envois(), 'id' ), true ) || ! $i || ! in_array( $i['mime'], array( 'image/jpeg', 'image/png' ), true ) ) {
			throw new AV_Error( 'Image JPG ou PNG attendue, pour une vidéo envoyée par ici.' );
		}
		self::brut( 'POST', self::DEPOT . 'thumbnails/set?uploadType=media&videoId=' . $id, $b, array( 'Content-Type' => $i['mime'] ), 60 );
		return array( 'ok' => true );
	}
}
