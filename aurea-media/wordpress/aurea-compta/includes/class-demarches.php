<?php
/**
 * Démarches accompagnées de A à Z : ce qu'il y a à faire maintenant, étape par étape, avec les valeurs prêtes à recopier.
 * L'application prépare et mémorise l'avancement. Elle n'envoie rien et ne paie rien à la place de l'utilisateur.
 */
defined( 'ABSPATH' ) || exit;

class AC_Demarches {

	const OPT = 'demarches';

	/** Obligations du calendrier guidées ici (la clôture a son propre parcours). */
	const GUIDES = array( 'tva', 'tva-acompte', 'des', 'cfe-decl', 'cfe', 'is-acompte' );

	/** Démarches à la demande, sans date limite. */
	const LIBRARY = array( 'regularite', 'kbis', 'siege', 'beneficiaire', 'controle' );

	/** Étapes connues : seule une de ces valeurs est enregistrée. */
	const STEPS = array( 'controle', 'valider', 'ouvrir', 'saisir', 'rembourser', 'payer', 'decision', 'annonce', 'guichet', 'preparer', 'suivre', 'preuve' );

	/** À partir de quand une échéance passe dans « À faire maintenant ». */
	const NOW_DAYS = 45;

	private static function state(): array {
		return (array) get_option( AC_DB::opt( self::OPT ), array() );
	}

	private static function save( string $key, array $v ): void {
		$s         = self::state();
		$s[ $key ] = array_merge( (array) ( $s[ $key ] ?? array() ), $v );
		update_option( AC_DB::opt( self::OPT ), $s, false );
	}

	private static function kind( string $key ): string {
		return explode( ':', $key )[0];
	}

	/** Adresse de la démarche dans l'application : guide pas à pas, parcours de clôture ou page d'origine. */
	public static function link( array $item ): string {
		return in_array( self::kind( $item['key'] ), self::GUIDES, true ) ? '#/demarches?faire=' . $item['key'] : ( 0 === strpos( (string) $item['link'], '#' ) ? $item['link'] : '#/echeances' );
	}

	/** Premier jour où la démarche peut être faite. */
	private static function opens( array $item ): string {
		list( $kind, $a ) = array_pad( explode( ':', $item['key'] ), 2, '' );
		if ( in_array( $kind, array( 'tva', 'des' ), true ) ) { // jamais avant la fin du mois concerné
			return gmdate( 'Y-m-d', strtotime( "$a-01 +1 month" ) );
		}
		if ( in_array( $kind, array( 'liasse', 'is-solde', 'approbation', 'greffe' ), true ) ) {
			$end = (string) AC_DB::val( 'SELECT end_date FROM {fiscal_years} WHERE id=?', array( (int) $a ) );
			return $end ? gmdate( 'Y-m-d', strtotime( "$end +1 day" ) ) : $item['due'];
		}
		return gmdate( 'Y-m-d', strtotime( $item['due'] . ' -' . self::NOW_DAYS . ' days' ) );
	}

	private static function with( array $it ): array {
		$s = self::state()[ $it['key'] ] ?? array();
		return $it + array( 'cible' => self::link( $it ), 'guide' => in_array( self::kind( $it['key'] ), self::GUIDES, true ), 'ouvre' => self::opens( $it ),
			'etape' => $s['etape'] ?? null, 'fait_le' => $s['fait_le'] ?? $it['done_at'], 'document_id' => self::doc( $s ) );
	}

	/** Justificatif enregistré, s'il existe toujours. */
	private static function doc( array $s ): ?int {
		$id = (int) ( $s['document_id'] ?? 0 );
		return $id && AC_DB::ival( 'SELECT COUNT(*) FROM {documents} WHERE id=?', array( $id ) ) ? $id : null;
	}

	public static function uses_document( int $id ): bool {
		return in_array( $id, array_map( 'intval', array_column( self::state(), 'document_id' ) ), true );
	}

	/** La page : à faire maintenant, ensuite, terminées récemment, démarches à la demande et identifiants de la société. */
	public static function overview(): array {
		$t    = AC_DB::today();
		$seen = array();
		$out  = array( 'maintenant' => array(), 'ensuite' => array(), 'faites' => array() );
		foreach ( AC_Calendar::items( gmdate( 'Y-m-d', strtotime( "$t -12 months" ) ), gmdate( 'Y-m-d', strtotime( "$t +6 months" ) ) ) as $it ) {
			$it = self::with( $it );
			if ( $it['done'] ) {
				$out['faites'][] = $it;
			} elseif ( $it['ouvre'] <= $t && $it['days'] <= self::NOW_DAYS ) {
				$out['maintenant'][] = $it;
			} elseif ( ! isset( $seen[ self::kind( $it['key'] ) ] ) ) { // la prochaine de chaque sorte suffit
				$seen[ self::kind( $it['key'] ) ] = true;
				$out['ensuite'][]                 = $it;
			}
		}
		$out['faites'] = array_slice( array_reverse( $out['faites'] ), 0, 12 );
		$s             = self::state();
		foreach ( self::LIBRARY as $k ) {
			$out['demande'][ $k ] = array( 'etape' => $s[ $k ]['etape'] ?? null, 'fait_le' => $s[ $k ]['fait_le'] ?? null, 'document_id' => self::doc( $s[ $k ] ?? array() ) );
		}
		return $out + array( 'societe' => self::company() );
	}

	private static function company(): array {
		$c = AC_DB::get_setting( 'company' );
		return array_intersect_key( $c, array_flip( array( 'name', 'legal_form', 'siren', 'siret', 'vat_number', 'address', 'naf', 'capital_cents', 'creation_date', 'associate_name' ) ) );
	}

	private static function item( string $key ): array {
		$t = AC_DB::today();
		foreach ( AC_Calendar::items( gmdate( 'Y-m-d', strtotime( "$t -36 months" ) ), gmdate( 'Y-m-d', strtotime( "$t +14 months" ) ) ) as $it ) {
			if ( $it['key'] === $key ) {
				return self::with( $it );
			}
		}
		throw new AC_Error( "Cette démarche n'est pas dans votre calendrier." );
	}

	/** Tout ce qu'il faut pour suivre une démarche sans quitter l'écran. */
	public static function detail( string $key ): array {
		$kind = self::kind( $key );
		if ( in_array( $key, self::LIBRARY, true ) ) {
			$s = self::state()[ $key ] ?? array();
			return array( 'key' => $key, 'type' => $key, 'etape' => $s['etape'] ?? null, 'fait_le' => $s['fait_le'] ?? null, 'document_id' => self::doc( $s ), 'societe' => self::company(),
				'exercices' => 'controle' === $key ? AC_DB::q( 'SELECT id, start_date, end_date, status FROM {fiscal_years} ORDER BY start_date DESC' ) : array() );
		}
		if ( ! in_array( $kind, self::GUIDES, true ) ) {
			throw new AC_Error( 'Démarche inconnue.' );
		}
		$it  = self::item( $key );
		$out = $it + array( 'type' => $kind, 'societe' => self::company(), 'trop_tot' => AC_DB::today() < $it['ouvre'] );
		$arg = explode( ':', $key );
		if ( 'tva' === $kind ) {
			$out += self::vat_period( $arg[1] );
		} elseif ( 'des' === $kind ) {
			$out['des'] = AC_Calendar::des_month( $arg[1] );
		} elseif ( 'is-acompte' === $kind ) {
			$out['montant_cents'] = (int) round( (int) AC_DB::get_setting( 'tax' )['previous_is_cents'] / 4 );
		}
		return $out;
	}

	private static function vat_period( string $ym ): array {
		$end = gmdate( 'Y-m-t', strtotime( "$ym-01" ) );
		foreach ( AC_Vat::periods( (int) substr( $ym, 0, 4 ) ) as $p ) {
			if ( $p['end'] === $end ) {
				$r = AC_DB::q1( 'SELECT id, status FROM {vat_returns} WHERE period_start=? AND period_end=?', array( $p['start'], $p['end'] ) );
				return array( 'start' => $p['start'], 'end' => $p['end'], 'statut' => $r['status'] ?? null );
			}
		}
		throw new AC_Error( 'Période de TVA introuvable.' );
	}

	public static function step( string $key, string $step ): array {
		$d = self::detail( $key );
		if ( ! in_array( $step, self::STEPS, true ) ) {
			throw new AC_Error( 'Étape inconnue.' );
		}
		self::save( $d['key'], array( 'etape' => $step ) );
		return array( 'ok' => true );
	}

	/** Démarche terminée : date, justificatif facultatif, calendrier et déclaration de TVA mis à jour ensemble. */
	public static function finish( string $key, string $date, int $document_id = 0 ): array {
		$d = self::detail( $key );
		$t = DateTime::createFromFormat( 'Y-m-d', $date );
		if ( ! $t || $t->format( 'Y-m-d' ) !== $date || $date > AC_DB::today() ) {
			throw new AC_Error( 'Indiquez la date du jour ou une date passée.' );
		}
		if ( ! empty( $d['ouvre'] ) && in_array( $d['type'], array( 'tva', 'des' ), true ) && $date < $d['ouvre'] ) {
			throw new AC_Error( 'Cette déclaration se fait une fois le mois terminé.' );
		}
		if ( $document_id && ! AC_DB::ival( 'SELECT COUNT(*) FROM {documents} WHERE id=?', array( $document_id ) ) ) {
			throw new AC_Error( 'Justificatif introuvable.' );
		}
		AC_DB::tx( function () use ( $d, $key, $date, $document_id ) {
			if ( 'tva' === $d['type'] && 'deposee' !== $d['statut'] ) {
				$r = AC_DB::q1( 'SELECT id, status FROM {vat_returns} WHERE period_start=? AND period_end=?', array( $d['start'], $d['end'] ) );
				if ( ! $r || 'validee' !== $r['status'] ) {
					throw new AC_Error( "Validez d'abord la déclaration dans l'application : c'est ce qui reporte votre crédit au mois suivant." );
				}
				AC_Vat::mark_filed( (int) $r['id'], $date );
			}
			if ( ! in_array( $key, self::LIBRARY, true ) ) {
				AC_Calendar::set_done( $key, true, $date );
			}
			self::save( $key, array( 'etape' => null, 'fait_le' => $date ) + ( $document_id ? array( 'document_id' => $document_id ) : array() ) );
		} );
		$next = self::overview()['maintenant'][0] ?? null;
		return array( 'ok' => true, 'suivante' => $next ? array( 'title' => $next['title'], 'cible' => $next['cible'], 'days' => $next['days'] ) : null );
	}
}
