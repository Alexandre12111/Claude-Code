<?php
/**
 * Sauvegarde automatique, export complet et restauration (tables + justificatifs, sans les clés API).
 */
defined( 'ABSPATH' ) || exit;

class AC_Backup {

	const TABLES = array( 'fiscal_years', 'accounts', 'categories', 'parties', 'documents', 'bank_transactions', 'sales_invoices', 'sales_invoice_lines',
		'expenses', 'allocations', 'associate_movements', 'fixed_assets', 'entries', 'entry_lines', 'vat_returns', 'month_closings', 'audit_log', 'supplier_rules', 'mileage' );
	const SETTINGS = array( 'company', 'tax', 'invoicing', 'qonto', 'ai', 'bank_statement', 'confirmed', 'vehicle', 'reminders' );
	const KEEP = 30;
	/** Choix de l'utilisateur stockés hors des réglages. */
	const STATE = array( 'calendar_done', 'calendar_reminded', 'not_duplicates', 'duplicate_ok_suppliers', 'closing_path', 'recurring', 'demarches' );

	private static function dump(): string {
		$data = array( 'app' => 'aurea-compta', 'version' => AC_VERSION, 'schema' => AC_DB::SCHEMA_VERSION, 'date' => current_time( 'c' ), 'tables' => array(), 'settings' => array() );
		foreach ( self::TABLES as $t ) {
			global $wpdb;
			$data['tables'][ $t ] = $wpdb->get_results( 'SELECT * FROM ' . AC_DB::t( $t ), ARRAY_A ) ?: array();
		}
		foreach ( self::SETTINGS as $s ) {
			$data['settings'][ $s ] = get_option( AC_DB::opt( 's_' . $s ), null );
		}
		foreach ( self::STATE as $s ) {
			$data['etat'][ $s ] = get_option( AC_DB::opt( $s ), null );
		}
		$json = wp_json_encode( $data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE );
		if ( ! $json ) {
			throw new AC_Error( 'Sauvegarde impossible : données illisibles.' );
		}
		return $json;
	}

	private static function dir(): string {
		$d = AC_DB::docs_dir() . '/_sauvegardes';
		wp_mkdir_p( $d );
		return $d;
	}

	/** Copie de la base dans le dossier privé, 30 dernières conservées. */
	public static function backup( string $reason = 'auto' ): string {
		$name = 'aurea-' . current_time( 'Ymd-His' ) . "-$reason.json.gz";
		$gz   = gzencode( self::dump(), 6 );
		if ( file_put_contents( self::dir() . "/$name", $gz ) !== strlen( $gz ) ) {
			@unlink( self::dir() . "/$name" );
			throw new AC_Error( "Sauvegarde impossible : espace disque insuffisant sur l'hébergement." );
		}
		$files = glob( self::dir() . '/aurea-*.json.gz' );
		sort( $files );
		foreach ( array_slice( $files, 0, max( 0, count( $files ) - self::KEEP ) ) as $old ) {
			@unlink( $old );
		}
		return $name;
	}

	public static function daily(): void {
		if ( ! glob( self::dir() . '/aurea-' . current_time( 'Ymd' ) . '*' ) ) {
			self::backup( 'quotidienne' );
		}
		self::weekly_email();
	}

	/** Copie hors de l'hébergement : la sauvegarde des données envoyée chaque semaine par e-mail (si l'utilisateur l'a activé). */
	public static function weekly_email( bool $force = false ): bool {
		if ( empty( AC_DB::get_setting( 'reminders' )['backup_email'] ) && ! $force ) {
			return false;
		}
		$last = (string) get_option( AC_DB::opt( 'backup_mailed' ), '' );
		if ( ! $force && $last && strtotime( AC_DB::today() ) - strtotime( $last ) < 7 * DAY_IN_SECONDS ) {
			return false;
		}
		$list = self::list();
		$f    = $list ? self::dir() . '/' . $list[0]['name'] : self::dir() . '/' . self::backup( 'quotidienne' );
		$ok   = wp_mail( AC_Calendar::recipient(), '[Aurea Compta] Sauvegarde hebdomadaire de vos données',
			"Bonjour,\n\nVoici la sauvegarde de votre comptabilité (données, sans les fichiers des justificatifs ni les clés API). Conservez cet e-mail : le fichier joint se restaure dans Clôture et exports.\n\n"
			. "Pensez aussi à télécharger chaque mois l'archive complète, qui contient les justificatifs.\n\nAurea Compta", array(), array( $f ) );
		if ( $ok ) {
			update_option( AC_DB::opt( 'backup_mailed' ), AC_DB::today(), false );
		}
		return $ok;
	}

	public static function read( string $name ): array {
		$f = self::dir() . '/' . basename( $name );
		if ( ! preg_match( '/^aurea-[\w-]+\.json\.gz$/', basename( $name ) ) || ! file_exists( $f ) ) {
			throw new AC_Error( 'Sauvegarde introuvable.' );
		}
		return array( basename( $name ), (string) file_get_contents( $f ) );
	}

	public static function list(): array {
		$out = array();
		foreach ( array_reverse( glob( self::dir() . '/aurea-*.json.gz' ) ?: array() ) as $f ) {
			$out[] = array( 'name' => basename( $f ), 'size' => filesize( $f ), 'date' => gmdate( 'c', filemtime( $f ) ) );
		}
		return $out;
	}

	/** Archive complète : données + justificatifs. */
	public static function full_export(): string {
		$files = array( 'donnees.json' => self::dump(), 'manifest.json' => wp_json_encode( array( 'app' => 'aurea-compta', 'date' => current_time( 'c' ), 'schema' => AC_DB::SCHEMA_VERSION ) ) );
		$base  = AC_DB::docs_dir();
		$it    = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $base, FilesystemIterator::SKIP_DOTS ) );
		foreach ( $it as $f ) {
			$rel = substr( $f->getPathname(), strlen( $base ) + 1 );
			if ( $f->isFile() && 0 !== strpos( $rel, '_sauvegardes' ) && ! in_array( $rel, array( '.htaccess', 'index.php', 'web.config' ), true ) ) {
				$files[ 'documents/' . $rel ] = array( 'file' => $f->getPathname() );
			}
		}
		return AC_Xlsx::zip( $files );
	}

	/** Remplace les données par celles de la sauvegarde : tout ou rien. */
	private static function load( $data ): void {
		if ( ! is_array( $data ) || 'aurea-compta' !== ( $data['app'] ?? '' ) || empty( $data['tables']['accounts'] ) ) {
			throw new AC_Error( "Ce fichier n'est pas une sauvegarde Aurea Compta." );
		}
		if ( (int) ( $data['schema'] ?? 0 ) > AC_DB::SCHEMA_VERSION ) {
			throw new AC_Error( "Cette sauvegarde vient d'une version plus récente du logiciel : mettez d'abord l'extension à jour." );
		}
		self::backup( 'avant-restauration' );
		AC_DB::tx( function () use ( $data ) {
			foreach ( self::TABLES as $t ) {
				AC_DB::exec( 'DELETE FROM {' . $t . '}' );
				foreach ( $data['tables'][ $t ] ?? array() as $row ) {
					AC_DB::insert( $t, $row ); // une ligne refusée annule toute la restauration
				}
			}
		} );
		foreach ( self::SETTINGS as $s ) {
			if ( isset( $data['settings'][ $s ] ) ) {
				update_option( AC_DB::opt( 's_' . $s ), $data['settings'][ $s ], false );
			}
		}
		foreach ( self::STATE as $s ) {
			if ( isset( $data['etat'][ $s ] ) ) {
				update_option( AC_DB::opt( $s ), $data['etat'][ $s ], false );
			}
		}
		AC_DB::migrate(); // sauvegarde d'une version antérieure
	}

	/** Restaure une archive d'export complet (la situation actuelle est sauvegardée avant). */
	public static function restore( string $archive ): array {
		if ( "\x1f\x8b" === substr( $archive, 0, 2 ) ) { // sauvegarde quotidienne ou reçue par e-mail : données seules
			self::load( json_decode( (string) @gzdecode( $archive ), true ) );
			return array( 'ok' => true, 'documents' => 0 );
		}
		$tmp = tempnam( get_temp_dir(), 'ac-restore' );
		file_put_contents( $tmp, $archive );
		$z = new ZipArchive();
		if ( true !== $z->open( $tmp ) || false === $z->locateName( 'donnees.json' ) || false === $z->locateName( 'manifest.json' ) ) {
			@unlink( $tmp );
			throw new AC_Error( 'Archive invalide : donnees.json ou manifest.json manquant.' );
		}
		$data = json_decode( (string) $z->getFromName( 'donnees.json' ), true );
		try {
			self::load( $data );
		} catch ( Throwable $e ) {
			$z->close();
			@unlink( $tmp );
			throw $e;
		}
		$base = realpath( AC_DB::docs_dir() );
		$n    = 0;
		for ( $i = 0; $i < $z->numFiles; $i++ ) {
			$name = $z->getNameIndex( $i );
			if ( 0 !== strpos( $name, 'documents/' ) || '/' === substr( $name, -1 ) || false !== strpos( $name, '..' ) ) {
				continue;
			}
			$ext = strtolower( pathinfo( $name, PATHINFO_EXTENSION ) );
			if ( 'bin' !== $ext && ! isset( AC_Services::DOC_TYPES[ $ext ] ) ) {
				$name .= '.bin'; // même règle que neutralize_documents() : aucune extension active dans le dossier des pièces
			}
			$target = $base . '/' . substr( $name, 10 );
			wp_mkdir_p( dirname( $target ) );
			file_put_contents( $target, $z->getFromIndex( $i ) );
			$n++;
		}
		$z->close();
		@unlink( $tmp );
		AC_DB::audit( 'restauration', 'sauvegarde', null, null, array( 'date_archive' => $data['date'] ?? null, 'documents' => $n ) );
		return array( 'ok' => true, 'documents' => $n );
	}
}
