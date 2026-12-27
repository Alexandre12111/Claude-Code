<?php
/** Lecture d'un message : en têtes, texte, pièces, rebonds, réponses automatiques et rapports DMARC. */
defined( 'ABSPATH' ) || exit;

class PX_Mime {

	/** @return array nom en minuscules => valeur (les répétitions sont jointes par un retour à la ligne) */
	public static function headers( string $raw ): array {
		$out = array();
		foreach ( explode( "\n", preg_replace( '/\n[ \t]+/', ' ', str_replace( "\r\n", "\n", $raw ) ) ) as $l ) {
			if ( preg_match( '/^([!-9;-~]+):\s*(.*)$/s', $l, $m ) ) {
				$k         = strtolower( $m[1] );
				$out[ $k ] = isset( $out[ $k ] ) ? $out[ $k ] . "\n" . trim( $m[2] ) : trim( $m[2] );
			}
		}
		return $out;
	}

	private static function utf8( string $s, string $cs ): string {
		$cs = strtoupper( trim( $cs, " \"'" ) );
		if ( '' === $cs || 'UTF-8' === $cs || 'UTF8' === $cs || 'US-ASCII' === $cs ) {
			return mb_check_encoding( $s, 'UTF-8' ) ? $s : (string) mb_convert_encoding( $s, 'UTF-8', 'Windows-1252' );
		}
		$cs = 'ISO-8859-1' === $cs ? 'WINDOWS-1252' : $cs;
		$r  = @iconv( $cs, 'UTF-8//IGNORE', $s ); // phpcs:ignore
		return false === $r ? wp_check_invalid_utf8( $s, true ) : $r;
	}

	/** En tête encodé (=?utf-8?Q?…?=). */
	public static function word( string $s ): string {
		$s = preg_replace( '/\?=\s+=\?/', '?==?', $s );
		$s = preg_replace_callback( '/=\?([^?*]+)(?:\*[^?]*)?\?([BQ])\?([^?]*)\?=/i', function ( $m ) {
			return self::utf8( 'B' === strtoupper( $m[2] ) ? (string) base64_decode( $m[3] ) : quoted_printable_decode( str_replace( '_', ' ', $m[3] ) ), $m[1] );
		}, $s );
		return trim( self::utf8( (string) $s, 'UTF-8' ) );
	}

	/** Adresses d'un en tête, en minuscules. */
	public static function emails( string $s ): array {
		preg_match_all( '/[a-z0-9._%+\'&=~#$!*\/?^`{|}-]+@[a-z0-9.-]+\.[a-z]{2,24}/i', $s, $m );
		return array_values( array_unique( array_map( 'strtolower', $m[0] ) ) );
	}

	private static function param( string $h, string $k ): string {
		return preg_match( '/;\s*' . preg_quote( $k, '/' ) . '\*?=\s*(?:"([^"]*)"|([^;\s]+))/i', $h, $m ) ? ( '' !== $m[1] ? $m[1] : ( $m[2] ?? '' ) ) : '';
	}

	/** Toutes les parties d'un message, à plat : [ type, texte ou contenu, en têtes ]. */
	public static function parts( string $raw, int $depth = 0 ): array {
		$raw = str_replace( "\r\n", "\n", $raw );
		$cut = strpos( $raw, "\n\n" );
		$h   = self::headers( false === $cut ? $raw : substr( $raw, 0, $cut ) );
		$b   = false === $cut ? '' : substr( $raw, $cut + 2 );
		$ct  = $h['content-type'] ?? 'text/plain';
		$typ = strtolower( trim( strtok( $ct, ';' ) ) );
		$sep = self::param( $ct, 'boundary' );
		if ( $depth < 6 && 0 === strpos( $typ, 'multipart/' ) && '' !== $sep ) {
			$out = array();
			foreach ( array_slice( preg_split( '/(?:^|\n)--' . preg_quote( $sep, '/' ) . '(?:--)?[ \t]*(?=\n|$)/', $b ), 1 ) as $p ) {
				if ( '' !== trim( $p ) ) {
					$out = array_merge( $out, self::parts( "\n" === $p[0] ? substr( $p, 1 ) : $p, $depth + 1 ) );
				}
			}
			return array_slice( $out, 0, 60 );
		}
		$enc = strtolower( trim( $h['content-transfer-encoding'] ?? '' ) );
		$b   = 'base64' === $enc ? (string) base64_decode( preg_replace( '/[^A-Za-z0-9+\/=]/', '', $b ) ) : ( 'quoted-printable' === $enc ? quoted_printable_decode( $b ) : $b );
		if ( 0 === strpos( $typ, 'text/' ) ) {
			$b = self::utf8( $b, self::param( $ct, 'charset' ) );
		}
		return array( array( 'type' => $typ, 'body' => $b, 'head' => $h, 'name' => self::word( self::param( $h['content-disposition'] ?? '', 'filename' ) ?: self::param( $ct, 'name' ) ) ) );
	}

	/** Texte lisible du message. */
	public static function text( array $parts ): string {
		foreach ( array( 'text/plain', 'text/html' ) as $t ) {
			foreach ( $parts as $p ) {
				if ( $t === $p['type'] && '' !== trim( $p['body'] ) ) {
					return 'text/html' === $t ? self::html( $p['body'] ) : $p['body'];
				}
			}
		}
		return '';
	}

	private static function html( string $h ): string {
		$h = preg_replace( array( '#<(style|script|head)\b.*?</\1>#is', '#<blockquote\b.*#is', '#<div[^>]+(gmail_quote|divRplyFwdMsg|yahoo_quoted|moz-cite-prefix).*#is', '#<br\s*/?>#i', '#</(p|div|tr|h\d|li)>#i' ), array( '', '', '', "\n", "\n" ), $h );
		return html_entity_decode( wp_strip_all_tags( (string) $h ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	}

	/** Ce que la personne a écrit, sans le message d'origine recopié dessous. */
	public static function fresh( string $t ): string {
		$t = str_replace( array( "\r\n", "\u{00a0}" ), array( "\n", ' ' ), $t );
		foreach ( array( '/\n\s*Le\s[^\n]{4,120}(\n[^\n]{0,120})?\s?a\s+écrit\s*:/iu', '/\n\s*On\s[^\n]{4,160}(\n[^\n]{0,120})?wrote:/i', '/\n\s*-{2,}\s*(message d.origine|original message|message transféré|forwarded message)/iu', '/\n\s*_{8,}\s*\n/', '/\n\s*\*?(De|From)\s?:\*?\s[^\n]+\n\s*\*?(Envoyé|Date|Sent|À|To)\s?:/iu', '/\n>[^\n]*/' ) as $re ) {
			$c = preg_split( $re, "\n$t", 2 );
			if ( is_array( $c ) && count( $c ) > 1 && '' !== trim( $c[0] ) ) {
				$t = $c[0];
			}
		}
		return PX_Store::long( preg_replace( '/[ \t]+\n/', "\n", $t ), 8000 );
	}

	/** Réponse envoyée par une machine (absence, accusé de réception). */
	public static function auto( array $h, string $subject ): bool {
		return ( isset( $h['auto-submitted'] ) && 0 !== stripos( $h['auto-submitted'], 'no' ) ) || isset( $h['x-autoreply'] ) || isset( $h['x-autorespond'] ) || false !== stripos( $h['precedence'] ?? '', 'auto_reply' )
			|| preg_match( '/^(re\s?:\s*)?(réponse automatique|absence|absent|automatic reply|auto(matic)?.?reply|out of (the )?office|accusé de réception|message automatique|congés?)\b/iu', $subject );
	}

	/** Lettre d'information ou publicité, jamais une réponse. */
	public static function bulk( array $h ): bool {
		return isset( $h['list-id'] ) || isset( $h['list-unsubscribe'] ) || preg_match( '/bulk|list|junk/i', $h['precedence'] ?? '' );
	}

	// ------------------------------------------------------------ sens d'une réponse
	/** Proposition, toujours à confirmer à l'écran sauf un « stop » sans ambiguïté. @return array [ sens, certain ] */
	public static function meaning( string $text, bool $auto ): array {
		if ( $auto ) {
			return array( 'absence', true );
		}
		$t = ' ' . strtolower( remove_accents( str_replace( array( '’', "\u{00a0}" ), array( "'", ' ' ), $text ) ) ) . ' ';
		if ( preg_match( '/^[\s"«\'*.]*(stop|desinscription|desabonnement|desinscrire|se desinscrire)\b[\s"»\'*.!]*(merci\b[\s.!]*)?(\n|$)/', ltrim( $t ) ) || preg_match( '/(ne (plus|pas) (me |nous |m\')(re)?(contacter|ecrire|solliciter|relancer|envoyer)|ne (me |nous |m\')(re)?(contactez|ecrivez|sollicitez|relancez|envoyez) (plus|pas)|(arretez|cessez) de (me |nous |m\')|(^|\n)\s*stop[\s.!]*(\n|$)|(retire[rz]?|supprime[rz]?|enleve[rz]?)[- ](moi|nous|mon adresse|notre adresse|mes coordonnees)|desinscri|rgpd|\bcnil\b)/', $t ) ) {
			return array( 'refus', true );
		}
		if ( preg_match( "/(pas (du tout |vraiment |forcement )?interess|pas d'interet|sans interet|ne nous interesse|ne m'interesse|non merci|pas (donner )?suite|pas besoin|pas a l'ordre du jour|pas d'actualite|pas de projet|deja (un|notre|une|mon|en) (prestataire|agence|webmaster|site|cours|refonte|developpeur)|satisfait|nous convient|me convient|spam|demarchage)/", $t ) && ! preg_match( '/(rendez-vous|rappelez|appelez moi|tarif|devis)/', $t ) ) {
			return array( 'refus', false );
		}
		if ( preg_match( "/(interess|rendez-vous|rdv|rappele|appele[rz]|joindre|reussi|(me|nous) plai|magnifique|bluff|impressionn|disponible|devis|tarif|combien|budget|en discuter|en parler|volontiers|avec plaisir|bravo|beau travail|j'aime|j'adore|tres joli|super|belle proposition|montrez)/", $t ) ) {
			return array( 'interesse', false );
		}
		return array( false !== strpos( $t, '?' ) ? 'question' : 'autre', false );
	}

	// ------------------------------------------------------------ rebonds
	public static function is_bounce( array $h, string $from, string $subject ): bool {
		return preg_match( '/^(mailer-daemon|postmaster|mail-daemon|mailerdaemon)@/i', $from ) || preg_match( '/report-type="?delivery-status/i', $h['content-type'] ?? '' ) || isset( $h['x-failed-recipients'] )
			|| preg_match( '/^(undeliver|undelivered|mail delivery (failed|subsystem|system)|delivery status notification|returned mail|failure notice|non remis|échec de (la )?(remise|distribution)|message non (remis|distribué))/iu', $subject );
	}

	/**
	 * @return array{to:string[],status:string,why:string,hard:bool,late:bool,said:string,ids:string[]} Adresses en échec, code, raison et réponse du serveur.
	 */
	public static function bounce( string $raw, array $head ): array {
		$to   = self::emails( $head['x-failed-recipients'] ?? '' );
		$code = '';
		$said = '';
		$act  = '';
		$text = '';
		$ids  = array();
		foreach ( self::parts( $raw ) as $p ) {
			if ( 'message/delivery-status' === $p['type'] || 'message/global-delivery-status' === $p['type'] ) {
				foreach ( preg_split( '/\n\s*\n/', $p['body'] ) as $b ) {
					$h = self::headers( $b );
					if ( ! isset( $h['final-recipient'] ) && ! isset( $h['original-recipient'] ) ) {
						continue;
					}
					$to   = array_merge( $to, self::emails( ( $h['final-recipient'] ?? '' ) . ' ' . ( $h['original-recipient'] ?? '' ) ) );
					$act  = $act ?: strtolower( trim( $h['action'] ?? '' ) );
					$code = $code ?: ( preg_match( '/[245]\.\d{1,3}\.\d{1,3}/', $h['status'] ?? '', $m ) ? $m[0] : '' );
					$said = $said ?: trim( preg_replace( '/^\w+;\s*/', '', $h['diagnostic-code'] ?? '' ) );
				}
			} elseif ( in_array( $p['type'], array( 'text/rfc822-headers', 'message/rfc822', 'message/rfc822-headers' ), true ) ) {
				$h   = self::headers( strstr( $p['body'] . "\n\n", "\n\n", true ) );
				$ids = array_merge( $ids, self::ids( $h['message-id'] ?? '' ) );
				$to  = $to ?: self::emails( $h['to'] ?? '' );
			} elseif ( 0 === strpos( $p['type'], 'text/' ) ) {
				$text .= "\n" . ( 'text/html' === $p['type'] ? self::html( $p['body'] ) : $p['body'] );
			}
		}
		if ( ! $ids && preg_match( '/\nMessage-I[Dd]:\s*(<[^>\s]+>)/', $text, $m ) ) { // message d'origine recopié dans le texte
			$ids = self::ids( $m[1] );
		}
		if ( '' === $said && preg_match( '/((?:SMTP error|reason|erreur|error|said|response)[^\n]*\n?[^\n]*\b[45]\d\d[ -][^\n]{4,300})/iu', $text, $m ) ) {
			$said = $m[1];
		} elseif ( '' === $said && preg_match( '/\b[45]\d\d[ -][^\n]{4,300}/', $text, $m ) ) {
			$said = $m[0];
		}
		$to = $to ?: self::emails( preg_split( '/\n(Return-Path|Received|From):/i', $text )[0] );
		// le code étendu du serveur distant est plus précis que celui du rapport (souvent 5.0.0)
		if ( preg_match( '/\b([45]\.\d{1,3}\.\d{1,3})\b/', $said, $m ) && ( '' === $code || preg_match( '/^[45]\.0\.0$/', $code ) ) ) {
			$code = $m[1];
		}
		if ( '' === $code && preg_match( '/\b([45])\d\d[ -]/', $said, $m ) ) {
			$code = $m[1] . '.0.0';
		}
		$late = 'delayed' === $act || preg_match( '/\b(delayed|retard|will be retried|still being attempted|nouvelle tentative)\b/i', $text ) && 'failed' !== $act;
		$why  = self::reason( $code, strtolower( remove_accents( "$said $text" ) ), strtolower( remove_accents( $said ) ) );
		return array( 'to' => array_values( array_unique( $to ) ), 'status' => $code, 'why' => $why, 'late' => (bool) $late, 'hard' => ! $late, 'said' => PX_Store::text( str_replace( array( '<', '>' ), '', $said ?: $text ), 600 ), 'ids' => $ids );
	}

	private static function reason( string $c, string $t, string $said ): string {
		$x = '' !== $said ? $said : $t;
		if ( preg_match( '/^[45]\.2\.2$/', $c ) || preg_match( '/(quota|mailbox (is )?full|over quota|boite pleine|insufficient storage)/', $x ) ) {
			return 'pleine';
		}
		if ( preg_match( '/(spam|blacklist|blocklist|blocked|spamhaus|barracuda|reputation|dmarc|\bspf\b|\bdkim\b|unsolicited|content (rejected|denied)|banned|policy|poor sender)/', $x ) || preg_match( '/^5\.7\.(?!0$|8$)/', $c ) ) {
			return 'spam';
		}
		if ( preg_match( '/^5\.1\.(0|1|3|6|10)$/', $c ) || preg_match( '/(user unknown|unknown user|no such (user|recipient|mailbox|address)|does not exist|doesn.t exist|mailbox (unavailable|not found|unknown)|recipient (address )?rejected|invalid recipient|unknown (recipient|address)|utilisateur inconnu|adresse inconnue|n.existe pas|address not found|recipientnotfound|disabled|inactive)/', $x ) ) {
			return 'adresse';
		}
		if ( preg_match( '/^5\.(1\.2|4\.4|4\.6)$/', $c ) || preg_match( '/(host (or domain name )?not found|domain (not found|does not exist)|nxdomain|unrouteable|no mx|name service error|domaine introuvable)/', $x ) ) {
			return 'domaine';
		}
		if ( preg_match( '/^5\.(3\.4|2\.3)$/', $c ) || preg_match( '/(too large|size limit|exceeds.*size)/', $x ) ) {
			return 'taille';
		}
		if ( preg_match( '/^[45]\.4\./', $c ) || preg_match( '/(timed? ?out|connection (refused|reset)|unreachable|could not connect|greylist)/', $x ) ) {
			return 'injoignable';
		}
		return 'autre';
	}

	/** Identifiants de messages, sans les chevrons. */
	public static function ids( string $s ): array {
		preg_match_all( '/<([^<>\s]{3,240})>/', $s, $m );
		return $m[1];
	}

	// ------------------------------------------------------------ rapports DMARC
	/** Lignes d'un rapport reçu en pièce jointe (xml, gz ou zip). @return array */
	public static function dmarc( string $raw ): array {
		$out = array();
		foreach ( self::parts( $raw ) as $p ) {
			$xml = self::unpack( $p['body'], $p['name'], $p['type'] );
			if ( '' === $xml || false === strpos( $xml, '<feedback' ) || preg_match( '/<!(DOCTYPE|ENTITY)/i', $xml ) ) {
				continue;
			}
			$old = libxml_use_internal_errors( true );
			$f   = simplexml_load_string( $xml, 'SimpleXMLElement', LIBXML_NONET );
			libxml_clear_errors();
			libxml_use_internal_errors( $old );
			if ( ! $f || ! isset( $f->report_metadata ) ) {
				continue;
			}
			$m    = $f->report_metadata;
			$base = array( 'org' => PX_Store::text( (string) $m->org_name, 120 ), 'day_from' => gmdate( 'Y-m-d', (int) $m->date_range->begin ), 'day_to' => gmdate( 'Y-m-d', (int) $m->date_range->end ) );
			$i    = 0;
			foreach ( $f->record as $r ) {
				$ip    = (string) $r->row->source_ip;
				$out[] = $base + array( 'ukey' => md5( $base['org'] . '|' . (string) $m->report_id . '|' . $i++ ), 'domain' => strtolower( (string) $f->policy_published->domain ), 'ip' => filter_var( $ip, FILTER_VALIDATE_IP ) ? $ip : '', 'n' => max( 0, min( 1000000, (int) $r->row->count ) ), 'disposition' => PX_Store::text( (string) $r->row->policy_evaluated->disposition, 12 ),
					'dkim' => 'pass' === strtolower( (string) $r->row->policy_evaluated->dkim ) ? 1 : 0, 'spf' => 'pass' === strtolower( (string) $r->row->policy_evaluated->spf ) ? 1 : 0 );
				if ( $i >= 500 ) {
					break;
				}
			}
		}
		return $out;
	}

	private static function unpack( string $b, string $name, string $type ): string {
		$max = 5000000;
		if ( 0 === strpos( $b, "\x1f\x8b" ) ) {
			$r = @gzdecode( $b, $max ); // phpcs:ignore
			return false === $r ? '' : $r;
		}
		if ( 0 === strpos( $b, "PK\x03\x04" ) && class_exists( 'ZipArchive' ) ) {
			$f = tempnam( get_temp_dir(), 'px' );
			file_put_contents( $f, $b );
			$z   = new ZipArchive();
			$out = '';
			if ( true === $z->open( $f, ZipArchive::RDONLY ) ) {
				$s = $z->statIndex( 0 );
				if ( $s && $s['size'] <= $max ) {
					$out = (string) $z->getFromIndex( 0, $max );
				}
				$z->close();
			}
			unlink( $f );
			return $out;
		}
		return preg_match( '/xml/i', $type . $name ) ? substr( $b, 0, $max ) : '';
	}
}
