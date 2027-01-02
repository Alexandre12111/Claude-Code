<?php
/** Reconnaît une même vidéo publiée sur plusieurs réseaux, même avec un titre différent ou à une autre heure, et réunit celles qui ont été séparées par erreur. */
defined( 'ABSPATH' ) || exit;

class AV_Groupe {

	const VIDES = array( 'avec', 'pour', 'dans', 'vous', 'votre', 'vos', 'cette', 'mais', 'plus', 'tout', 'tous', 'comment', 'pourquoi', 'voici', 'sans', 'etre', 'faire', 'fait', 'quand', 'elle', 'elles', 'nous', 'leur', 'leurs', 'shorts', 'short', 'reel', 'video', 'parce', 'j-etais', 'etais' );

	/** Mots porteurs de sens du titre ou de la première ligne, sans mots clés : les fins de texte se répètent d'une vidéo à l'autre. */
	private static function mots( string $text ): array {
		$l = trim( strtok( trim( $text ), "\n" ) ?: '' );
		$w = explode( '-', sanitize_title( preg_replace( '/[#@][\p{L}\p{N}_]+/u', ' ', $l ) ) );
		return array_values( array_unique( array_filter( $w, function ( $x ) { return strlen( $x ) > 3 && ! in_array( $x, self::VIDES, true ); } ) ) );
	}

	/** Description d'une publication, à comparer aux autres. */
	public static function trait_de( string $title, string $caption, string $at, string $net ): array {
		$k = array();
		foreach ( array( $title . "\n" . $caption, $title, $caption ) as $t ) {
			$k[] = AV_Store::key( $t )[0];
		}
		$m = array_values( array_unique( array_filter( $k, function ( $x ) { return 0 === strpos( $x, 'm:' ); } ) ) );
		return array( 'm' => $m, 't' => 'google' === $net ? array() : array_values( array_unique( array_filter( $k, function ( $x ) { return 0 === strpos( $x, 't:' ); } ) ) ), 'w' => array_filter( array( self::mots( $title ), self::mots( $caption ) ) ), 'at' => strtotime( $at . ' UTC' ), 'net' => $net );
	}

	private static function proche( string $a, string $b ): bool {
		return 0 === strpos( "$b-", "$a-" ) || 0 === strpos( "$a-", "$b-" ) || min( strlen( $a ), strlen( $b ) ) > 7 && levenshtein( $a, $b ) <= 2;
	}

	/** 1 : même sujet. 2 : titre voisin. 3 : même heure. 4 : même moment de la journée. 0 : deux vidéos différentes. */
	public static function rang( array $a, array $b ): int {
		$gap = abs( $a['at'] - $b['at'] );
		if ( array_intersect( $a['m'], $b['m'] ) || array_intersect( $a['t'], $b['t'] ) ) {
			return $gap < 46 * DAY_IN_SECONDS ? 1 : 0;
		}
		if ( $a['m'] && $b['m'] ) { // « Si j'étais X » et « Si j'étais Y » : seul un nom voisin, le même jour, est la même vidéo
			foreach ( $a['m'] as $x ) {
				foreach ( $b['m'] as $y ) {
					if ( $gap <= 12 * HOUR_IN_SECONDS && self::proche( $x, $y ) ) {
						return 2;
					}
				}
			}
			return 0;
		}
		if ( $gap <= 3 * DAY_IN_SECONDS ) {
			foreach ( $a['w'] as $x ) {
				foreach ( $b['w'] as $y ) {
					$n = min( count( $x ), count( $y ) );
					if ( $n >= 3 && count( array_intersect( $x, $y ) ) >= .75 * $n ) {
						return 2;
					}
				}
			}
		}
		return $gap <= 30 * MINUTE_IN_SECONDS ? 3 : ( $gap <= 3 * HOUR_IN_SECONDS && 'google' !== $a['net'] && 'google' !== $b['net'] ? 4 : 0 );
	}

	/** Vidéos ayant une publication autour d'une date. Une vidéo détachée à la main reste à part. */
	private static function autour( string $from, string $to ): array {
		$out = array();
		$p   = AV_Store::t( 'posts' );
		foreach ( AV_Store::rows( 'SELECT v.id,v.skey,v.title,v.renamed,v.hidden,v.img,p.net,p.caption,p.at,p.status,p.id post FROM ' . AV_Store::t( 'videos' ) . " v JOIN $p p ON p.video_id=v.id WHERE NOT (v.skey='' AND v.renamed=1) AND v.id IN (SELECT video_id FROM $p WHERE at BETWEEN %s AND %s) ORDER BY v.id,p.id", array( $from, $to ) ) as $r ) {
			$i = (int) $r['id'];
			if ( ! isset( $out[ $i ] ) ) {
				$out[ $i ] = array( 'id' => $i, 'skey' => $r['skey'], 'title' => $r['title'], 'renamed' => (int) $r['renamed'], 'hidden' => (int) $r['hidden'], 'img' => $r['img'], 'nets' => array(), 'p' => array() );
			}
			$t = self::trait_de( '', $r['caption'], $r['at'], $r['net'] );
			if ( 0 === strpos( $r['skey'], 'm:' ) ) {
				$t['m'] = array_values( array_unique( array_merge( $t['m'], array( $r['skey'] ) ) ) );
			} elseif ( 0 === strpos( $r['skey'], 't:' ) && 'google' !== $r['net'] ) {
				$t['t'] = array_values( array_unique( array_merge( $t['t'], array( $r['skey'] ) ) ) );
			}
			$t['w'][]           = self::mots( $r['title'] );
			$out[ $i ]['p'][]   = $t;
			if ( 'error' !== $r['status'] ) { // une publication refusée ne prend pas la place de celle qui a réussi
				$out[ $i ]['nets'][ $r['net'] ] = 1;
			}
		}
		return $out;
	}

	private static function jour( int $t ): string {
		return gmdate( 'Y-m-d H:i:s', $t );
	}

	/** Meilleure correspondance entre deux ensembles de publications : [ rang, écart ]. */
	private static function lien( array $a, array $b ): array {
		$best = array( 9, PHP_INT_MAX );
		foreach ( $a as $x ) {
			foreach ( $b as $y ) {
				$r = self::rang( $x, $y );
				if ( $r ) {
					$best = min( $best, array( $r, abs( $x['at'] - $y['at'] ) ) );
				}
			}
		}
		if ( $best[0] > 1 ) { // sujets différents annoncés : jamais réunies sur la seule heure
			$ma = array_merge( ...array_column( $a, 'm' ) );
			$mb = array_merge( ...array_column( $b, 'm' ) );
			if ( $ma && $mb && $best[0] > 2 ) {
				return array( 9, PHP_INT_MAX );
			}
		}
		return $best;
	}

	/** Vidéo existante à laquelle rattacher une nouvelle publication, ou 0. */
	public static function pour( array $p ): int {
		$t    = array( self::trait_de( (string) ( $p['title'] ?? '' ), $p['caption'], $p['at'], $p['net'] ) );
		$at   = $t[0]['at'];
		$best = array( 9, PHP_INT_MAX, 0 );
		$same = 0;
		foreach ( self::autour( self::jour( $at - 46 * DAY_IN_SECONDS ), self::jour( $at + 46 * DAY_IN_SECONDS ) ) as $v ) {
			if ( isset( $v['nets'][ $p['net'] ] ) ) {
				continue;
			}
			$l     = self::lien( $t, $v['p'] );
			$same += 4 === $l[0] ? 1 : 0;
			$best  = min( $best, array( $l[0], $l[1], $v['id'] ) );
		}
		return $best[0] < 4 || 4 === $best[0] && 1 === $same ? $best[2] : 0;
	}

	/** Réunit les vidéos récentes coupées en deux. Seulement si elles n'ont aucun réseau en commun. @return int nombre de vidéos réunies */
	public static function ranger(): int {
		$l = array_filter( self::autour( self::jour( time() - 60 * DAY_IN_SECONDS ), self::jour( time() + 60 * DAY_IN_SECONDS ) ), function ( $v ) { return ! $v['hidden']; } ); // une vidéo masquée reste masquée
		$n = 0;
		for ( $k = 0; $k < 50; $k++ ) {
			$pairs = array();
			$near  = array();
			foreach ( $l as $a ) {
				foreach ( $l as $b ) {
					if ( $a['id'] < $b['id'] && ! array_intersect_key( $a['nets'], $b['nets'] ) ) {
						$x = self::lien( $a['p'], $b['p'] );
						if ( $x[0] < 9 ) {
							$pairs[] = array( $x[0], $x[1], $a['id'], $b['id'] );
							foreach ( 4 === $x[0] ? array( $a['id'], $b['id'] ) : array() as $i ) {
								$near[ $i ] = 1 + ( $near[ $i ] ?? 0 );
							}
						}
					}
				}
			}
			$pairs = array_filter( $pairs, function ( $x ) use ( $near ) { return $x[0] < 4 || 1 === $near[ $x[2] ] && 1 === $near[ $x[3] ]; } );
			if ( ! $pairs ) {
				break;
			}
			$x = min( $pairs );
			$a = $l[ $x[2] ];
			$b = $l[ $x[3] ];
			if ( $b['renamed'] > $a['renamed'] || $b['renamed'] === $a['renamed'] && count( $b['nets'] ) > count( $a['nets'] ) ) {
				list( $a, $b ) = array( $b, $a );
			}
			self::reunir( $b['id'], $a['id'] );
			$l[ $a['id'] ]['nets'] += $b['nets'];
			$l[ $a['id'] ]['p']     = array_merge( $a['p'], $b['p'] );
			unset( $l[ $b['id'] ] );
			$n++;
		}
		return $n;
	}

	/** Verse une vidéo dans une autre. Le nom choisi à la main et la miniature sont gardés. */
	public static function reunir( int $from, int $into ): void {
		$t = AV_Store::t( 'videos' );
		$a = AV_Store::row( "SELECT * FROM $t WHERE id=%d", array( $from ) );
		$b = AV_Store::row( "SELECT * FROM $t WHERE id=%d", array( $into ) );
		if ( ! $a || ! $b ) {
			return;
		}
		if ( ! (int) $b['renamed'] && 0 !== strpos( $b['skey'], 'm:' ) && 0 === strpos( $a['skey'], 'm:' ) ) {
			AV_Store::run( "UPDATE $t SET skey=%s,title=%s WHERE id=%d", array( $a['skey'], $a['title'], $into ) );
		}
		AV_Store::run( 'UPDATE ' . AV_Store::t( 'posts' ) . ' SET video_id=%d WHERE video_id=%d', array( $into, $from ) );
		AV_Store::clean();
	}
}
