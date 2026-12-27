<?php
/**
 * Lecture d'une boîte mail en IMAP chiffré, sans l'extension IMAP de PHP (absente de beaucoup d'hébergements).
 * Lecture seule : les dossiers sont ouverts avec EXAMINE et les messages lus avec BODY.PEEK. Rien n'est marqué comme lu, déplacé ou supprimé.
 */
defined( 'ABSPATH' ) || exit;

class PX_Imap {

	private $s;
	private $n    = 0;
	private $caps = '';

	public function __construct( array $box, int $timeout = 12 ) {
		$ctx = stream_context_create( array( 'ssl' => array_merge( array( 'verify_peer' => true, 'verify_peer_name' => true, 'peer_name' => $box['host'], 'SNI_enabled' => true, 'crypto_method' => STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | ( defined( 'STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT' ) ? STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT : 0 ) ), (array) apply_filters( 'px_tls', array() ) ) ) );
		$s   = @stream_socket_client( "ssl://{$box['host']}:{$box['port']}", $no, $err, $timeout, STREAM_CLIENT_CONNECT, $ctx ); // phpcs:ignore
		if ( ! $s ) {
			throw new PX_Error( "Le serveur {$box['host']} ne répond pas sur le port {$box['port']}. Votre hébergement bloque sans doute cette sortie" . ( $err ? " ($err)" : '' ) . '.' );
		}
		stream_set_timeout( $s, $timeout );
		$this->s = $s;
		if ( 0 !== strpos( $this->line(), '* OK' ) ) {
			throw new PX_Error( "Le serveur {$box['host']} a refusé la connexion." );
		}
		$this->login( $box['user'], PX_Store::secret( $box['id'] ) );
	}

	public function __destruct() {
		if ( $this->s ) {
			@fwrite( $this->s, "Z LOGOUT\r\n" ); // phpcs:ignore
			@fclose( $this->s ); // phpcs:ignore
		}
	}

	private function line(): string {
		$out = '';
		do {
			$l = fgets( $this->s, 65536 );
			if ( false === $l ) {
				$m = stream_get_meta_data( $this->s );
				throw new PX_Error( ! empty( $m['timed_out'] ) ? 'La boîte mail met trop de temps à répondre.' : 'La boîte mail a coupé la connexion.' );
			}
			$out .= $l;
		} while ( "\n" !== substr( $l, -1 ) );
		return $out;
	}

	private function bytes( int $n ): string {
		if ( $n > 8000000 ) {
			throw new PX_Error( 'Message trop volumineux.' );
		}
		$out = '';
		while ( strlen( $out ) < $n ) {
			$c = fread( $this->s, min( 65536, $n - strlen( $out ) ) );
			if ( false === $c || '' === $c ) {
				throw new PX_Error( 'La boîte mail a coupé la connexion.' );
			}
			$out .= $c;
		}
		return $out;
	}

	/** @return array Réponses, chacune découpée en [ texte, bloc, texte, bloc… ]. */
	private function cmd( string $c, bool $fail = true ): array {
		$t = 'A' . ( ++$this->n );
		fwrite( $this->s, "$t $c\r\n" );
		return $this->reply( $t, $fail );
	}

	private function reply( string $t, bool $fail = true ): array {
		$out = array();
		while ( true ) {
			$parts = array();
			$l     = $this->line();
			while ( preg_match( '/\{(\d+)\}\r?\n$/', $l, $m ) ) {
				$parts[] = $l;
				$parts[] = $this->bytes( (int) $m[1] );
				$l       = $this->line();
			}
			$parts[] = rtrim( $l, "\r\n" );
			if ( 0 === strpos( $parts[0], "$t " ) ) {
				if ( $fail && ! preg_match( "/^$t OK/i", $parts[0] ) ) {
					throw new PX_Error( 'La boîte mail a répondu : ' . mb_substr( wp_check_invalid_utf8( preg_replace( "/^$t (NO|BAD)\s*/i", '', $parts[0] ), true ), 0, 160 ) );
				}
				if ( ! $fail && ! preg_match( "/^$t OK/i", $parts[0] ) ) {
					return array( 'no' => $parts[0] );
				}
				return $out;
			}
			$out[] = $parts;
		}
	}

	private static function q( string $s ): string {
		return '"' . addcslashes( $s, '"\\' ) . '"';
	}

	private function login( string $user, string $pass ): void {
		if ( '' === $pass ) {
			throw new PX_Error( 'Le mot de passe de cette boîte est absent ou illisible : tapez le à nouveau.' );
		}
		$ascii = ! preg_match( '/[^\x20-\x7e]/', $user . $pass );
		foreach ( $this->cmd( 'CAPABILITY' ) as $r ) {
			$this->caps .= ' ' . strtoupper( $r[0] );
		}
		if ( ! $ascii && false !== strpos( $this->caps, 'AUTH=PLAIN' ) ) {
			$t = 'A' . ( ++$this->n );
			fwrite( $this->s, "$t AUTHENTICATE PLAIN\r\n" );
			if ( '+' === ( $this->line()[0] ?? '' ) ) {
				fwrite( $this->s, base64_encode( "\0$user\0$pass" ) . "\r\n" );
				$r = $this->reply( $t, false );
			} else {
				$r = array( 'no' => '' );
			}
		} else {
			$r = $this->cmd( 'LOGIN ' . self::q( $user ) . ' ' . self::q( $pass ), false );
		}
		if ( isset( $r['no'] ) ) {
			$h = false !== stripos( $r['no'], 'application-specific' ) || false !== stripos( $r['no'], 'app password' ) ? ' Google demande un mot de passe d\'application, à créer dans la sécurité de votre compte.' : '';
			throw new PX_Error( 'Adresse ou mot de passe refusé par la boîte mail.' . $h );
		}
		foreach ( $this->cmd( 'CAPABILITY' ) as $x ) {
			$this->caps .= ' ' . strtoupper( $x[0] );
		}
	}

	public function gmail(): bool {
		return false !== strpos( $this->caps, 'X-GM-EXT-1' );
	}

	/** Dossiers utiles : inbox, sent, spam. */
	public function folders(): array {
		$out  = array( 'inbox' => 'INBOX' );
		$name = array( 'sent' => '/(^|[.\/ ])(sent|envoy[ée]e?s?|gesendete?n?)($|[ .\/])/iu', 'spam' => '/(^|[.\/])(spam|junk( ?e-?mail)?|ind[ée]sirables?|courrier ind[ée]sirable|pourriels?|unerw[^.\/]*|bulk( mail)?)$/iu' );
		$best = array();
		foreach ( $this->cmd( 'LIST "" "*"' ) as $r ) {
			if ( ! preg_match( '/^\* LIST \(([^)]*)\) (?:"(?:[^"\\\\]|\\\\.)*"|NIL) (.*)$/is', rtrim( $r[0], "\r\n" ), $m ) ) {
				continue;
			}
			$raw = isset( $r[1] ) ? $r[1] : ( '"' === $m[2][0] ? stripslashes( substr( $m[2], 1, -1 ) ) : $m[2] );
			if ( false !== stripos( $m[1], '\\Noselect' ) ) {
				continue;
			}
			$u = @mb_convert_encoding( $raw, 'UTF-8', 'UTF7-IMAP' ) ?: $raw; // phpcs:ignore
			if ( false !== stripos( $m[1], '\\Sent' ) ) {
				$best['sent'] = $raw;
			} elseif ( false !== stripos( $m[1], '\\Junk' ) ) {
				$best['spam'] = $raw;
			}
			foreach ( $name as $k => $re ) {
				if ( ! isset( $out[ $k ] ) && preg_match( $re, $u ) ) {
					$out[ $k ] = $raw;
				}
			}
		}
		return array_merge( $out, $best );
	}

	/** Ouvre un dossier en lecture seule. @return array{validity:int,next:int} */
	public function open( string $folder ): array {
		$o = array( 'validity' => 0, 'next' => 1 );
		foreach ( $this->cmd( 'EXAMINE ' . self::q( $folder ) ) as $r ) {
			if ( preg_match( '/UIDVALIDITY (\d+)/i', $r[0], $m ) ) {
				$o['validity'] = (int) $m[1];
			} elseif ( preg_match( '/UIDNEXT (\d+)/i', $r[0], $m ) ) {
				$o['next'] = (int) $m[1];
			}
		}
		return $o;
	}

	/** @return int[] Numéros des messages trouvés. */
	public function search( string $what ): array {
		$out = array();
		foreach ( $this->cmd( "UID SEARCH $what" ) as $r ) {
			if ( preg_match( '/^\* SEARCH([\d ]*)/i', $r[0], $m ) ) {
				$out = array_merge( $out, array_map( 'intval', preg_split( '/ /', $m[1], -1, PREG_SPLIT_NO_EMPTY ) ) );
			}
		}
		sort( $out );
		return $out;
	}

	const HEAD = 'FROM TO CC SUBJECT DATE MESSAGE-ID IN-REPLY-TO REFERENCES AUTO-SUBMITTED X-AUTOREPLY X-AUTORESPOND X-AUTO-RESPONSE-SUPPRESS PRECEDENCE LIST-ID LIST-UNSUBSCRIBE CONTENT-TYPE X-FAILED-RECIPIENTS RETURN-PATH AUTHENTICATION-RESULTS';

	/** @return array numéro => array( at : instant universel, head : en têtes bruts ) */
	public function heads( array $uids ): array {
		$out = array();
		foreach ( $this->cmd( 'UID FETCH ' . implode( ',', $uids ) . ' (UID INTERNALDATE BODY.PEEK[HEADER.FIELDS (' . self::HEAD . ')])' ) as $r ) {
			$t = implode( ' ', array_filter( $r, function ( $i ) { return 0 === $i % 2; }, ARRAY_FILTER_USE_KEY ) );
			if ( preg_match( '/\bUID (\d+)/i', $t, $m ) && isset( $r[1] ) ) {
				$out[ (int) $m[1] ] = array( 'at' => preg_match( '/INTERNALDATE "([^"]+)"/i', $t, $d ) ? (int) strtotime( trim( $d[1] ) ) : 0, 'head' => $r[1] );
			}
		}
		return $out;
	}

	/** Début du message complet. */
	public function body( int $uid, int $max = 400000 ): string {
		foreach ( $this->cmd( "UID FETCH $uid (BODY.PEEK[]<0.$max>)" ) as $r ) {
			if ( isset( $r[1] ) ) {
				return $r[1];
			}
		}
		return '';
	}
}
