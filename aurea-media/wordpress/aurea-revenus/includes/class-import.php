<?php
/** Import du classeur « Portefeuille » (Google Sheets téléchargé en .xlsx) : un onglet par mois, tableau « Nom / Salaire Net / Prestations / Heure Total ». */
defined( 'ABSPATH' ) || exit;

class RV_Import {

	const MONTHS = array( 'janvier' => '01', 'fevrier' => '02', 'mars' => '03', 'avril' => '04', 'mai' => '05', 'juin' => '06', 'juillet' => '07', 'aout' => '08', 'septembre' => '09', 'octobre' => '10', 'novembre' => '11', 'decembre' => '12' );

	public static function read( string $file ): array {
		if ( ! class_exists( 'ZipArchive' ) ) {
			throw new RV_Error( "L'extension PHP « zip » est nécessaire (à activer chez l'hébergeur)." );
		}
		$z = new ZipArchive();
		if ( true !== $z->open( $file ) || false === $z->locateName( 'xl/workbook.xml' ) ) {
			throw new RV_Error( 'Fichier illisible. Dans Google Sheets : Fichier, Télécharger, Microsoft Excel (.xlsx).' );
		}
		$strings = array();
		$ss      = self::xml( $z, 'xl/sharedStrings.xml' );
		foreach ( $ss ? $ss->si : array() as $si ) {
			$t = (string) $si->t;
			foreach ( $si->r as $r ) {
				$t .= (string) $r->t;
			}
			$strings[] = $t;
		}
		$rels = array();
		foreach ( self::xml( $z, 'xl/_rels/workbook.xml.rels' )->Relationship as $r ) {
			$rels[ (string) $r['Id'] ] = 'xl/' . ltrim( preg_replace( '#^/?xl/#', '', (string) $r['Target'] ), '/' );
		}
		$out = array();
		foreach ( self::xml( $z, 'xl/workbook.xml' )->sheets->sheet as $s ) {
			$n = strtolower( remove_accents( (string) $s['name'] ) );
			if ( ! preg_match( '/^([a-z]+)\s*(20\d\d)$/', $n, $m ) || ! isset( self::MONTHS[ $m[1] ] ) ) {
				continue;
			}
			$id    = (string) $s->attributes( 'http://schemas.openxmlformats.org/officeDocument/2006/relationships' )->id;
			$sheet = self::xml( $z, $rels[ $id ] ?? '' );
			if ( $sheet ) {
				$out[ $m[2] . '-' . self::MONTHS[ $m[1] ] ] = self::month( self::cells( $sheet, $strings ) );
			}
		}
		$z->close();
		ksort( $out );
		if ( ! $out ) {
			throw new RV_Error( 'Aucun onglet mensuel trouvé (par exemple « Janvier2026 »).' );
		}
		return $out;
	}

	private static function xml( ZipArchive $z, string $name ) {
		$st = $z->statName( $name );
		if ( ! $st ) {
			return null;
		}
		if ( $st['size'] > 30 * 1024 * 1024 ) {
			throw new RV_Error( 'Fichier trop volumineux.' );
		}
		$old = libxml_use_internal_errors( true );
		$x   = simplexml_load_string( $z->getFromName( $name ), 'SimpleXMLElement', LIBXML_NONET );
		libxml_use_internal_errors( $old );
		if ( false === $x ) {
			throw new RV_Error( 'Fichier Excel abîmé.' );
		}
		return $x;
	}

	private static function cells( SimpleXMLElement $sheet, array $strings ): array {
		$c = array();
		foreach ( $sheet->sheetData->row as $row ) {
			foreach ( $row->c as $x ) {
				$type = (string) $x['t'];
				$v    = 'inlineStr' === $type ? (string) $x->is->t : (string) $x->v;
				if ( 's' === $type ) {
					$v = $strings[ (int) $v ] ?? '';
				}
				if ( '' !== trim( $v ) && 'e' !== $type ) {
					$c[ (string) $x['r'] ] = trim( $v );
				}
			}
		}
		return $c;
	}

	private static function num( $v ): float {
		$v = str_replace( array( ' ', "\u{00a0}", "\u{202f}", '€', ',' ), array( '', '', '', '', '.' ), (string) $v );
		return is_numeric( $v ) ? (float) $v : 0.0;
	}

	private static function month( array $c ): array {
		$head = 52; // position habituelle de l'en-tête « Nom » ; recherchée au cas où le tableau aurait bougé
		foreach ( $c as $ref => $v ) {
			if ( preg_match( '/^D(\d+)$/', $ref, $m ) && preg_match( '/^[^\p{L}]*Nom$/u', $v ) ) {
				$head = (int) $m[1];
			}
		}
		$lines = array();
		for ( $r = $head + 1; $r <= $head + 23; $r++ ) {
			$l = array( 'source' => $c[ "D$r" ] ?? '', 'net_cents' => (int) round( self::num( $c[ "F$r" ] ?? 0 ) * 100 ), 'sessions' => (int) self::num( $c[ "J$r" ] ?? 0 ), 'hours_c' => (int) round( self::num( $c[ "N$r" ] ?? 0 ) * 100 ) );
			if ( $l['net_cents'] || $l['hours_c'] ) {
				$l['source'] = '' !== $l['source'] ? $l['source'] : 'À préciser';
				$lines[]     = $l;
			}
		}
		$pct = (string) ( $c['D32'] ?? '0' );
		$pct = false !== strpos( $pct, '%' ) ? self::num( str_replace( '%', '', $pct ) ) : self::num( $pct ) * 100;
		return array( 'lines' => $lines, 'invest_pct' => (int) round( $pct ), 'threshold_cents' => (int) round( self::num( $c['D37'] ?? 0 ) * 100 ) );
	}

	/** Remplace les mois présents dans le fichier ; les autres mois ne bougent pas. L'état précédent est conservé pour pouvoir annuler. */
	public static function apply( array $months ): array {
		update_option( RV_Store::opt( 'avant_import' ), RV_Store::dump(), false );
		$n    = 0;
		$jobs = array(); // une source inconnue avec beaucoup d'heures et de jours dans un même mois est un salaire
		foreach ( $months as $d ) {
			foreach ( $d['lines'] as $l ) {
				if ( $l['hours_c'] >= 3000 && $l['sessions'] >= 4 && 'autre' === RV_Store::guess( $l['source'] ) ) {
					$jobs[ RV_Store::key( $l['source'] ) ] = 'salaire';
				}
			}
		}
		RV_Store::tx( function () use ( $months, $jobs, &$n ) {
			foreach ( $months as $m => $d ) {
				$kinds = array(); // choix d'encaissement déjà faits ce mois là : repris pour le même revenu, ou le seul de cette source
				foreach ( RV_Store::rows( 'SELECT s.name_key k, e.net_cents c, e.tax_kind t, (SELECT COUNT(*) FROM ' . RV_Store::t( 'entries' ) . ' x WHERE x.month=e.month AND x.source_id=e.source_id) n FROM ' . RV_Store::t( 'entries' ) . ' e JOIN ' . RV_Store::t( 'sources' ) . ' s ON s.id=e.source_id WHERE e.month=%s AND e.tax_kind IS NOT NULL', array( $m ) ) as $o ) {
					$kinds[ 1 === (int) $o['n'] ? $o['k'] : $o['k'] . '|' . $o['c'] ] = $o['t'];
				}
				RV_Store::run( 'DELETE FROM ' . RV_Store::t( 'entries' ) . ' WHERE month=%s', array( $m ) );
				$old = RV_Store::rows( 'SELECT invested_cents FROM ' . RV_Store::t( 'months' ) . ' WHERE month=%s', array( $m ) );
				RV_Store::save_month( $m, $d + array( 'invested_cents' => $old[0]['invested_cents'] ?? null ) );
				foreach ( $d['lines'] as $l ) {
					$key = RV_Store::key( $l['source'] );
					RV_Store::keep_kind( RV_Store::save_entry( $l + array( 'month' => $m, 'category' => $jobs[ $key ] ?? null ) ), $kinds[ $key ] ?? ( $kinds[ $key . '|' . $l['net_cents'] ] ?? null ) );
					$n++;
				}
			}
			RV_Store::run( 'DELETE FROM ' . RV_Store::t( 'sources' ) . ' WHERE id NOT IN (SELECT source_id FROM ' . RV_Store::t( 'entries' ) . ')' );
		} );
		return array( 'months' => count( $months ), 'entries' => $n );
	}

	public static function undo(): void {
		$d = get_option( RV_Store::opt( 'avant_import' ) );
		if ( ! $d ) {
			throw new RV_Error( 'Aucun import à annuler.' );
		}
		RV_Store::restore( $d );
		delete_option( RV_Store::opt( 'avant_import' ) );
	}
}
