<?php
/** Contrôles publics : SPF, DKIM, DMARC, serveurs de réception, listes de blocage de domaines, messagerie de chaque prospect. */
defined( 'ABSPATH' ) || exit;

class PX_Dns {

	/** Messagerie du destinataire, reconnue à son serveur de réception. */
	const PROVIDERS = array(
		'google'    => array( 'Google', '/(google|googlemail)\.com$/' ),
		'microsoft' => array( 'Microsoft 365', '/(outlook\.com|office365\.us|hotmail\.com)$/' ),
		'filtre'    => array( 'Filtre antispam', '/(mailinblack|vadesecure|vade|pphosted|ppe-hosted|mimecast|barracuda|messagelabs|antispam|mailcontrol|spamfilter|altospam|e-securemail|securemail|cleanmail|hornetsecurity|sophos|trendmicro|iphmx|fortimail|alinto|oktey|protecmail|spamexperts|antispamcloud|nospamproxy)/' ),
		'ovh'       => array( 'OVH', '/ovh\.(net|com|ca)$/' ),
		'ionos'     => array( 'Ionos', '/(ionos\.[a-z]+|1and1\.[a-z]+|kundenserver\.de|perfora\.net)$/' ),
		'gandi'     => array( 'Gandi', '/gandi\.net$/' ),
		'orange'    => array( 'Orange', '/(orange\.fr|wanadoo\.fr|oleane\.net|orange-business\.com|francetelecom\.fr)$/' ),
		'free'      => array( 'Free', '/(free\.fr|proxad\.net|online\.net|scaleway\.com)$/' ),
		'sfr'       => array( 'SFR', '/(sfr\.fr|sfr\.net|neuf\.fr|numericable\.(fr|com)|completel\.(net|fr)|cegetel\.net)$/' ),
		'infomaniak' => array( 'Infomaniak', '/infomaniak\.(ch|com)$/' ),
		'zoho'      => array( 'Zoho', '/zoho\.(com|eu)$/' ),
		'o2switch'  => array( 'o2switch', '/o2switch\.net$/' ),
		'lws'       => array( 'LWS', '/(lws\.fr|lwspanel\.com|lws-hosting\.com|mail-?lws)/' ),
	);

	/** Lecture DNS ; null si l'hébergement ne la permet pas ou si le serveur ne répond pas. */
	private static function get( string $name, int $type ): ?array {
		if ( function_exists( 'px_dns_essai' ) ) { // essais automatiques
			return px_dns_essai( $name, $type );
		}
		if ( null === self::$own ) { // certains hébergements bloquent la lecture DNS et répondent « rien » : un domaine connu sert de témoin
			self::$own = function_exists( 'dns_get_record' ) && (bool) @dns_get_record( 'gmail.com', DNS_MX ); // phpcs:ignore
		}
		if ( ! self::$own ) {
			return self::web( $name, $type );
		}
		$r = @dns_get_record( $name, $type ); // phpcs:ignore
		return false === $r ? null : $r;
	}

	/** @var ?bool l'hébergement lit le DNS lui-même */
	private static $own = null;
	/** @var int échecs de la voie de secours : après trois, on n'insiste pas */
	private static $ko = 0;

	/** Voie de secours : le DNS public par le web. Seul un nom de domaine est transmis, jamais une adresse. */
	private static function web( string $name, int $type ): ?array {
		if ( self::$ko > 2 ) {
			return null;
		}
		$t = DNS_MX === $type ? 15 : ( DNS_TXT === $type ? 16 : 1 );
		$q = wp_remote_get( 'https://dns.google/resolve?' . http_build_query( array( 'name' => $name, 'type' => $t ) ), array( 'timeout' => 5, 'user-agent' => 'Mozilla/5.0' ) );
		$j = is_wp_error( $q ) ? null : json_decode( wp_remote_retrieve_body( $q ), true );
		if ( ! is_array( $j ) || ! in_array( $j['Status'] ?? -1, array( 0, 3 ), true ) ) { // 3 : ce nom n'existe pas
			self::$ko++;
			return null;
		}
		$out = array();
		foreach ( (array) ( $j['Answer'] ?? array() ) as $x ) {
			if ( ( $x['type'] ?? 0 ) !== $t ) {
				continue;
			}
			$v     = (string) $x['data'];
			$out[] = 15 === $t ? array( 'target' => rtrim( (string) preg_replace( '/^\d+\s+/', '', $v ), '.' ) ) : ( 16 === $t ? array( 'txt' => str_replace( array( '" "', '"' ), '', $v ) ) : array( 'ip' => $v ) );
		}
		return $out;
	}

	private static function txt( string $name ): ?array {
		$r = self::get( $name, DNS_TXT );
		return null === $r ? null : array_map( function ( $x ) { return isset( $x['entries'] ) ? implode( '', $x['entries'] ) : ( $x['txt'] ?? '' ); }, $r );
	}

	private static function item( string $k, string $label, string $state, string $said, string $raw = '', string $todo = '' ): array {
		return compact( 'k', 'label', 'state', 'said', 'raw', 'todo' );
	}

	/** État du domaine. state : ok, warn, bad ou inconnu. */
	public static function check(): array {
		$s = PX_Store::settings();
		$d = $s['domain'];
		if ( '' === $d ) {
			throw new PX_Error( 'Indiquez votre domaine dans les réglages.' );
		}
		$out = array( self::spf( $d ), self::dkim( $d, array_filter( explode( ',', $s['selectors'] ) ) ), self::dmarc( $d ), self::mx( $d ) );
		foreach ( array_unique( array_filter( array( $d, $s['links'] ) ) ) as $x ) {
			$out[] = self::lists( $x, $x === $d ? 'Votre domaine' : 'Domaine des maquettes' );
		}
		update_option( PX_Store::opt( 'dns' ), array( 'at' => PX_Store::now(), 'items' => $out ), false );
		return $out;
	}

	public static function last(): array {
		return (array) get_option( PX_Store::opt( 'dns' ), array( 'at' => null, 'items' => array() ) );
	}

	private static function spf( string $d ): array {
		$t = self::txt( $d );
		$l = 'SPF : serveurs autorisés à envoyer';
		if ( null === $t ) {
			return self::item( 'spf', $l, 'inconnu', "Le DNS n'a pas répondu." );
		}
		$v = array_values( array_filter( $t, function ( $x ) { return 0 === stripos( $x, 'v=spf1' ); } ) );
		if ( ! $v ) {
			return self::item( 'spf', $l, 'bad', 'Aucune règle SPF sur votre domaine.', '', 'Activez la règle SPF proposée par votre hébergeur de messagerie.' );
		}
		if ( count( $v ) > 1 ) {
			return self::item( 'spf', $l, 'bad', 'Plusieurs règles SPF : elles s\'annulent entre elles.', implode( "\n", $v ), 'Gardez une seule règle.' );
		}
		$n = self::lookups( $v[0], 0 );
		if ( $n > 10 ) {
			return self::item( 'spf', $l, 'bad', "La règle demande $n recherches, 10 au maximum : elle est ignorée.", $v[0] );
		}
		if ( preg_match( '/\+all\b/i', $v[0] ) ) {
			return self::item( 'spf', $l, 'bad', 'La règle autorise tout le monde à écrire en votre nom.', $v[0], 'Remplacez +all par ~all.' );
		}
		return self::item( 'spf', $l, preg_match( '/[~-]all\b/i', $v[0] ) || false !== stripos( $v[0], 'redirect=' ) ? 'ok' : 'warn', "En place, $n recherche" . ( $n > 1 ? 's' : '' ) . ' sur 10 autorisées.', $v[0] );
	}

	private static function lookups( string $v, int $depth ): int {
		$n = 0;
		foreach ( preg_split( '/\s+/', $v ) as $m ) {
			if ( preg_match( '/^[+~?-]?(include:|redirect=)(\S+)$/i', $m, $x ) ) {
				$n++;
				if ( $depth < 5 ) {
					foreach ( (array) self::txt( $x[2] ) as $t ) {
						if ( 0 === stripos( $t, 'v=spf1' ) ) {
							$n += self::lookups( $t, $depth + 1 );
							break;
						}
					}
				}
			} elseif ( preg_match( '/^[+~?-]?(a|mx|ptr|exists)([:\/]|$)/i', $m ) ) {
				$n++;
			}
		}
		return $n;
	}

	private static function dkim( string $d, array $sel ): array {
		$l  = 'DKIM : signature de vos mails';
		$ok = array();
		$no = array();
		foreach ( $sel as $s ) {
			$t = self::txt( "$s._domainkey.$d" );
			if ( null === $t ) {
				$mute = true;
				continue;
			}
			$v = implode( '', $t );
			if ( preg_match( '/\bp=([A-Za-z0-9+\/=\s]{40,})/', $v, $m ) ) {
				$k            = @openssl_pkey_get_public( "-----BEGIN PUBLIC KEY-----\n" . chunk_split( preg_replace( '/\s/', '', $m[1] ), 64, "\n" ) . "-----END PUBLIC KEY-----\n" ); // phpcs:ignore
				$ok[ $s ] = $k ? (int) openssl_pkey_get_details( $k )['bits'] : 0;
			} else {
				$no[] = $s;
			}
		}
		if ( ! $sel ) {
			return self::item( 'dkim', $l, 'inconnu', 'Indiquez le nom de vos clés DKIM dans les réglages.' );
		}
		if ( ! $ok && ! empty( $mute ) ) {
			return self::item( 'dkim', $l, 'inconnu', "Le DNS n'a pas répondu." );
		}
		if ( ! $ok ) {
			return self::item( 'dkim', $l, 'bad', 'Aucune clé trouvée : vos mails partent sans signature.', implode( ', ', $sel ), 'Activez DKIM chez votre hébergeur de messagerie.' );
		}
		$weak = array_filter( $ok, function ( $b ) { return $b && $b < 1024; } );
		return self::item( 'dkim', $l, $weak ? 'warn' : 'ok', count( $ok ) . ' clé' . ( count( $ok ) > 1 ? 's' : '' ) . ' en place' . ( max( $ok ) ? ', ' . max( $ok ) . ' bits.' : '.' ), implode( ', ', array_keys( $ok ) ), $no ? 'Clé absente : ' . implode( ', ', $no ) . '.' : '' );
	}

	private static function dmarc( string $d ): array {
		$l = 'DMARC : consigne en cas de fraude';
		$t = self::txt( "_dmarc.$d" );
		$v = array_values( array_filter( (array) $t, function ( $x ) { return 0 === stripos( $x, 'v=DMARC1' ); } ) );
		if ( null === $t || ! $v ) {
			return self::item( 'dmarc', $l, null === $t ? 'inconnu' : 'bad', null === $t ? "Le DNS n'a pas répondu." : 'Aucune consigne DMARC. Google et Microsoft la demandent.', '', null === $t ? '' : 'Ajoutez un enregistrement TXT « _dmarc ».' );
		}
		$p   = preg_match( '/;\s*p=(\w+)/i', $v[0], $m ) ? strtolower( $m[1] ) : 'none';
		$rua = preg_match( '/;\s*rua=([^;]+)/i', $v[0], $r );
		$box = PX_Store::settings()['from'];
		return self::item( 'dmarc', $l, $rua ? 'ok' : 'warn', ( 'none' === $p ? 'En place, en simple observation' : ( 'quarantine' === $p ? 'En place, les fraudes vont en indésirables' : 'En place, les fraudes sont refusées' ) ) . ( $rua ? ', rapports demandés.' : ', sans rapports.' ), $v[0],
			$rua ? '' : 'Pour recevoir les rapports de Google, Microsoft et Yahoo, remplacez la valeur par : v=DMARC1; p=none; rua=mailto:' . ( $box ?: "vous@$d" ) );
	}

	private static function mx( string $d ): array {
		$r = self::get( $d, DNS_MX );
		$l = 'Réception des réponses et des rebonds';
		if ( null === $r ) {
			return self::item( 'mx', $l, 'inconnu', "Le DNS n'a pas répondu." );
		}
		$h = array_column( $r, 'target' );
		return $h ? self::item( 'mx', $l, 'ok', count( $h ) . ' serveur' . ( count( $h ) > 1 ? 's' : '' ) . ' de réception.', implode( ', ', $h ) ) : self::item( 'mx', $l, 'bad', 'Aucun serveur de réception : les réponses ne peuvent pas arriver.' );
	}

	/** Listes de blocage de domaines. Certaines refusent de répondre aux hébergeurs : on l'affiche, sans conclure. */
	private static function lists( string $d, string $label ): array {
		$bad = array();
		$no  = array();
		$ok  = array();
		foreach ( array( 'Spamhaus' => 'dbl.spamhaus.org', 'SURBL' => 'multi.surbl.org', 'URIBL' => 'multi.uribl.com' ) as $n => $z ) {
			$test = self::get( ( 'Spamhaus' === $n ? 'dbltest.com' : ( 'SURBL' === $n ? 'test.surbl.org' : 'test.uribl.com' ) ) . ".$z", DNS_A ); // adresse d'essai de la liste : sans réponse valable, son silence ne prouve rien
			$tip  = $test[0]['ip'] ?? '';
			if ( '' === $tip || 0 === strpos( $tip, '127.255.255.' ) || '127.0.0.1' === $tip ) {
				$no[] = $n;
				continue;
			}
			$ip = self::get( "$d.$z", DNS_A )[0]['ip'] ?? '';
			if ( '' === $ip ) {
				$ok[] = $n;
			} else {
				$bad[] = "$n ($ip)";
			}
		}
		$note = $no ? ' Non vérifiable depuis votre hébergement : ' . implode( ', ', $no ) . '.' : '';
		return self::item( 'liste', "$label : listes de blocage", $bad ? 'bad' : ( $ok ? 'ok' : 'inconnu' ), $bad ? 'Présent sur ' . implode( ', ', $bad ) . '.' . $note : ( $ok ? 'Absent de ' . implode( ', ', $ok ) . '.' . $note : 'Ces listes ne répondent pas à votre hébergement.' ), $d, $bad ? 'Suspendez les envois et demandez le retrait sur le site de la liste.' : 'Contrôle à la main : check.spamhaus.org' );
	}

	/** Messagerie des prospects, quelques adresses à la fois. « aucune » : le domaine ne reçoit pas de mail, le rebond est certain. */
	public static function providers( int $max ): int {
		$n = 0;
		foreach ( PX_Store::rows( 'SELECT id,email FROM ' . PX_Store::t( 'prospects' ) . " WHERE mx='' OR (sent_at IS NULL AND mx_at < %s) ORDER BY planned_at IS NULL, planned_at LIMIT %d", array( PX_Store::local( time() - 20 * DAY_IN_SECONDS ), $max ) ) as $p ) {
			$d = substr( strrchr( $p['email'], '@' ), 1 );
			$r = self::get( $d, DNS_MX );
			if ( null === $r ) {
				continue;
			}
			$h = strtolower( implode( ' ', array_column( $r, 'target' ) ) );
			$k = 'autre';
			if ( '' === trim( $h, ' .' ) ) {
				$a = self::get( $d, DNS_A );
				if ( null === $a ) {
					continue;
				}
				$k = $a ? 'autre' : 'aucune';
			} else {
				foreach ( self::PROVIDERS as $id => $x ) {
					foreach ( explode( ' ', $h ) as $one ) {
						if ( preg_match( $x[1], $one ) ) {
							$k = $id;
							break 2;
						}
					}
				}
			}
			PX_Store::set( 'prospects', (int) $p['id'], array( 'mx' => $k, 'mx_at' => PX_Store::now() ) );
			$n++;
		}
		return $n;
	}
}
