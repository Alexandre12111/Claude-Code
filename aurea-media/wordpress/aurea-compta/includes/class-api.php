<?php
/**
 * API REST (wp-json/aurea/v1/...), réservée aux administrateurs connectés.
 * Les chemins reprennent ceux de l'interface : /api/xxx côté navigateur → aurea/v1/xxx.
 */
defined( 'ABSPATH' ) || exit;

class AC_Api {

	const NS = 'aurea/v1';
	/** Actions que le bouton « Annuler » sait défaire, tant qu'aucune écriture n'a été validée au passage. */
	const UNDO = array( 'classify', 'accept', 'accept_all', 'tx_bulk', 'create_expense', 'update_expense', 'delete_expense', 'expense_lost', 'expense_unlost', 'mileage_add', 'mileage_delete', 'add_movement', 'link_movement', 'delete_movement' );

	public static function init(): void {
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
	}

	public static function routes(): void {
		register_rest_route( self::NS, '/(?P<path>.+)', array(
			'methods'             => 'GET, POST, PUT, DELETE',
			'callback'            => array( __CLASS__, 'dispatch' ),
			'permission_callback' => function () {
				return current_user_can( AC_CAP );
			},
		) );
	}

	/** Table des routes : [méthode, motif, fonction]. */
	private static function table(): array {
		return array(
			array( 'GET', 'overview', 'overview' ),
			array( 'GET', 'overview/trends', 'overview_trends' ),
			array( 'GET', 'settings', 'get_settings' ),
			array( 'PUT', 'settings/(\w+)', 'put_setting' ),
			array( 'PUT', 'secrets', 'put_secrets' ),
			array( 'GET', 'fiscal-years', 'fiscal_years' ),
			array( 'GET', 'vat/exercise', 'vat_exercise' ),
			array( 'GET', 'calendar', 'calendar' ),
			array( 'GET', 'subscriptions', 'subscriptions' ),
			array( 'POST', 'subscriptions', 'subscriptions_save' ),
			array( 'GET', 'subscriptions/candidates', 'subscriptions_candidates' ),
			array( 'GET', 'triage', 'triage' ),
			array( 'GET', 'year/(\d{4})', 'year' ),
			array( 'POST', 'checks/not-duplicate', 'not_duplicate' ),
			array( 'POST', 'calendar/done', 'calendar_done' ),
			array( 'GET', 'demarches', 'demarches' ),
			array( 'GET', 'demarche', 'demarche' ),
			array( 'POST', 'demarche/etape', 'demarche_step' ),
			array( 'POST', 'demarche/fin', 'demarche_finish' ),
			array( 'POST', 'calendar/test-email', 'calendar_test' ),
			array( 'GET', 'des', 'des_months' ),
			array( 'GET', 'des/(\d{4}-\d{2})', 'des_month' ),
			array( 'GET', 'des/(\d{4}-\d{2})/csv', 'des_csv' ),
			array( 'GET', 'des-clients', 'des_clients' ),
			array( 'PUT', 'parties/(\d+)', 'update_party' ),
			array( 'POST', 'vies', 'vies' ),
			array( 'GET', 'vat/tax-payments', 'vat_tax_payments' ),
			array( 'POST', 'fiscal-years', 'add_fiscal_year' ),
			array( 'GET', 'categories', 'categories' ),
			array( 'POST', 'categories', 'save_category' ),
			array( 'GET', 'accounts', 'accounts' ),
			array( 'POST', 'accounts', 'add_account' ),
			array( 'GET', 'parties', 'parties' ),
			array( 'GET', 'transactions', 'transactions' ),
			array( 'POST', 'transactions', 'add_transaction' ),
			array( 'POST', 'transactions/accept-all', 'accept_all' ),
			array( 'GET', 'transactions/groups', 'tx_groups' ),
			array( 'POST', 'transactions/bulk', 'tx_bulk' ),
			array( 'POST', 'transactions/(\d+)/document', 'tx_document' ),
			array( 'POST', 'expenses/(\d+)/document', 'expense_document' ),
			array( 'POST', 'qonto/attachments', 'qonto_attachments' ),
			array( 'POST', 'reprise', 'reprise' ),
			array( 'GET', 'mileage', 'mileage' ),
			array( 'POST', 'mileage', 'mileage_add' ),
			array( 'DELETE', 'mileage/(\d+)', 'mileage_delete' ),
			array( 'GET', 'mileage/pdf', 'mileage_pdf' ),
			array( 'GET', 'transactions/(\d+)', 'transaction' ),
			array( 'POST', 'transactions/(\d+)/classify', 'classify' ),
			array( 'POST', 'transactions/(\d+)/accept', 'accept' ),
			array( 'POST', 'qonto/sync', 'qonto_sync' ),
			array( 'POST', 'qonto/auto', 'qonto_auto' ),
			array( 'POST', 'qonto/test', 'qonto_test' ),
			array( 'POST', 'import/csv', 'import_csv' ),
			array( 'POST', 'documents', 'upload' ),
			array( 'GET', 'documents', 'documents' ),
			array( 'GET', 'documents/(\d+)/file', 'document_file' ),
			array( 'POST', 'documents/(\d+)/process', 'process_doc' ),
			array( 'POST', 'documents/(\d+)/confirm', 'confirm_doc' ),
			array( 'DELETE', 'documents/(\d+)', 'delete_doc' ),
			array( 'GET', 'invoices', 'invoices' ),
			array( 'GET', 'invoices/next-number', 'next_number' ),
			array( 'GET', 'invoices/deposits', 'deposits' ),
			array( 'GET', 'invoices/(\d+)', 'invoice' ),
			array( 'POST', 'invoices', 'create_invoice' ),
			array( 'PUT', 'invoices/(\d+)', 'update_invoice' ),
			array( 'DELETE', 'invoices/(\d+)', 'delete_invoice' ),
			array( 'GET', 'expenses', 'expenses' ),
			array( 'GET', 'expenses/(\d+)', 'expense' ),
			array( 'POST', 'expenses', 'create_expense' ),
			array( 'PUT', 'expenses/(\d+)', 'update_expense' ),
			array( 'POST', 'expenses/(\d+)/validate', 'validate_expense' ),
			array( 'POST', 'expenses/validate', 'validate_expenses' ),
			array( 'POST', 'expenses/(\d+)/lost', 'expense_lost' ),
			array( 'POST', 'expenses/(\d+)/unlost', 'expense_unlost' ),
			array( 'DELETE', 'expenses/(\d+)', 'delete_expense' ),
			array( 'GET', 'associate', 'associate' ),
			array( 'POST', 'associate/movements', 'add_movement' ),
			array( 'POST', 'associate/movements/(\d+)/link', 'link_movement' ),
			array( 'DELETE', 'associate/movements/(\d+)', 'delete_movement' ),
			array( 'GET', 'assets', 'assets' ),
			array( 'POST', 'assets', 'add_asset' ),
			array( 'POST', 'assets/(\d+)/dispose', 'dispose' ),
			array( 'GET', 'vat/periods', 'vat_periods' ),
			array( 'GET', 'vat/compute', 'vat_compute' ),
			array( 'POST', 'vat/prepare', 'vat_prepare' ),
			array( 'POST', 'vat/returns/(\d+)/validate', 'vat_validate' ),
			array( 'POST', 'vat/returns/(\d+)/filed', 'vat_filed' ),
			array( 'POST', 'vat/returns/(\d+)/adjust', 'vat_adjust' ),
			array( 'POST', 'vat/returns/(\d+)/refund', 'vat_refund' ),
			array( 'GET', 'vat/export', 'vat_export' ),
			array( 'POST', 'vat/external', 'vat_external' ),
			array( 'POST', 'vat/already-declared', 'vat_already_declared' ),
			array( 'DELETE', 'vat/external/(\d+)', 'vat_external_delete' ),
			array( 'GET', 'entries', 'entries' ),
			array( 'POST', 'entries', 'add_entry' ),
			array( 'POST', 'entries/validate', 'validate_entries' ),
			array( 'POST', 'entries/(\d+)/reverse', 'reverse' ),
			array( 'GET', 'reports/([\w-]+)', 'report' ),
			array( 'GET', 'audit', 'audit' ),
			array( 'GET', 'tax/estimate', 'tax_estimate' ),
			array( 'GET', 'month/([\d-]+)/check', 'month_check' ),
			array( 'POST', 'month/([\d-]+)/close', 'month_close' ),
			array( 'GET', 'month/([\d-]+)/export', 'month_export' ),
			array( 'GET', 'closing/prepare', 'closing_prepare' ),
			array( 'GET', 'closing/path', 'path' ),
			array( 'POST', 'closing/(\d+)/step', 'path_step' ),
			array( 'POST', 'closing/(\d+)/answer', 'path_answer' ),
			array( 'POST', 'closing/(\d+)/inventory', 'path_add' ),
			array( 'DELETE', 'closing/(\d+)/inventory/(\d+)', 'path_remove' ),
			array( 'POST', 'closing/(\d+)/carry', 'path_carry' ),
			array( 'POST', 'closing/(\d+)/close', 'closing_close' ),
			array( 'POST', 'closing/(\d+)/allocate', 'closing_allocate' ),
			array( 'GET', 'closing/(\d+)/export', 'closing_export' ),
			array( 'GET', 'closing/(\d+)/fec', 'closing_fec' ),
			array( 'GET', 'closing/(\d+)/statements/([\w-]+)', 'closing_statement' ),
			array( 'GET', 'closing/(\d+)/liasse', 'closing_liasse' ),
			array( 'GET', 'backups', 'backups' ),
			array( 'POST', 'backups', 'backup_now' ),
			array( 'GET', 'backups/file', 'backup_file' ),
			array( 'GET', 'backup/export', 'full_export' ),
			array( 'POST', 'backup/restore', 'restore' ),
			array( 'POST', 'assistant', 'assistant' ),
			array( 'GET', 'search', 'search' ),
		);
	}

	public static function dispatch( WP_REST_Request $req ) {
		$path   = trim( $req['path'], '/' );
		$method = $req->get_method();
		foreach ( self::table() as list( $m, $pattern, $fn ) ) {
			if ( $m === $method && preg_match( "#^$pattern$#", $path, $args ) ) {
				array_shift( $args );
				try {
					$do = function () use ( $fn, $req, $args ) { return call_user_func_array( array( __CLASS__, 'r_' . $fn ), array_merge( array( $req ), $args ) ); };
					return in_array( $fn, self::UNDO, true ) ? AC_Undo::around( self::undo_tables(), $do, function () { return AC_DB::ival( 'SELECT COALESCE(MAX(vseq),0) FROM {entries}' ); } ) : rest_ensure_response( $do() );
				} catch ( AC_Error $e ) {
					return new WP_REST_Response( array( 'detail' => $e->getMessage() ), 400 );
				} catch ( Throwable $e ) {
					error_log( 'Aurea Compta : ' . $e->getMessage() . ' ' . $e->getFile() . ':' . $e->getLine() );
					return new WP_REST_Response( array( 'detail' => 'Erreur inattendue : ' . $e->getMessage() ), 500 );
				}
			}
		}
		return new WP_REST_Response( array( 'detail' => 'Introuvable' ), 404 );
	}

	/** Seuls des brouillons sont remis en place : le grand livre validé n'est jamais touché. */
	private static function undo_tables(): array {
		$t = array( 'AC_DB', 't' );
		return array(
			$t( 'bank_transactions' )   => array( 'cols' => 'id, status, suggestion, comment, kind' ),
			$t( 'documents' )           => array( 'cols' => 'id, bank_transaction_id, doc_date, party_name, amount_cents, locked' ),
			$t( 'parties' )             => array(), $t( 'expenses' ) => array(), $t( 'allocations' ) => array(), $t( 'associate_movements' ) => array(), $t( 'fixed_assets' ) => array(), $t( 'mileage' ) => array(),
			$t( 'supplier_rules' )      => array( 'key' => array( 'pattern' ) ),
			$t( 'entries' )             => array( 'where' => "status='brouillon'" ),
			$t( 'entry_lines' )         => array( 'where' => 'entry_id IN (SELECT id FROM `' . $t( 'entries' ) . "` WHERE status='brouillon')" ),
		);
	}

	public static function undone( array $l ): void {
		AC_DB::audit( 'annulation', 'action', 0, null, array_map( function ( $x ) { return array_map( function ( $d ) { return count( $d['add'] ) + count( $d['del'] ) + count( $d['mod'] ); }, $x ); }, array_values( $l ) ), "Dernière action annulée par l'utilisateur" );
	}

	/** Chiffres de l'accueil joints à la page : l'application s'affiche sans attendre d'autres appels. */
	public static function first(): array {
		$out = array();
		foreach ( array( 'overview' => 'r_overview', 'overview/trends' => 'r_overview_trends' ) as $k => $fn ) {
			try {
				$out[ "/api/$k" ] = self::$fn( null );
			} catch ( Throwable $e ) {
				error_log( 'Aurea Compta, ouverture : ' . $e->getMessage() ); // l'application les demandera elle même
			}
		}
		return $out;
	}

	// ------------------------------------------------------------ utilitaires
	private static function body( WP_REST_Request $r ): array {
		return (array) ( $r->get_json_params() ?: $r->get_body_params() ?: array() );
	}

	private static function q( WP_REST_Request $r, string $k, $d = null ) {
		$v = $r->get_param( $k );
		return null === $v || '' === $v ? $d : $v;
	}

	/** Envoi d'un fichier (PDF, ZIP, justificatif) puis arrêt. */
	private static function send( string $content, string $mime, string $name, bool $inline = false ) {
		nocache_headers();
		header( 'Content-Type: ' . $mime );
		header( 'Content-Length: ' . strlen( $content ) );
		header( 'Content-Disposition: ' . ( $inline ? 'inline' : 'attachment' ) . '; filename="' . preg_replace( '/["\\\\\x00-\x1f]/', '', $name ) . '"' );
		header( 'X-Content-Type-Options: nosniff' );
		echo $content; // phpcs:ignore
		exit;
	}

	private static function uploaded( WP_REST_Request $r ): array {
		$f = $r->get_file_params()['file'] ?? null;
		if ( ! $f || UPLOAD_ERR_OK !== $f['error'] ) {
			throw new AC_Error( 'Fichier non reçu (taille maximale de votre hébergement : ' . size_format( wp_max_upload_size() ) . ').' );
		}
		return array( $f['name'], file_get_contents( $f['tmp_name'] ) );
	}

	// ------------------------------------------------------------ vue d'ensemble et paramètres
	public static function r_overview( $r ) {
		$fy   = AC_Closing::fiscal_year();
		$inc  = AC_Reports::income_statement( $fy['start_date'], $fy['end_date'] );
		$q    = AC_DB::get_setting( 'qonto' );
		$a    = AC_Services::associate_summary();
		$book = AC_Ledger::balance( '512' );
		$conf = AC_DB::get_setting( 'confirmed' );
		return array(
			'exercice' => $fy,
			'solde_bancaire_cents' => isset( $q['balance_cents'] ) && null !== $q['balance_cents'] ? (int) $q['balance_cents'] : $book,
			'solde_source' => isset( $q['balance_cents'] ) && null !== $q['balance_cents'] ? 'Qonto au ' . wp_date( 'd/m/Y H:i', strtotime( $q['balance_at'] ) ) : 'comptabilité',
			'solde_comptable_cents' => $book, 'recettes_cents' => $inc['chiffre_affaires'], 'depenses_cents' => $inc['total_charges'] - $inc['impot'],
			'resultat_cents' => $inc['resultat_avant_impot'], 'tva' => AC_Vat::current_estimate(),
			'apports_non_rembourses_cents' => $a['du_par_la_societe_cents'], 'compte_courant_cents' => $a['solde_cents'],
			'a_verifier' => array(
				'operations' => AC_DB::ival( "SELECT COUNT(*) FROM {bank_transactions} WHERE status IN ('a_traiter','propose')" ),
				'depenses' => AC_DB::ival( "SELECT COUNT(*) FROM {expenses} WHERE status IN ('a_valider','propose_ia','importe')" ),
				'justificatifs_manquants' => AC_DB::ival( 'SELECT COUNT(*) FROM {expenses} x LEFT JOIN {categories} c ON c.id=x.category_id WHERE ' . AC_Services::MISSING_DOC_SQL ),
				'pieces_non_traitees' => AC_DB::ival( "SELECT COUNT(*) FROM {documents} d WHERE d.kind='justificatif' AND d.bank_transaction_id IS NULL AND d.id NOT IN (SELECT document_id FROM {expenses} WHERE document_id IS NOT NULL)
					AND d.id NOT IN (SELECT document_id FROM {sales_invoices} WHERE document_id IS NOT NULL)" ),
			),
			'parametres_provisoires' => array_keys( array_filter( $conf, function ( $v ) { return ! $v; } ) ),
			'sync' => array( 'enabled' => ! empty( $q['enabled'] ), 'last_sync' => $q['last_sync'], 'last_error' => get_option( AC_DB::opt( 'sync_error' ) ) ?: null ),
			'dernier_export_complet' => get_option( AC_DB::opt( 'last_full_export' ) ) ?: null,
			'mode_demo' => false,
			'pastille' => AC_Alerts::count(),
		);
	}

	/** Courbes de l'accueil : solde bancaire jour par jour sur un an, recettes et dépenses des 12 derniers mois. */
	public static function r_overview_trends( $r ) {
		$q     = AC_DB::get_setting( 'qonto' );
		$today = wp_date( 'Y-m-d' );
		$bal   = isset( $q['balance_cents'] ) && null !== $q['balance_cents'] ? (int) $q['balance_cents'] : AC_Ledger::balance( '512' );
		$from  = gmdate( 'Y-m-d', strtotime( $today . ' -364 days' ) );
		$first = AC_DB::val( "SELECT MIN(date) FROM {bank_transactions} WHERE status<>'ignore'" );
		$day   = array();
		foreach ( AC_DB::q( "SELECT date, SUM(amount_cents) a FROM {bank_transactions} WHERE status<>'ignore' AND date>=? GROUP BY date", array( $from ) ) as $t ) {
			$day[ min( $t['date'], $today ) ] = ( $day[ min( $t['date'], $today ) ] ?? 0 ) + (int) $t['a'];
		}
		// On part du solde connu aujourd'hui et on remonte le temps : la courbe finit toujours sur le vrai solde.
		$solde = array();
		if ( $first ) {
			for ( $d = $today; $d >= max( $from, $first ); $d = gmdate( 'Y-m-d', strtotime( $d . ' -1 day' ) ) ) {
				$solde[] = array( 'date' => $d, 'cents' => $bal );
				$bal    -= $day[ $d ] ?? 0;
			}
		}
		$start = gmdate( 'Y-m-d', strtotime( substr( $today, 0, 7 ) . '-01 -11 months' ) );
		return array( 'solde' => array_reverse( $solde ), 'mois' => AC_Reports::by_month( $start, gmdate( 'Y-m-t', strtotime( $today ) ) ) );
	}

	public static function r_get_settings( $r ) {
		$out = array();
		foreach ( array_keys( AC_DB::defaults() ) as $k ) {
			$out[ $k ] = AC_DB::get_setting( $k );
		}
		$out['secrets']       = AC_DB::masked_secrets();
		$out['ia_extension']  = AC_Ai::sdk_installed();
		$out['app_url']       = home_url( '/compta/' );
		$out['upload_max']    = size_format( wp_max_upload_size() );
		return $out;
	}

	public static function r_put_setting( $r, $key ) {
		if ( ! isset( AC_DB::defaults()[ $key ] ) ) {
			throw new AC_Error( 'Paramètre inconnu' );
		}
		$v = self::body( $r );
		AC_DB::tx( function () use ( $key, $v ) {
			AC_DB::set_setting( $key, $v );
			if ( in_array( $key, array( 'company', 'tax' ), true ) ) {
				$c         = AC_DB::get_setting( 'confirmed' );
				$c[ $key ] = true;
				update_option( AC_DB::opt( 's_confirmed' ), $c, false );
			}
			if ( 'tax' === $key ) {
				foreach ( AC_DB::q( 'SELECT id FROM {sales_invoices}' ) as $i ) {
					AC_Posting::post_sales_invoice( $i['id'], 'Changement de régime de TVA' );
				}
				foreach ( AC_DB::q( "SELECT DISTINCT bank_transaction_id t FROM {allocations} WHERE target_type='vente'" ) as $t ) {
					AC_Posting::post_bank_transaction( (int) $t['t'], 'Changement de régime de TVA' );
				}
			}
		} );
		return array( 'ok' => true );
	}

	public static function r_put_secrets( $r ) {
		foreach ( self::body( $r ) as $k => $v ) {
			if ( in_array( $k, AC_DB::SECRET_KEYS, true ) && null !== $v ) {
				AC_DB::save_secret( $k, $v );
			}
		}
		return AC_DB::masked_secrets();
	}

	/** Paiements aux impôts de l'exercice (DGFIP, SIE...) et leur classement actuel, pour vérifier la TVA déjà payée. */
	public static function r_vat_tax_payments( $r ) {
		$fy  = AC_DB::q1( 'SELECT * FROM {fiscal_years} WHERE ? BETWEEN start_date AND end_date', array( AC_DB::today() ) ) ?: AC_DB::q1( 'SELECT * FROM {fiscal_years} ORDER BY end_date DESC LIMIT 1' );
		$out = array();
		foreach ( AC_DB::q( "SELECT * FROM {bank_transactions} WHERE status<>'ignore' AND date BETWEEN ? AND ?
			ORDER BY date", array( $fy['start_date'], $fy['end_date'] ) ) as $t ) {
			$office = AC_Services::is_tax_office( $t['counterparty'] . ' ' . $t['label'] );
			if ( ! $office && ! AC_DB::q1( "SELECT id FROM {allocations} WHERE bank_transaction_id=? AND target_type IN ('tva','is')", array( $t['id'] ) ) ) {
				continue;
			}
			$al    = AC_DB::q( "SELECT a.target_type, a.account, c.name, c.code FROM {allocations} a LEFT JOIN {expenses} x ON a.target_type='depense' AND x.id=a.target_id
				LEFT JOIN {categories} c ON c.id=x.category_id WHERE a.bank_transaction_id=?", array( $t['id'] ) );
			$types = array_column( $al, 'target_type' );
			$label = array();
			foreach ( $al as $x ) {
				$label[] = 'depense' === $x['target_type'] ? 'Dépense · ' . ( $x['name'] ?: 'sans catégorie' ) : ( 'compte' === $x['target_type'] ? 'Compte ' . $x['account'] . ( '445660' === $x['account'] ? ' (TVA déductible)' : '' ) : ( AC_Reprise::LABELS[ $x['target_type'] ] ?? $x['target_type'] ) );
			}
			$out[] = array( 'id' => (int) $t['id'], 'date' => $t['date'], 'amount_cents' => (int) $t['amount_cents'], 'label' => $t['counterparty'] ?: $t['label'],
				'detail' => $t['label'], 'status' => $t['status'], 'classement' => $label ? implode( ', ', $label ) : 'Non catégorisée',
				'reference' => $t['reference'], 'is_vat' => in_array( 'tva', $types, true ) || in_array( '445660', array_column( $al, 'account' ), true ),
				'is_tax' => in_array( 'is', $types, true ) || in_array( 'impots', array_column( $al, 'code' ), true ), 'is_office' => $office,
				// Pas un paiement aux impôts : même classement que les autres prélèvements portant ce libellé.
				'similar' => $office ? null : AC_DB::q1( "SELECT x.category_id, x.vat_regime, x.vat_rate, x.supplier_name, x.label, c.name FROM {bank_transactions} b JOIN {allocations} a ON a.bank_transaction_id=b.id AND a.target_type='depense'
					JOIN {expenses} x ON x.id=a.target_id JOIN {categories} c ON c.id=x.category_id WHERE b.id<>? AND b.label=? ORDER BY ABS(DATEDIFF(b.date,?)) LIMIT 1", array( $t['id'], $t['label'], $t['date'] ) ) );
		}
		return $out;
	}

	/** Doublon possible écarté : pour une paire de dépenses, ou pour tout un fournisseur (abonnements multiples). */
	public static function r_not_duplicate( $r ) {
		$b = self::body( $r );
		if ( ! empty( $b['supplier'] ) ) {
			$list   = (array) get_option( AC_DB::opt( 'duplicate_ok_suppliers' ), array() );
			$list[] = AC_Services::norm_name( (string) $b['supplier'] );
			update_option( AC_DB::opt( 'duplicate_ok_suppliers' ), array_values( array_unique( array_filter( $list ) ) ), false );
		} elseif ( ! empty( $b['pair'] ) && preg_match( '/^\d+-\d+$/', (string) $b['pair'] ) ) {
			$list   = (array) get_option( AC_DB::opt( 'not_duplicates' ), array() );
			$list[] = (string) $b['pair'];
			update_option( AC_DB::opt( 'not_duplicates' ), array_values( array_unique( $list ) ), false );
		}
		AC_DB::audit( 'controle', 'doublon', 0, null, $b, 'Doublon possible écarté par l\'utilisateur' );
		return array( 'ok' => true );
	}

	// ------------------------------------------------------------ échéances et DES
	public static function r_calendar( $r ) {
		$t = AC_DB::today();
		return array( 'items' => array_map( function ( $i ) { return $i + array( 'cible' => AC_Demarches::link( $i ), 'guide' => false !== strpos( AC_Demarches::link( $i ), 'demarches' ) ); }, AC_Calendar::items( self::q( $r, 'from', gmdate( 'Y-m-d', strtotime( "$t -12 months" ) ) ), self::q( $r, 'to', gmdate( 'Y-m-d', strtotime( "$t +14 months" ) ) ) ) ),
			'reminders' => AC_DB::get_setting( 'reminders' ), 'admin_email' => get_option( 'admin_email' ) );
	}

	public static function r_demarches( $r ) {
		return AC_Demarches::overview();
	}

	public static function r_demarche( $r ) {
		return AC_Demarches::detail( (string) self::q( $r, 'key', '' ) );
	}

	public static function r_demarche_step( $r ) {
		$b = self::body( $r );
		return AC_Demarches::step( (string) ( $b['key'] ?? '' ), (string) ( $b['etape'] ?? '' ) );
	}

	public static function r_demarche_finish( $r ) {
		$b = self::body( $r );
		return AC_Demarches::finish( (string) ( $b['key'] ?? '' ), (string) ( $b['date'] ?? '' ), (int) ( $b['document_id'] ?? 0 ) );
	}

	public static function r_calendar_done( $r ) {
		$b = self::body( $r );
		foreach ( ! empty( $b['keys'] ) ? (array) $b['keys'] : array( (string) ( $b['key'] ?? '' ) ) as $k ) {
			if ( '' !== (string) $k ) {
				AC_Calendar::set_done( (string) $k, ! empty( $b['done'] ) );
			}
		}
		return array( 'ok' => true );
	}

	public static function r_calendar_test( $r ) {
		return AC_Calendar::send_reminders( true );
	}

	public static function r_des_months( $r ) {
		return array_map( function ( $m ) { return AC_Calendar::des_month( $m ) + array( 'done' => isset( ( (array) get_option( AC_DB::opt( 'calendar_done' ), array() ) )[ "des:$m" ] ) ); }, AC_Calendar::des_months() );
	}

	public static function r_des_month( $r, $m ) {
		return AC_Calendar::des_month( $m );
	}

	public static function r_des_csv( $r, $m ) {
		self::send( AC_Calendar::des_csv( $m ), 'text/csv; charset=utf-8', "des-$m.csv" );
	}

	/** Clients facturés sans TVA : pays et numéro de TVA à renseigner (DES, mentions de facture). */
	public static function r_des_clients( $r ) {
		return AC_DB::q( "SELECT p.id, p.name, p.country, p.vat_number, COUNT(s.id) invoices, SUM(s.ht_cents) ht_cents, MAX(s.issue_date) last_date
			FROM {parties} p JOIN {sales_invoices} s ON s.client_id=p.id WHERE s.vat_cents=0 GROUP BY p.id ORDER BY p.name" );
	}

	public static function r_update_party( $r, $id ) {
		$b   = self::body( $r );
		$row = array();
		if ( array_key_exists( 'country', $b ) ) {
			$c = strtoupper( substr( preg_replace( '/[^A-Za-z]/', '', (string) $b['country'] ), 0, 2 ) );
			if ( $c && ! isset( AC_Calendar::COUNTRIES[ $c ] ) ) {
				throw new AC_Error( 'Pays inconnu' );
			}
			$row['country'] = $c ?: null;
		}
		if ( array_key_exists( 'vat_number', $b ) ) {
			$row['vat_number'] = strtoupper( preg_replace( '/[^A-Za-z0-9]/', '', (string) $b['vat_number'] ) ) ?: null;
		}
		if ( $row ) {
			$before = AC_DB::q1( 'SELECT * FROM {parties} WHERE id=?', array( (int) $id ) );
			AC_DB::update( 'parties', $row, (int) $id );
			AC_DB::audit( 'modification', 'tiers', (int) $id, $before, AC_DB::q1( 'SELECT * FROM {parties} WHERE id=?', array( (int) $id ) ), 'Pays et numéro de TVA du client' );
		}
		return array( 'ok' => true );
	}

	public static function r_vies( $r ) {
		return AC_Calendar::vies( (string) ( self::body( $r )['vat_number'] ?? '' ) );
	}

	/** TVA de tout l'exercice : cumul et détail mois par mois. */
	public static function r_vat_already_declared( $r ) {
		$b = self::body( $r );
		AC_Vat::acknowledge_late( (string) ( $b['start'] ?? '' ), (array) ( $b['ids'] ?? array() ) );
		return array( 'ok' => true );
	}

	public static function r_vat_exercise( $r ) {
		$on = self::q( $r, 'date', AC_DB::today() );
		$fy = AC_DB::q1( 'SELECT * FROM {fiscal_years} WHERE ? BETWEEN start_date AND end_date', array( $on ) ) ?: AC_DB::q1( 'SELECT * FROM {fiscal_years} ORDER BY end_date DESC LIMIT 1' );
		if ( ! $fy ) {
			throw new AC_Error( 'Aucun exercice défini.' );
		}
		$tot    = AC_Vat::compute( $fy['start_date'], $fy['end_date'] ); // pour la TVA non récupérable et en attente
		$sum    = AC_Vat::totals( $fy['start_date'], $fy['end_date'] );
		$months = array();
		for ( $m = substr( $fy['start_date'], 0, 7 ); $m <= substr( $fy['end_date'], 0, 7 ); $m = gmdate( 'Y-m', strtotime( "$m-01 +1 month" ) ) ) {
			$s = max( "$m-01", $fy['start_date'] );
			$e = min( gmdate( 'Y-m-t', strtotime( "$m-01" ) ), $fy['end_date'] );
			if ( $s > AC_DB::today() ) {
				break;
			}
			$c        = AC_Vat::totals( $s, $e );
			$months[] = array( 'month' => $m ) + $c + array( 'solde_cents' => $c['collectee_cents'] - $c['deductible_cents'] );
		}
		$paid = -AC_DB::ival( "SELECT COALESCE(SUM(a.amount_cents),0) FROM {allocations} a JOIN {bank_transactions} t ON t.id=a.bank_transaction_id
			WHERE a.target_type='tva' AND t.date BETWEEN ? AND ?", array( $fy['start_date'], $fy['end_date'] ) );
		$open = self::vat_position_until( gmdate( 'Y-m-d', strtotime( $fy['start_date'] . ' -1 day' ) ) ); // situation à l'ouverture
		$open = $open ? $open['position_cents'] : 0;
		return array( 'exercice' => $fy, 'collectee_cents' => $sum['collectee_cents'], 'deductible_cents' => $sum['deductible_cents'], 'ouverture_cents' => $open,
			'non_recuperable_cents' => $tot['non_recuperable_cents'], 'en_attente_cents' => $tot['tva_collectee_en_attente_cents'],
			'solde_cents' => $sum['collectee_cents'] - $sum['deductible_cents'], 'payee_cents' => $paid,
			// Position vis-à-vis de l'État : TVA due moins ce qui a déjà été payé (négatif = crédit de TVA)
			'position_cents' => $open + $sum['collectee_cents'] - $sum['deductible_cents'] - $paid, 'mois' => $months,
			'fin_mois_precedent' => self::vat_position_until( gmdate( 'Y-m-t', strtotime( substr( AC_DB::today(), 0, 7 ) . '-01 -1 month' ) ) ) );
	}

	/** Position de TVA cumulée depuis le premier exercice, arrêtée à une date (négatif : crédit). */
	private static function vat_position_until( string $until ): ?array {
		$first = AC_DB::val( 'SELECT MIN(start_date) FROM {fiscal_years}' );
		if ( ! $first || $until < $first ) {
			return null;
		}
		$c     = AC_Vat::totals( $first, $until );
		$paid  = -AC_DB::ival( "SELECT COALESCE(SUM(a.amount_cents),0) FROM {allocations} a JOIN {bank_transactions} t ON t.id=a.bank_transaction_id
			WHERE a.target_type='tva' AND t.date BETWEEN ? AND ?", array( $first, $until ) );
		return array( 'date' => $until, 'position_cents' => $c['collectee_cents'] - $c['deductible_cents'] - $paid );
	}

	public static function r_fiscal_years( $r ) {
		return AC_DB::q( 'SELECT * FROM {fiscal_years} ORDER BY start_date' );
	}

	public static function r_add_fiscal_year( $r ) {
		$d = self::body( $r );
		if ( empty( $d['start_date'] ) || empty( $d['end_date'] ) || $d['end_date'] <= $d['start_date'] ) {
			throw new AC_Error( "Dates d'exercice invalides." );
		}
		if ( ! empty( $d['replace_id'] ) ) {
			$fy = AC_DB::q1( 'SELECT * FROM {fiscal_years} WHERE id=?', array( (int) $d['replace_id'] ) );
			if ( 'closed' === $fy['status'] ) {
				throw new AC_Error( 'Exercice clôturé.' );
			}
			AC_DB::exec( 'UPDATE {fiscal_years} SET start_date=?, end_date=? WHERE id=?', array( $d['start_date'], $d['end_date'], $fy['id'] ) );
			AC_DB::audit( 'modification', 'exercice', $fy['id'], $fy, $d );
		} else {
			if ( AC_DB::q1( 'SELECT id FROM {fiscal_years} WHERE NOT (end_date<? OR start_date>?)', array( $d['start_date'], $d['end_date'] ) ) ) {
				throw new AC_Error( 'Cet exercice chevauche un exercice existant.' );
			}
			AC_DB::insert( 'fiscal_years', array( 'start_date' => $d['start_date'], 'end_date' => $d['end_date'] ) );
		}
		return array( 'ok' => true );
	}

	public static function r_categories( $r ) {
		return AC_DB::q( 'SELECT * FROM {categories} ORDER BY is_asset, name' );
	}

	public static function r_save_category( $r ) {
		$d = self::body( $r );
		if ( ! empty( $d['id'] ) ) {
			$before = AC_DB::q1( 'SELECT * FROM {categories} WHERE id=?', array( (int) $d['id'] ) );
			AC_DB::update( 'categories', array( 'name' => $d['name'], 'account' => $d['account'], 'vat_recovery' => (int) $d['vat_recovery'],
				'deductible' => (int) $d['deductible'], 'active' => (int) ( $d['active'] ?? 1 ) ), (int) $d['id'] );
			AC_DB::audit( 'modification', 'categorie', (int) $d['id'], $before, $d );
		} else {
			AC_DB::insert( 'categories', array( 'code' => AC_Services::slug( $d['name'] ) . '-' . wp_rand( 100, 999 ), 'name' => $d['name'], 'account' => $d['account'],
				'vat_recovery' => (int) ( $d['vat_recovery'] ?? 100 ), 'deductible' => (int) ( $d['deductible'] ?? 100 ), 'rule' => 'standard' ) );
		}
		return array( 'ok' => true );
	}

	public static function r_accounts( $r ) {
		return AC_DB::q( 'SELECT * FROM {accounts} ORDER BY number' );
	}

	public static function r_add_account( $r ) {
		$d = self::body( $r );
		if ( ! ctype_digit( (string) ( $d['number'] ?? '' ) ) ) {
			throw new AC_Error( 'Numéro de compte invalide.' );
		}
		AC_DB::exec( 'REPLACE INTO {accounts}(number,label,custom) VALUES(?,?,1)', array( str_pad( $d['number'], 6, '0' ), $d['label'] ) );
		return array( 'ok' => true );
	}

	public static function r_parties( $r ) {
		$k = self::q( $r, 'kind' );
		return $k ? AC_DB::q( 'SELECT * FROM {parties} WHERE kind=? ORDER BY name', array( $k ) ) : AC_DB::q( 'SELECT * FROM {parties} ORDER BY name' );
	}

	// ------------------------------------------------------------ banque
	public static function r_transactions( $r ) {
		$sql = 'SELECT id, source, external_id, date, amount_cents, label, counterparty, operation_type, reference, note, qonto_vat_cents, qonto_vat_rate, status, suggestion, comment, attachment_ids FROM {bank_transactions} WHERE 1=1';
		$p   = array();
		$st  = self::q( $r, 'status' );
		if ( 'a_verifier' === $st ) {
			$sql .= " AND status IN ('a_traiter','propose')";
		} elseif ( $st ) {
			$sql .= ' AND status=?';
			$p[]  = $st;
		}
		if ( $m = self::q( $r, 'month' ) ) {
			$sql .= " AND DATE_FORMAT(date,'%Y-%m')=?";
			$p[]  = $m;
		}
		if ( $s = self::q( $r, 'q' ) ) {
			$sql .= ' AND (label LIKE ? OR counterparty LIKE ? OR reference LIKE ? OR ABS(amount_cents)=?)';
			$like = '%' . $s . '%';
			$amt  = preg_match( '/^[\d\s.,-]+$/', $s ) ? abs( AC_Money::to_cents( $s ) ) : -1;
			array_push( $p, $like, $like, $like, $amt );
		}
		$rows   = AC_DB::q( $sql . ' ORDER BY date DESC, id DESC LIMIT 1000', $p );
		$allocs = array();
		foreach ( AC_DB::q( "SELECT a.*, x.document_id exp_doc, x.label exp_label, x.status exp_status, x.doc_status exp_doc_status, x.vat_cents exp_vat, c.name category, c.code cat_code, c.rule cat_rule FROM {allocations} a
			LEFT JOIN {expenses} x ON a.target_type='depense' AND x.id=a.target_id LEFT JOIN {categories} c ON c.id=x.category_id" ) as $a ) {
			$allocs[ $a['bank_transaction_id'] ][] = $a;
		}
		$docs = array();
		foreach ( AC_DB::q( "SELECT id, bank_transaction_id FROM {documents} WHERE bank_transaction_id IS NOT NULL AND kind<>'alias' ORDER BY id" ) as $d ) {
			$docs[ $d['bank_transaction_id'] ] = $docs[ $d['bank_transaction_id'] ] ?? $d['id'];
		}
		foreach ( $rows as &$t ) {
			$t['suggestion']  = $t['suggestion'] ? json_decode( $t['suggestion'], true ) : null;
			$t['allocations'] = $allocs[ $t['id'] ] ?? array();
			$t['document_id'] = $docs[ $t['id'] ] ?? null;
			foreach ( $t['allocations'] as $a ) {
				$t['document_id'] = $t['document_id'] ?: ( $a['exp_doc'] ?: null );
			}
			// Justificatif attendu ? (pas pour un apport, un virement interne, le capital, la TVA ou l'IS)
			$types               = array_column( $t['allocations'], 'target_type' );
			$t['needs_document'] = $t['amount_cents'] < 0 && ! array_intersect( $types, array( 'associe', 'capital', 'tva', 'is', 'virement_interne' ) );
			foreach ( $t['allocations'] as $a ) {
				if ( 'depense' === $a['target_type'] && ! AC_Services::needs_document( array( 'document_id' => $a['exp_doc'], 'doc_status' => $a['exp_doc_status'],
					'rule' => $a['cat_rule'], 'code' => $a['cat_code'], 'vat_cents' => $a['exp_vat'] ) ) && ! $a['exp_doc'] ) {
					$t['needs_document'] = false;
					$t['doc_status']     = $a['exp_doc_status'] ?: 'releve';
				}
			}
			$t['attachment_count'] = count( json_decode( (string) ( $t['attachment_ids'] ?: '[]' ), true ) ?: array() );
			unset( $t['attachment_ids'] );
		}
		return $rows;
	}

	public static function r_transaction( $r, $id ) {
		$t = AC_DB::q1( 'SELECT * FROM {bank_transactions} WHERE id=?', array( (int) $id ) );
		if ( ! $t ) {
			throw new AC_Error( 'Opération introuvable' );
		}
		$t['suggestion'] = $t['suggestion'] ? json_decode( $t['suggestion'], true ) : null;
		$t['raw']        = json_decode( (string) $t['raw'], true );
		$allocs          = AC_DB::q( 'SELECT * FROM {allocations} WHERE bank_transaction_id=?', array( (int) $id ) );
		$entries         = array();
		foreach ( AC_Ledger::source_entries( 'banque', (int) $id ) as $e ) {
			$entries[] = AC_Ledger::entry_with_lines( $e['id'] );
		}
		foreach ( $allocs as &$a ) {
			if ( in_array( $a['target_type'], array( 'depense', 'vente' ), true ) ) {
				$a['target'] = AC_DB::q1( 'SELECT * FROM {' . ( 'depense' === $a['target_type'] ? 'expenses' : 'sales_invoices' ) . '} WHERE id=?', array( $a['target_id'] ) );
				foreach ( AC_Ledger::source_entries( $a['target_type'], $a['target_id'] ) as $e ) {
					$entries[] = AC_Ledger::entry_with_lines( $e['id'] );
				}
			}
		}
		$t['allocations'] = $allocs;
		$t['entries']     = $entries;
		$docs             = array_unique( array_filter( array_column( $entries, 'document_id' ) ) );
		$t['documents']   = $docs ? AC_DB::q( 'SELECT * FROM {documents} WHERE id IN (' . implode( ',', array_map( 'intval', $docs ) ) . ')' ) : array();
		return $t;
	}

	public static function r_classify( $r, $id ) {
		return AC_Services::classify_transaction( (int) $id, self::body( $r ) );
	}

	public static function r_accept( $r, $id ) {
		return AC_Services::apply_suggestion( (int) $id );
	}

	public static function r_accept_all( $r ) {
		$n = 0;
		foreach ( AC_DB::q( "SELECT id, suggestion FROM {bank_transactions} WHERE status='propose'" ) as $t ) {
			$s = json_decode( (string) $t['suggestion'], true );
			if ( $s && $s['confidence'] >= 0.9 && in_array( $s['type'], array( 'depense', 'vente', 'depense_nouvelle' ), true ) && ( 'depense_nouvelle' !== $s['type'] || ! empty( $s['category_id'] ) ) ) {
				AC_Services::apply_suggestion( $t['id'] );
				$n++;
			}
		}
		return array( 'accepted' => $n );
	}

	public static function r_add_transaction( $r ) {
		$d = self::body( $r );
		return AC_Services::import_transactions( array( array( 'external_id' => 'manuel:' . wp_generate_uuid4(), 'date' => $d['date'],
			'amount_cents' => AC_Services::cents( $d['amount_cents'] ), 'label' => $d['label'] ?? '', 'counterparty' => $d['label'] ?? '' ) ), 'manuel' );
	}

	public static function r_triage( $r ) {
		return AC_Services::triage();
	}

	public static function r_subscriptions( $r ) {
		return AC_Subscriptions::board();
	}

	public static function r_subscriptions_candidates( $r ) {
		return array( 'items' => AC_Subscriptions::candidates() );
	}

	/** Pointage d'un ou plusieurs coûts récurrents : la page revient à jour. */
	public static function r_subscriptions_save( $r ) {
		$ids = AC_Subscriptions::save( array_slice( array_filter( (array) ( self::body( $r )['items'] ?? array() ), 'is_array' ), 0, 100 ) );
		return array( 'ids' => $ids ) + AC_Subscriptions::board();
	}

	/** Chiffres d'une année civile pour le film de l'année. */
	public static function r_year( $r, $y ) {
		$a = array( "$y-01-01", "$y-12-31" );
		return array(
			'year' => (int) $y, 'mois' => AC_Reports::by_month( $a[0], $a[1] ),
			'clients' => AC_DB::q( "SELECT p.name, SUM(CASE WHEN s.kind='avoir' THEN -ABS(s.ht_cents) ELSE s.ht_cents END) cents, COUNT(*) n FROM {sales_invoices} s JOIN {parties} p ON p.id=s.client_id WHERE s.status<>'annulee' AND s.issue_date BETWEEN ? AND ? GROUP BY p.id, p.name HAVING cents>0 ORDER BY cents DESC LIMIT 5", $a ),
			'categories' => AC_DB::q( "SELECT c.name, SUM(x.ht_cents) cents FROM {expenses} x JOIN {categories} c ON c.id=x.category_id WHERE c.rule<>'personnel' AND x.date BETWEEN ? AND ? GROUP BY c.id, c.name HAVING cents>0 ORDER BY cents DESC LIMIT 4", $a ),
			'operations' => AC_DB::ival( "SELECT COUNT(*) FROM {bank_transactions} WHERE status='rapproche' AND date BETWEEN ? AND ?", $a ),
			'factures' => AC_DB::ival( "SELECT COUNT(*) FROM {sales_invoices} WHERE kind='facture' AND status<>'annulee' AND issue_date BETWEEN ? AND ?", $a ),
			'abonnements' => array_sum( array_column( array_filter( AC_Subscriptions::all(), function ( $s ) { return $s['active']; } ), 'yearly_cents' ) ),
		);
	}

	public static function r_tx_groups( $r ) {
		return AC_Services::transaction_groups();
	}

	public static function r_tx_bulk( $r ) {
		$d = self::body( $r );
		$p = (array) ( $d['payload'] ?? array() );
		if ( in_array( $p['type'] ?? '', array( 'depense_nouvelle', 'remboursement_fournisseur' ), true ) ) {
			$p['compute_vat'] = true;
		}
		return AC_Services::bulk_classify( (array) ( $d['ids'] ?? array() ), $p, ! empty( $d['remember'] ) );
	}

	public static function r_tx_document( $r, $id ) {
		list( $name, $content ) = self::uploaded( $r );
		$tx  = AC_DB::q1( 'SELECT * FROM {bank_transactions} WHERE id=?', array( (int) $id ) );
		$doc = AC_DB::tx( function () use ( $name, $content, $tx ) { return AC_Services::store_document( $name, $content, 'justificatif', $tx['date'], $tx['counterparty'] ); } );
		AC_Services::attach_to_transaction( (int) $id, $doc );
		return array( 'document_id' => $doc );
	}

	public static function r_expense_document( $r, $id ) {
		list( $name, $content ) = self::uploaded( $r );
		$x   = AC_DB::q1( 'SELECT * FROM {expenses} WHERE id=?', array( (int) $id ) );
		$doc = AC_DB::tx( function () use ( $name, $content, $x ) { return AC_Services::store_document( $name, $content, 'justificatif', $x['date'], $x['supplier_name'] ); } );
		return AC_Services::save_expense( array( 'document_id' => $doc ), (int) $id, 'Justificatif ajouté' );
	}

	public static function r_qonto_attachments( $r ) {
		if ( ! empty( self::body( $r )['full'] ) ) {
			// Relecture complète de Qonto : retrouve les pièces ajoutées après coup sur d'anciennes opérations.
			$res = AC_Qonto::sync( true );
			return array( 'fetched' => $res['attachments'], 'remaining' => $res['attachments_remaining'], 'linked' => 0, 'errors' => 0 );
		}
		return AC_Qonto::fetch_attachments( 20 );
	}

	public static function r_reprise( $r ) {
		$b = self::body( $r );
		@set_time_limit( 60 );
		return AC_Reprise::run( (array) ( $b['data'] ?? array() ), (int) ( $b['offset'] ?? 0 ), ! empty( $b['dry'] ), ! isset( $b['validate'] ) || ! empty( $b['validate'] ),
			20.0, (array) ( $b['align'] ?? array() ) );
	}

	public static function r_mileage( $r ) {
		return AC_Mileage::summary( (int) self::q( $r, 'year', substr( AC_DB::today(), 0, 4 ) ) );
	}

	public static function r_mileage_add( $r ) {
		return AC_Mileage::add( self::body( $r ) );
	}

	public static function r_mileage_delete( $r, $id ) {
		AC_Mileage::delete( (int) $id );
		return array( 'ok' => true );
	}

	public static function r_mileage_pdf( $r ) {
		$y = (int) self::q( $r, 'year', substr( AC_DB::today(), 0, 4 ) );
		self::send( AC_Mileage::pdf( $y ), 'application/pdf', "frais-kilometriques-$y.pdf", true );
	}

	public static function r_qonto_sync( $r ) {
		return AC_Qonto::sync( (bool) self::q( $r, 'full', false ) );
	}

	public static function r_qonto_auto( $r ) {
		return array( 'result' => AC_Qonto::maybe_sync() );
	}

	public static function r_qonto_test( $r ) {
		$org = AC_Qonto::organization();
		return array( 'name' => $org['name'] ?? ( $org['legal_name'] ?? '' ), 'accounts' => array_map( function ( $a ) {
			return array( 'id' => $a['id'], 'name' => $a['name'] ?? '', 'iban' => $a['iban'] ?? '', 'balance_cents' => $a['balance_cents'] ?? null, 'main' => ! empty( $a['main'] ) );
		}, $org['bank_accounts'] ?? array() ) );
	}

	public static function r_import_csv( $r ) {
		list( , $content ) = self::uploaded( $r );
		return AC_Services::import_transactions( AC_Qonto::parse_csv( $content ), 'csv' );
	}

	// ------------------------------------------------------------ pièces
	public static function r_upload( $r ) {
		list( $name, $content ) = self::uploaded( $r );
		$kind = self::q( $r, 'kind', 'justificatif' );
		$doc  = AC_DB::tx( function () use ( $name, $content, $kind ) { return AC_Services::store_document( $name, $content, $kind ); } );
		$res  = array( 'document_id' => $doc );
		if ( 'false' !== (string) self::q( $r, 'process', 'true' ) && 'justificatif' === $kind ) {
			try {
				$res = array_merge( $res, AC_Ai::process_document( $doc ) ); // hors transaction : la lecture par l'IA peut durer, elle ne doit rien bloquer
			} catch ( AC_Error $e ) {
				$res += array( 'status' => 'erreur', 'message' => $e->getMessage() );
			}
		}
		return $res;
	}

	public static function r_documents( $r ) {
		$sql = 'SELECT d.*, (SELECT MIN(id) FROM {expenses} WHERE document_id=d.id) expense_id, (SELECT MIN(id) FROM {sales_invoices} WHERE document_id=d.id) invoice_id FROM {documents} d WHERE 1=1';
		$p   = array();
		if ( $s = self::q( $r, 'q' ) ) {
			$sql .= ' AND (d.original_name LIKE ? OR d.party_name LIKE ? OR d.doc_date LIKE ? OR d.amount_cents=?)';
			array_push( $p, "%$s%", "%$s%", "%$s%", preg_match( '/^[\d\s.,-]+$/', $s ) ? AC_Money::to_cents( $s ) : -1 );
		}
		$rows = AC_DB::q( str_replace( 'WHERE 1=1', "WHERE d.kind<>'alias'", $sql ) . ' ORDER BY d.id DESC LIMIT 500', $p );
		if ( self::q( $r, 'unlinked' ) ) {
			$rows = array_values( array_filter( $rows, function ( $d ) { return ! $d['expense_id'] && ! $d['invoice_id'] && ! $d['bank_transaction_id'] && 'justificatif' === $d['kind']; } ) );
		}
		foreach ( $rows as &$d ) {
			$d['ai_data'] = $d['ai_data'] ? json_decode( $d['ai_data'], true ) : null;
		}
		return $rows;
	}

	public static function r_document_file( $r, $id ) {
		$d = AC_DB::q1( 'SELECT * FROM {documents} WHERE id=?', array( (int) $id ) );
		if ( ! $d || ! file_exists( AC_Services::document_path( $d ) ) ) {
			throw new AC_Error( 'Pièce introuvable' );
		}
		// Seuls les PDF et images s'affichent dans le navigateur ; tout le reste est téléchargé, jamais exécuté.
		$ext    = strtolower( pathinfo( $d['path'], PATHINFO_EXTENSION ) );
		$inline = isset( AC_Services::DOC_TYPES[ $ext ] ) && 'xml' !== $ext;
		self::send( file_get_contents( AC_Services::document_path( $d ) ), $inline ? AC_Services::DOC_TYPES[ $ext ] : 'application/octet-stream', $d['original_name'] ?: basename( $d['path'] ), $inline );
	}

	public static function r_process_doc( $r, $id ) {
		return AC_Ai::process_document( (int) $id );
	}

	public static function r_confirm_doc( $r, $id ) {
		$p = self::body( $r );
		switch ( $p['action'] ?? '' ) {
			case 'transaction':
				return AC_Services::classify_transaction( (int) $p['transaction_id'], array_merge( (array) ( $p['expense'] ?? array() ), array( 'type' => 'depense_nouvelle', 'document_id' => (int) $id ) ) );
			case 'expense':
				return AC_Services::save_expense( array( 'document_id' => (int) $id ), (int) $p['expense_id'], 'Justificatif rattaché' );
			case 'new_expense':
				return AC_Services::save_expense( array_merge( (array) $p['expense'], array( 'document_id' => (int) $id ) ), null, 'Dépense créée depuis un justificatif' );
		}
		throw new AC_Error( 'Action inconnue' );
	}

	public static function r_delete_doc( $r, $id ) {
		$d    = AC_DB::q1( 'SELECT * FROM {documents} WHERE id=?', array( (int) $id ) );
		$used = AC_DB::val( 'SELECT id FROM {expenses} WHERE document_id=? UNION SELECT id FROM {sales_invoices} WHERE document_id=? UNION SELECT id FROM {entries} WHERE document_id=?', array( (int) $id, (int) $id, (int) $id ) );
		if ( $d['locked'] || $used || AC_Demarches::uses_document( (int) $id ) ) {
			throw new AC_Error( 'Pièce rattachée à la comptabilité : suppression interdite.' );
		}
		AC_DB::exec( 'DELETE FROM {documents} WHERE id=?', array( (int) $id ) );
		AC_DB::audit( 'suppression', 'piece', (int) $id, $d, null );
		@unlink( AC_Services::document_path( $d ) );
		return array( 'ok' => true );
	}

	// ------------------------------------------------------------ recettes
	public static function r_invoices( $r ) {
		$rows = AC_DB::q( 'SELECT s.*, p.name client FROM {sales_invoices} s JOIN {parties} p ON p.id=s.client_id ORDER BY s.issue_date DESC, s.number DESC' );
		foreach ( $rows as &$i ) {
			$i += AC_Services::invoice_status( $i );
		}
		return $rows;
	}

	public static function r_deposits( $r ) {
		return array_map( function ( $i ) { return $i + AC_Services::invoice_status( $i ); }, AC_Services::open_deposits() );
	}

	public static function r_next_number( $r ) {
		return array( 'number' => AC_Services::next_invoice_number( self::q( $r, 'kind', 'facture' ), self::q( $r, 'issue_date', AC_DB::today() ) ) );
	}

	public static function r_invoice( $r, $id ) {
		$i = AC_DB::q1( 'SELECT s.*, p.name client, p.vat_number client_vat, p.country client_country FROM {sales_invoices} s JOIN {parties} p ON p.id=s.client_id WHERE s.id=?', array( (int) $id ) );
		if ( ! $i ) {
			throw new AC_Error( 'Facture introuvable' );
		}
		$i += AC_Services::invoice_status( $i );
		$i['lines']        = AC_DB::q( 'SELECT * FROM {sales_invoice_lines} WHERE invoice_id=?', array( (int) $id ) );
		$i['payments']     = AC_DB::q( "SELECT a.*, t.date, t.label FROM {allocations} a JOIN {bank_transactions} t ON t.id=a.bank_transaction_id WHERE a.target_type='vente' AND a.target_id=?", array( (int) $id ) );
		$i['credit_notes'] = AC_DB::q( 'SELECT id, number, ttc_cents, issue_date FROM {sales_invoices} WHERE credited_invoice_id=?', array( (int) $id ) );
		$i['entries']      = array_map( function ( $e ) { return AC_Ledger::entry_with_lines( $e['id'] ); }, AC_Ledger::source_entries( 'vente', (int) $id ) );
		return $i;
	}

	public static function r_create_invoice( $r ) {
		return AC_Services::save_sales_invoice( self::body( $r ) );
	}

	public static function r_update_invoice( $r, $id ) {
		$d = self::body( $r );
		return AC_Services::save_sales_invoice( $d, (int) $id, ( $d['reason'] ?? '' ) ?: 'Modification de la facture' );
	}

	public static function r_delete_invoice( $r, $id ) {
		AC_Services::delete_sales_invoice( (int) $id );
		return array( 'ok' => true );
	}

	// ------------------------------------------------------------ dépenses
	public static function r_expenses( $r ) {
		$sql = 'SELECT x.*, c.name category, c.rule, c.code FROM {expenses} x LEFT JOIN {categories} c ON c.id=x.category_id WHERE 1=1';
		$p   = array();
		if ( $m = self::q( $r, 'month' ) ) {
			$sql .= " AND DATE_FORMAT(x.date,'%Y-%m')=?";
			$p[]  = $m;
		}
		if ( $s = self::q( $r, 'status' ) ) {
			$sql .= ' AND x.status=?';
			$p[]  = $s;
		}
		if ( $pm = self::q( $r, 'payment' ) ) {
			$sql .= ' AND x.payment_method=?';
			$p[]  = $pm;
		}
		$rows = AC_DB::q( $sql . ' ORDER BY x.date DESC, x.id DESC LIMIT 2000', $p );
		foreach ( $rows as &$x ) {
			$x['paid_cents'] = AC_Services::expense_paid( $x );
		}
		return $rows;
	}

	public static function r_expense( $r, $id ) {
		$x = AC_DB::q1( 'SELECT x.*, c.name category, c.rule, c.code, c.help category_help, c.is_asset FROM {expenses} x LEFT JOIN {categories} c ON c.id=x.category_id WHERE x.id=?', array( (int) $id ) );
		if ( ! $x ) {
			throw new AC_Error( 'Dépense introuvable' );
		}
		$cat                 = AC_Posting::category( $x['category_id'] );
		$x['warnings']       = AC_Services::fiscal_warnings( $x, $cat );
		$x['rule_explanation'] = $cat ? ( AC_Rules::explanations()[ $cat['rule'] ] ?? null ) : null;
		$x['paid_cents']     = AC_Services::expense_paid( $x );
		$x['needs_document'] = AC_Services::needs_document( $x );
		$x['payments']       = AC_DB::q( "SELECT a.*, t.date, t.label FROM {allocations} a JOIN {bank_transactions} t ON t.id=a.bank_transaction_id WHERE a.target_type='depense' AND a.target_id=?", array( (int) $id ) );
		$entries             = array();
		foreach ( AC_Ledger::source_entries( 'depense', (int) $id ) as $e ) {
			$entries[] = AC_Ledger::entry_with_lines( $e['id'] );
		}
		foreach ( $x['payments'] as $pm ) {
			foreach ( AC_Ledger::source_entries( 'banque', $pm['bank_transaction_id'] ) as $e ) {
				$entries[] = AC_Ledger::entry_with_lines( $e['id'] );
			}
		}
		$x['entries']  = $entries;
		$x['document'] = $x['document_id'] ? AC_DB::q1( 'SELECT * FROM {documents} WHERE id=?', array( $x['document_id'] ) ) : null;
		$x['history']  = AC_DB::q( "SELECT * FROM {audit_log} WHERE object_type='depense' AND object_id=? ORDER BY id DESC", array( (int) $id ) );
		return $x;
	}

	public static function r_create_expense( $r ) {
		return AC_Services::save_expense( self::body( $r ) );
	}

	public static function r_update_expense( $r, $id ) {
		$d      = self::body( $r );
		$reason = ( $d['reason'] ?? '' ) ?: 'Modification de la dépense';
		unset( $d['reason'] );
		return AC_Services::save_expense( $d, (int) $id, $reason );
	}

	public static function r_validate_expense( $r, $id ) {
		$res = AC_Services::save_expense( array( 'status' => 'valide' ), (int) $id, 'Validation de la dépense' );
		AC_DB::tx( function () use ( $id ) {
			foreach ( AC_Ledger::source_entries( 'depense', (int) $id ) as $e ) {
				AC_Ledger::validate_entry( $e['id'] );
			}
		} );
		return $res;
	}

	/** Validation en lot des dépenses à valider (abonnements, etc.). */
	public static function r_validate_expenses( $r ) {
		$b   = self::body( $r );
		$ids = ! empty( $b['ids'] ) ? array_map( 'intval', (array) $b['ids'] )
			: array_map( 'intval', array_column( AC_DB::q( "SELECT id FROM {expenses} WHERE status='a_valider' AND category_id IS NOT NULL" ), 'id' ) );
		$n   = 0;
		$err = array();
		foreach ( $ids as $id ) {
			try {
				self::r_validate_expense( $r, $id );
				$n++;
			} catch ( Throwable $e ) {
				$err[] = $e->getMessage();
			}
		}
		return array( 'validated' => $n, 'errors' => array_slice( array_unique( $err ), 0, 5 ) );
	}

	public static function r_expense_lost( $r, $id ) {
		$b = self::body( $r );
		return AC_Services::mark_document_lost( (int) $id, (string) ( $b['note'] ?? '' ), ! isset( $b['drop_vat'] ) || ! empty( $b['drop_vat'] ) );
	}

	public static function r_expense_unlost( $r, $id ) {
		return AC_Services::clear_document_status( (int) $id );
	}

	public static function r_delete_expense( $r, $id ) {
		AC_Services::delete_expense( (int) $id );
		return array( 'ok' => true );
	}

	// ------------------------------------------------------------ associé
	public static function r_associate( $r ) {
		$s                   = AC_Services::associate_summary();
		$s['movements_list'] = AC_DB::q( 'SELECT * FROM {associate_movements} ORDER BY date DESC, id DESC' );
		$s['perso_expenses'] = AC_DB::q( "SELECT x.*, c.name category FROM {expenses} x LEFT JOIN {categories} c ON c.id=x.category_id WHERE x.payment_method='perso' ORDER BY date DESC" );
		$s['personal_paid']  = AC_DB::q( "SELECT x.*, c.name category FROM {expenses} x JOIN {categories} c ON c.id=x.category_id WHERE c.rule='personnel' ORDER BY date DESC" );
		return $s;
	}

	public static function r_add_movement( $r ) {
		return AC_Services::add_associate_movement( self::body( $r ) );
	}

	public static function r_link_movement( $r, $id ) {
		AC_Services::link_movement( (int) $id, (int) self::body( $r )['transaction_id'] );
		return array( 'ok' => true );
	}

	public static function r_delete_movement( $r, $id ) {
		AC_Services::delete_associate_movement( (int) $id );
		return array( 'ok' => true );
	}

	// ------------------------------------------------------------ immobilisations
	public static function r_assets( $r ) {
		$fy   = AC_Closing::fiscal_year();
		$rows = AC_DB::q( 'SELECT * FROM {fixed_assets} ORDER BY acquisition_date' );
		foreach ( $rows as &$a ) {
			$a += AC_Services::depreciation_for_year( $a, $fy['start_date'], $fy['end_date'] );
		}
		return array( 'exercice' => $fy, 'assets' => $rows, 'types' => AC_Rules::asset_types() );
	}

	public static function r_add_asset( $r ) {
		$d = self::body( $r );
		return AC_Services::save_fixed_asset( $d, ! empty( $d['id'] ) ? (int) $d['id'] : null );
	}

	public static function r_dispose( $r, $id ) {
		$d = self::body( $r );
		return AC_Services::dispose_asset( (int) $id, $d['date'], AC_Services::cents( $d['price_cents'] ?? 0 ) );
	}

	// ------------------------------------------------------------ TVA
	public static function r_vat_external( $r ) {
		$b = self::body( $r );
		if ( empty( $b['start'] ) || empty( $b['end'] ) ) {
			throw new AC_Error( 'Période manquante.' );
		}
		return AC_Vat::record_external( (string) $b['start'], (string) $b['end'], (array) ( $b['lignes'] ?? array() ) + array( 'note' => $b['note'] ?? '' ) );
	}

	public static function r_vat_external_delete( $r, $id ) {
		AC_Vat::delete_external( (int) $id );
		return array( 'ok' => true );
	}

	public static function r_vat_periods( $r ) {
		return AC_Vat::periods( (int) self::q( $r, 'year', substr( AC_DB::today(), 0, 4 ) ) );
	}

	public static function r_vat_compute( $r ) {
		return AC_Vat::compute( self::q( $r, 'start' ), self::q( $r, 'end' ) );
	}

	public static function r_vat_prepare( $r ) {
		$d = self::body( $r );
		return AC_Vat::prepare( $d['start'], $d['end'] );
	}

	public static function r_vat_validate( $r, $id ) {
		return AC_Vat::validate( (int) $id, (bool) self::q( $r, 'force', false ) );
	}

	public static function r_vat_filed( $r, $id ) {
		AC_Vat::mark_filed( (int) $id );
		return array( 'ok' => true );
	}

	public static function r_vat_refund( $r, $id ) {
		AC_Vat::set_refund( (int) $id, ! empty( self::body( $r )['demande'] ) );
		return array( 'ok' => true );
	}

	public static function r_vat_adjust( $r, $id ) {
		$d = self::body( $r );
		AC_Vat::set_adjustment( (int) $id, (string) $d['line'], AC_Services::cents( $d['amount_cents'] ) );
		return array( 'ok' => true );
	}

	public static function r_vat_export( $r ) {
		$s = self::q( $r, 'start' );
		$e = self::q( $r, 'end' );
		self::send( AC_Exports::vat_dossier( $s, $e ), 'application/zip', "tva-$s-$e.zip" );
	}

	// ------------------------------------------------------------ comptabilité
	public static function r_entries( $r ) {
		$rows = AC_Reports::journal( self::q( $r, 'start' ), self::q( $r, 'end' ), self::q( $r, 'journal' ) );
		if ( $st = self::q( $r, 'status' ) ) {
			$rows = array_values( array_filter( $rows, function ( $e ) use ( $st ) { return $e['status'] === $st; } ) );
		}
		return array_slice( $rows, -1500 );
	}

	public static function r_add_entry( $r ) {
		return array( 'id' => AC_Closing::manual_entry( self::body( $r ) ) );
	}

	public static function r_validate_entries( $r ) {
		$d = self::body( $r );
		return AC_DB::tx( function () use ( $d ) {
			$n = 0;
			foreach ( AC_DB::q( "SELECT id FROM {entries} WHERE status='brouillon' AND date BETWEEN ? AND ? ORDER BY date, id", array( $d['start'], $d['end'] ) ) as $e ) {
				AC_Ledger::validate_entry( $e['id'] );
				$n++;
			}
			return array( 'validated' => $n );
		} );
	}

	public static function r_reverse( $r, $id ) {
		$d = self::body( $r );
		$e = AC_DB::q1( 'SELECT * FROM {entries} WHERE id=?', array( (int) $id ) );
		if ( 'manuel' !== $e['source_type'] ) {
			throw new AC_Error( 'Écriture générée automatiquement : corrigez plutôt sa source (dépense, facture, opération).' );
		}
		return array( 'id' => AC_DB::tx( function () use ( $id, $d ) { return AC_Ledger::reverse_entry( (int) $id, $d['date'] ?? null, ( $d['reason'] ?? '' ) ?: 'Correction' ); } ) );
	}

	public static function r_report( $r, $name ) {
		$fy    = AC_Closing::fiscal_year( self::q( $r, 'fy_id' ) );
		$start = self::q( $r, 'start', $fy['start_date'] );
		$end   = self::q( $r, 'end', $fy['end_date'] );
		switch ( $name ) {
			case 'balance':
				return AC_Reports::trial_balance( $start, $end );
			case 'grand-livre':
				return AC_Reports::general_ledger( $start, $end, self::q( $r, 'account' ) );
			case 'resultat':
				return AC_Reports::income_statement( $start, $end );
			case 'bilan':
				return AC_Reports::balance_sheet( $fy );
			case 'integrite':
				return AC_Ledger::check_integrity();
			case 'rapprochement':
				return AC_Checks::bank_reconciliation( $end );
		}
		throw new AC_Error( 'Rapport inconnu' );
	}

	public static function r_audit( $r ) {
		return AC_DB::q( 'SELECT * FROM {audit_log} ORDER BY id DESC LIMIT ?', array( (int) self::q( $r, 'limit', 300 ) ) );
	}

	public static function r_tax_estimate( $r ) {
		return AC_Tax::estimate( AC_Closing::fiscal_year( self::q( $r, 'fy_id' ) ) );
	}

	public static function r_month_check( $r, $m ) {
		return AC_Checks::verify_month( $m );
	}

	public static function r_month_close( $r, $m ) {
		return AC_Checks::close_month( $m, (bool) self::q( $r, 'force', false ) );
	}

	public static function r_month_export( $r, $m ) {
		self::send( AC_Exports::month_dossier( $m ), 'application/zip', "dossier-$m.zip" );
	}

	// ------------------------------------------------------------ clôture
	public static function r_closing_prepare( $r ) {
		return AC_Closing::prepare( self::q( $r, 'fy_id' ) );
	}

	public static function r_closing_close( $r, $id ) {
		$fy = AC_DB::q1( 'SELECT * FROM {fiscal_years} WHERE id=?', array( (int) $id ) );
		if ( ! $fy ) {
			throw new AC_Error( 'Exercice introuvable.' );
		}
		if ( $fy['end_date'] >= AC_DB::today() ) {
			throw new AC_Error( "L'exercice n'est pas terminé : la clôture sera possible après le " . AC_Checks::d( $fy['end_date'] ) . '.' );
		}
		AC_Backup::backup( 'avant-cloture' );
		return AC_Closing::close( (int) $id, (bool) self::q( $r, 'force', false ) );
	}

	public static function r_path( $r ) {
		return AC_Parcours::path( self::q( $r, 'fy_id' ), (bool) self::q( $r, 'brief', false ) );
	}

	public static function r_path_step( $r, $id ) {
		$d = self::body( $r );
		return AC_Parcours::confirm( (int) $id, (string) ( $d['etape'] ?? '' ), ! empty( $d['fait'] ), ( $d['date'] ?? '' ) ?: null );
	}

	public static function r_path_answer( $r, $id ) {
		$d = self::body( $r );
		return AC_Parcours::answer( (int) $id, (string) ( $d['question'] ?? '' ), $d['reponse'] ?? null );
	}

	public static function r_path_add( $r, $id ) {
		return AC_Parcours::add_entry( (int) $id, self::body( $r ) );
	}

	public static function r_path_remove( $r, $id, $entry ) {
		return AC_Parcours::remove_entry( (int) $id, (int) $entry );
	}

	public static function r_path_carry( $r, $id ) {
		return AC_Parcours::carry( (int) $id );
	}

	public static function r_closing_allocate( $r, $id ) {
		$d = self::body( $r );
		return array( 'entry_id' => AC_Closing::allocate_result( (int) $id, AC_Services::cents( $d['legal_reserve_cents'] ?? 0 ), AC_Services::cents( $d['dividends_cents'] ?? 0 ), $d['date'] ?? null ) );
	}

	public static function r_closing_export( $r, $id ) {
		$fy = AC_Closing::fiscal_year( $id );
		self::send( AC_Exports::annual_dossier( $fy ), 'application/zip', 'dossier-annuel-' . substr( $fy['end_date'], 0, 4 ) . '.zip' );
	}

	public static function r_closing_fec( $r, $id ) {
		list( $name, $content ) = AC_Exports::fec( AC_Closing::fiscal_year( $id ) );
		self::send( $content, 'text/plain; charset=utf-8', $name );
	}

	public static function r_closing_liasse( $r, $id ) {
		return AC_Liasse::guide( AC_Closing::fiscal_year( (int) $id ) );
	}

	public static function r_closing_statement( $r, $id, $name ) {
		$files = AC_Exports::statements( AC_Closing::fiscal_year( $id ) );
		$name .= '.pdf';
		if ( ! isset( $files[ $name ] ) ) {
			throw new AC_Error( 'Document inconnu' );
		}
		self::send( $files[ $name ], 'application/pdf', $name, true );
	}

	// ------------------------------------------------------------ sauvegardes, assistant, recherche
	public static function r_backups( $r ) {
		return AC_Backup::list();
	}

	public static function r_backup_now( $r ) {
		return array( 'file' => AC_Backup::backup( 'manuelle' ) );
	}

	public static function r_backup_file( $r ) {
		list( $name, $content ) = AC_Backup::read( (string) self::q( $r, 'name', '' ) );
		self::send( $content, 'application/gzip', $name );
	}

	public static function r_full_export( $r ) {
		update_option( AC_DB::opt( 'last_full_export' ), AC_DB::today(), false );
		self::send( AC_Backup::full_export(), 'application/zip', 'aurea-compta-export-' . AC_DB::today() . '.zip' );
	}

	public static function r_restore( $r ) {
		list( , $content ) = self::uploaded( $r );
		return AC_Backup::restore( $content );
	}

	public static function r_assistant( $r ) {
		return AC_Ai::ask( (string) ( self::body( $r )['question'] ?? '' ) );
	}

	public static function r_search( $r ) {
		$s    = (string) self::q( $r, 'q', '' );
		$like = "%$s%";
		$amt  = preg_match( '/\d/', $s ) && preg_match( '/^[\d\s.,-]+$/', $s ) ? abs( AC_Money::to_cents( $s ) ) : -1;
		return array(
			'transactions' => AC_DB::q( 'SELECT id, date, counterparty, label, amount_cents, status FROM {bank_transactions} WHERE label LIKE ? OR counterparty LIKE ? OR date LIKE ? OR ABS(amount_cents)=? LIMIT 20', array( $like, $like, $like, $amt ) ),
			'depenses' => AC_DB::q( 'SELECT id, date, supplier_name, label, ttc_cents, status FROM {expenses} WHERE supplier_name LIKE ? OR label LIKE ? OR date LIKE ? OR ttc_cents=? LIMIT 20', array( $like, $like, $like, $amt ) ),
			'factures' => AC_DB::q( 'SELECT s.id, s.number, s.issue_date, p.name client, s.ttc_cents FROM {sales_invoices} s JOIN {parties} p ON p.id=s.client_id WHERE s.number LIKE ? OR p.name LIKE ? OR s.issue_date LIKE ? OR s.ttc_cents=? LIMIT 20', array( $like, $like, $like, $amt ) ),
			'pieces' => AC_DB::q( "SELECT id, original_name, party_name, doc_date, amount_cents FROM {documents} WHERE kind<>'alias' AND (original_name LIKE ? OR party_name LIKE ? OR doc_date LIKE ? OR amount_cents=?) LIMIT 20", array( $like, $like, $like, $amt ) ),
		);
	}
}
