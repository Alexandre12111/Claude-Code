<?php
/**
 * Cours : uniquement des API officielles ou la feuille Google de l'utilisateur, jamais de lecture de pages web.
 * Cryptos : CoinGecko, secours Binance et Coinbase (données publiques). Bourse : Alpha Vantage (clé gratuite) ou feuille Google publiée. Devises : Banque centrale européenne.
 */
defined( 'ABSPATH' ) || exit;

class IV_Quotes {

	const AV_BUDGET = 24; // offre gratuite : 25 appels par jour
	private static $last_av = 0.0;
	/** Places boursières : code officiel => préfixe Google, suffixe Alpha Vantage (vide : inconnu, à rechercher avec la clé). */
	const PLACES = array(
		'XPAR' => array( 'EPA:', '' ), 'XAMS' => array( 'AMS:', '' ), 'XBRU' => array( 'EBR:', '' ), 'XETR' => array( 'ETR:', '.DEX' ), 'XMIL' => array( 'BIT:', '' ), 'XLON' => array( 'LON:', '.LON' ),
		'XMAD' => array( 'BME:', '' ), 'XSWX' => array( 'SWX:', '' ), 'XNAS' => array( 'NASDAQ:', '-' ), 'XNGS' => array( 'NASDAQ:', '-' ), 'XNMS' => array( 'NASDAQ:', '-' ), 'XNCM' => array( 'NASDAQ:', '-' ),
		'XNYS' => array( 'NYSE:', '-' ), 'ARCX' => array( 'NYSEARCA:', '-' ), 'BATS' => array( 'BATS:', '-' ),
	);

	/** Principales cryptos : identifiant CoinGecko => code et nom. Pour elles, aucun doute sur le code : les secours marchent dès le premier cours. */
	const COINS = array(
		'bitcoin' => array( 'BTC', 'Bitcoin' ), 'ethereum' => array( 'ETH', 'Ethereum' ), 'solana' => array( 'SOL', 'Solana' ), 'ripple' => array( 'XRP', 'XRP' ), 'binancecoin' => array( 'BNB', 'BNB' ), 'cardano' => array( 'ADA', 'Cardano' ),
		'dogecoin' => array( 'DOGE', 'Dogecoin' ), 'polkadot' => array( 'DOT', 'Polkadot' ), 'chainlink' => array( 'LINK', 'Chainlink' ), 'litecoin' => array( 'LTC', 'Litecoin' ), 'avalanche-2' => array( 'AVAX', 'Avalanche' ), 'tron' => array( 'TRX', 'TRON' ),
		'stellar' => array( 'XLM', 'Stellar' ), 'cosmos' => array( 'ATOM', 'Cosmos' ), 'uniswap' => array( 'UNI', 'Uniswap' ), 'near' => array( 'NEAR', 'NEAR Protocol' ), 'aave' => array( 'AAVE', 'Aave' ), 'bitcoin-cash' => array( 'BCH', 'Bitcoin Cash' ),
		'shiba-inu' => array( 'SHIB', 'Shiba Inu' ), 'sui' => array( 'SUI', 'Sui' ), 'the-open-network' => array( 'TON', 'Toncoin' ), 'pepe' => array( 'PEPE', 'Pepe' ), 'internet-computer' => array( 'ICP', 'Internet Computer' ),
	);

	public static function init(): void {
		add_action( 'iv_refresh_quotes', function () {
			try {
				self::refresh();
			} catch ( Throwable $e ) {
				error_log( 'Aurea Investissements, cours : ' . $e->getMessage() );
			}
		} );
		add_action( 'init', function () {
			if ( ! wp_next_scheduled( 'iv_refresh_quotes' ) ) {
				wp_schedule_event( time() + 300, 'twicedaily', 'iv_refresh_quotes' );
			}
		} );
	}

	// ------------------------------------------------------------ requêtes
	/** Aucune donnée personnelle n'est transmise : seulement les codes des supports. */
	private static function get( string $url, array $headers = array(), int $timeout = 12 ): string {
		$r = wp_safe_remote_get( $url, array( 'timeout' => $timeout, 'redirection' => 4, 'user-agent' => 'Mozilla/5.0 (compatible; portfolio-tracker/1.0)', 'headers' => $headers, 'limit_response_size' => 6 * MB_IN_BYTES ) );
		if ( is_wp_error( $r ) ) {
			throw new IV_Error( 'La source de cours ne répond pas.' );
		}
		$code = (int) wp_remote_retrieve_response_code( $r );
		if ( 429 === $code ) {
			throw new IV_Error( 'Trop de demandes pour le moment, nouvel essai plus tard.' );
		}
		if ( 200 !== $code ) {
			throw new IV_Error( "La source de cours a répondu une erreur ($code)." );
		}
		return (string) wp_remote_retrieve_body( $r );
	}

	private static function json( string $url, array $headers = array() ): array {
		$j = json_decode( self::get( $url, $headers ), true );
		if ( ! is_array( $j ) ) {
			throw new IV_Error( 'Réponse illisible de la source de cours.' );
		}
		return $j;
	}

	/** Nombre venant d'une API ou d'une feuille : « 1 234,56 », « 1,234.56 » ou « 512.34 ». Vide si ce n'est pas un cours. */
	public static function number( $v ): ?string {
		$s = preg_replace( '/[\s\x{00A0}\x{202F}€$£]/u', '', is_float( $v ) || is_int( $v ) ? sprintf( '%.12F', $v ) : (string) $v );
		$c = strrpos( $s, ',' );
		$d = strrpos( $s, '.' );
		if ( false !== $c && false !== $d ) {
			$s = $c > $d ? str_replace( array( '.', ',' ), array( '', '.' ), $s ) : str_replace( ',', '', $s );
		} else {
			$s = str_replace( ',', '.', $s );
		}
		if ( ! preg_match( '/^\d{1,15}(\.\d+)?$/', $s ) || (float) $s <= 0 ) {
			return null;
		}
		return false === strpos( $s, '.' ) ? $s : rtrim( rtrim( substr( $s, 0, strpos( $s, '.' ) + 13 ), '0' ), '.' );
	}

	public static function valid_date( $d ): bool {
		return is_string( $d ) && preg_match( '/^\d{4}-\d\d-\d\d$/', $d ) && $d <= gmdate( 'Y-m-d', time() + DAY_IN_SECONDS );
	}

	// ------------------------------------------------------------ cryptos
	private static function cg_headers(): array {
		$k = IV_Store::keys()['coingecko'] ?? '';
		return $k ? array( 'x-cg-demo-api-key' => $k ) : array();
	}

	/** @param array $assets supports suivis par CoinGecko */
	private static function refresh_crypto( array $assets ): void {
		$j   = null;
		$err = '';
		try {
			$ids = implode( ',', array_unique( array_column( $assets, 'symbol' ) ) );
			$j   = self::json( 'https://api.coingecko.com/api/v3/simple/price?vs_currencies=eur&precision=full&include_24hr_change=true&include_last_updated_at=true&ids=' . rawurlencode( $ids ), self::cg_headers() );
		} catch ( IV_Error $e ) {
			$err = $e->getMessage();
		}
		foreach ( $assets as $a ) {
			$q = $j[ $a['symbol'] ] ?? array();
			$p = self::number( $q['eur'] ?? '' );
			if ( $p ) {
				$ch = (float) ( $q['eur_24h_change'] ?? 0 );
				IV_Store::set_price( (int) $a['id'], $p, wp_date( 'Y-m-d', (int) ( $q['last_updated_at'] ?? time() ) ), $ch > -99 && $ch ? self::number( (float) $p / ( 1 + $ch / 100 ) ) : null );
				continue;
			}
			// secours : sans doute sur le code (crypto connue), ou si le prix reste proche du dernier connu
			$known = isset( self::COINS[ $a['symbol'] ] );
			$b     = $known ? self::backup_price( self::COINS[ $a['symbol'] ][0] ) : ( $a['price'] && preg_match( '/^[A-Za-z0-9]{2,10}$/', $a['ticker'] ) ? self::backup_price( strtoupper( $a['ticker'] ) ) : null );
			if ( $b && ( $a['price'] ? abs( log( (float) $b[0] / (float) $a['price'] ) ) < ( $known ? 1.5 : 0.4 ) : $known ) ) {
				IV_Store::set_price( (int) $a['id'], $b[0], current_time( 'Y-m-d' ), $b[1] );
			} else {
				self::failed( $a, $err ?: 'Cette crypto est introuvable chez CoinGecko.' );
			}
		}
	}

	/** @return array|null cours en euros et cours 24 heures plus tôt */
	private static function backup_price( string $ticker ): ?array {
		try {
			$q = self::json( "https://data-api.binance.vision/api/v3/ticker/24hr?symbol={$ticker}EUR" );
			$p = self::number( $q['lastPrice'] ?? '' );
			if ( $p ) {
				return array( $p, self::number( $q['openPrice'] ?? '' ) );
			}
		} catch ( IV_Error $e ) {
			unset( $e );
		}
		try {
			$p = self::number( self::json( "https://api.coinbase.com/v2/prices/$ticker-EUR/spot" )['data']['amount'] ?? '' );
			return $p ? array( $p, null ) : null;
		} catch ( IV_Error $e ) {
			return null;
		}
	}

	/** Clôtures publiques de Binance : un point par jour (1d) ou par mois (1M). */
	private static function klines( string $ticker, string $step, int $n ): array {
		$out = array();
		foreach ( self::json( "https://data-api.binance.vision/api/v3/klines?symbol={$ticker}EUR&interval=$step&limit=$n" ) as $k ) {
			$p = self::number( $k[4] ?? '' );
			$d = min( gmdate( 'Y-m-d' ), gmdate( 'Y-m-d', (int) ( ( $k[6] ?? 0 ) / 1000 ) ) );
			if ( $p && $d > '2010' ) {
				$out[ $d ] = $p;
			}
		}
		return $out;
	}

	private static function crypto_history( array $a ): void {
		if ( isset( self::COINS[ $a['symbol'] ] ) ) {
			try {
				$t = self::COINS[ $a['symbol'] ][0];
				$d = self::klines( $t, '1d', 400 );
				if ( count( $d ) > 30 && abs( log( (float) end( $d ) / (float) $a['price'] ) ) < 0.4 ) {
					IV_Store::add_prices( (int) $a['id'], $d + self::klines( $t, '1M', 200 ) );
					return;
				}
			} catch ( IV_Error $e ) { // on passe à CoinGecko
				unset( $e );
			}
		}
		$points = array();
		$j      = self::json( 'https://api.coingecko.com/api/v3/coins/' . rawurlencode( $a['symbol'] ) . '/market_chart?vs_currency=eur&days=365&interval=daily', self::cg_headers() );
		foreach ( (array) ( $j['prices'] ?? array() ) as $r ) {
			$p = self::number( $r[1] ?? '' );
			if ( $p ) {
				$points[ gmdate( 'Y-m-d', (int) ( $r[0] / 1000 ) ) ] = $p;
			}
		}
		IV_Store::add_prices( (int) $a['id'], $points );
	}

	// ------------------------------------------------------------ bourse : Alpha Vantage
	public static function av_used(): int {
		$b = (array) get_option( IV_Store::opt( 'av_budget' ), array() );
		return ( $b['day'] ?? '' ) === gmdate( 'Y-m-d' ) ? (int) $b['n'] : 0;
	}

	private static function av( array $q ): array {
		$key = IV_Store::keys()['alphavantage'] ?? '';
		if ( ! $key ) {
			throw new IV_Error( 'Ajoutez votre clé gratuite Alpha Vantage dans les réglages, ou passez ce support sur votre feuille Google.' );
		}
		$n = self::av_used();
		if ( $n >= self::AV_BUDGET ) {
			throw new IV_Error( 'Limite gratuite du jour atteinte chez Alpha Vantage, reprise demain.' );
		}
		$wait = 1.2 - ( microtime( true ) - self::$last_av );
		if ( $wait > 0 && self::$last_av > 0 ) {
			usleep( (int) ( $wait * 1e6 ) );
		}
		self::$last_av = microtime( true );
		update_option( IV_Store::opt( 'av_budget' ), array( 'day' => gmdate( 'Y-m-d' ), 'n' => $n + 1 ), false );
		$j = self::json( 'https://www.alphavantage.co/query?' . http_build_query( $q + array( 'apikey' => $key ) ) );
		if ( isset( $j['Error Message'] ) ) {
			throw new IV_Error( 'Code inconnu chez Alpha Vantage.' );
		}
		if ( isset( $j['Information'] ) || isset( $j['Note'] ) ) { // leur message contient la clé : ne jamais le recopier
			update_option( IV_Store::opt( 'av_budget' ), array( 'day' => gmdate( 'Y-m-d' ), 'n' => self::AV_BUDGET ), false );
			throw new IV_Error( 'Limite gratuite du jour atteinte chez Alpha Vantage, reprise demain.' );
		}
		return $j;
	}

	private static function av_price( array $a ): void {
		if ( $a['watch'] ) { // repère : un seul appel donne tout l'historique, dividendes réinvestis
			self::av_history( $a );
			return;
		}
		$q = self::av( array( 'function' => 'GLOBAL_QUOTE', 'symbol' => $a['symbol'] ) )['Global Quote'] ?? array();
		$p = self::number( $q['05. price'] ?? '' );
		$d = $q['07. latest trading day'] ?? '';
		if ( ! $p || ! self::valid_date( $d ) ) {
			throw new IV_Error( 'Alpha Vantage ne donne pas de cours pour ce code.' );
		}
		IV_Store::set_price( (int) $a['id'], $p, $d, self::number( $q['08. previous close'] ?? '' ) );
	}

	private static function av_history( array $a ): void {
		$j      = self::av( array( 'function' => 'TIME_SERIES_MONTHLY_ADJUSTED', 'symbol' => $a['symbol'] ) );
		$col    = $a['watch'] ? '5. adjusted close' : '4. close';
		$points = array();
		foreach ( (array) ( $j['Monthly Adjusted Time Series'] ?? array() ) as $d => $r ) {
			$p = self::number( $r[ $col ] ?? '' );
			if ( $p && self::valid_date( $d ) && $d >= '2005-01-01' ) {
				$points[ $d ] = $p;
			}
		}
		if ( ! $points ) {
			throw new IV_Error( "Pas d'historique disponible pour ce code." );
		}
		if ( $a['watch'] ) {
			IV_Store::run( 'DELETE FROM ' . IV_Store::t( 'prices' ) . ' WHERE asset_id=%d', array( $a['id'] ) ); // cours ajustés : toute la série change à chaque dividende
			$d = max( array_keys( $points ) );
			IV_Store::set_price( (int) $a['id'], $points[ $d ], $d, null );
		}
		IV_Store::add_prices( (int) $a['id'], $points );
	}

	// ------------------------------------------------------------ bourse : feuille Google de l'utilisateur, publiée en CSV
	public static function sheet_url( string $u ): string {
		$u = trim( $u );
		if ( '' === $u ) {
			return '';
		}
		if ( ! preg_match( '#^https://docs\.google\.com/spreadsheets/d/e/([A-Za-z0-9_-]{20,200})/pub(html)?(\?[A-Za-z0-9=&;_.-]*)?$#', $u, $m ) ) {
			throw new IV_Error( "Ce lien n'est pas celui d'une feuille publiée. Dans Google Sheets : Fichier, Partager, Publier sur le Web, format CSV, puis copiez le lien affiché." );
		}
		$gid = preg_match( '/gid=(\d+)/', $m[3] ?? '', $g ) ? '&single=true&gid=' . $g[1] : '';
		return "https://docs.google.com/spreadsheets/d/e/{$m[1]}/pub?output=csv$gid";
	}

	/** Colonnes : code, cours, clôture de la veille (facultatif), devise (facultatif). */
	public static function sheet_rows(): array {
		$url = IV_Store::settings()['sheet_url'];
		if ( ! $url ) {
			throw new IV_Error( 'Connectez votre feuille Google dans les réglages.' );
		}
		$body = self::get( $url );
		if ( false !== stripos( substr( $body, 0, 500 ), '<html' ) ) {
			throw new IV_Error( "Votre feuille Google n'est plus publiée au format CSV." );
		}
		$out = array();
		foreach ( preg_split( '/\r\n|\n|\r/', $body ) as $line ) {
			$r = array_map( 'trim', str_getcsv( $line, ',', '"', '\\' ) );
			$k = strtoupper( (string) $r[0] );
			if ( '' !== $k ) {
				$out[ $k ] = array( self::number( $r[1] ?? '' ), self::number( $r[2] ?? '' ), preg_match( '/^[A-Za-z]{3}$/', $r[3] ?? '' ) ? strtoupper( 'GBp' === $r[3] ? 'GBX' : $r[3] ) : '' );
			}
		}
		return $out;
	}

	private static function refresh_sheet( array $assets ): void {
		$last = IV_Sheet::last()['at'];
		if ( IV_Sheet::alive() || ( $last && ! IV_Store::settings()['sheet_url'] ) ) { // la feuille envoie elle même ses cours
			foreach ( $assets as $a ) {
				if ( ! IV_Sheet::alive() ) {
					self::failed( $a, "Votre feuille Google n'envoie plus de cours depuis le " . wp_date( 'd/m/Y à H:i', $last ) . '. Ouvrez la, puis menu Aurea, Actualiser maintenant.' );
				} elseif ( null === $a['price'] && ! $a['error'] ) {
					self::failed( $a, 'Nouveau titre : votre feuille Google envoie son cours dans les 10 minutes.' );
				} else {
					IV_Store::save( 'assets', array( 'checked_at' => current_time( 'mysql', true ) ), (int) $a['id'] );
				}
			}
			return;
		}
		try {
			self::apply_sheet( $assets, self::sheet_rows() );
		} catch ( IV_Error $e ) {
			foreach ( $assets as $a ) {
				self::failed( $a, $e->getMessage() );
			}
		}
	}

	/**
	 * Enregistre les cours d'une feuille : code => array( cours, veille, devise, date ). Renvoie le nombre de cours trouvés.
	 * $push : envoi du script. Un titre ajouté à l'instant peut y manquer, et un trou passager chez Google n'est pas signalé.
	 */
	public static function apply_sheet( array $assets, array $rows, bool $push = false ): int {
		// sans date, il s'agit du cours du jour ; le samedi et le dimanche, de celui du vendredi
		$today = current_time( 'Y-m-d' );
		$w     = (int) gmdate( 'N', strtotime( $today ) );
		$day   = $w > 5 ? gmdate( 'Y-m-d', strtotime( $today ) - ( $w - 5 ) * DAY_IN_SECONDS ) : $today;
		$old   = gmdate( 'Y-m-d', strtotime( $today ) - 10 * DAY_IN_SECONDS );
		$n     = 0;
		foreach ( $assets as $a ) {
			$r = $rows[ strtoupper( $a['symbol'] ) ] ?? null;
			if ( $r && $r[0] ) {
				if ( $r[2] && $r[2] !== $a['currency'] ) {
					IV_Store::save( 'assets', array( 'currency' => $r[2] ), (int) $a['id'] );
				}
				$d = $r[3] ?? '';
				IV_Store::set_price( (int) $a['id'], $r[0], self::valid_date( $d ) && $d <= $today && $d >= $old ? $d : $day, $r[1] );
				$n++;
			} elseif ( ! $r && ! $push ) {
				self::failed( $a, 'La ligne « ' . $a['symbol'] . " » n'est pas dans votre feuille Google." );
			} elseif ( $r && ( ! $push || ! $a['price'] || $a['price_date'] < gmdate( 'Y-m-d', strtotime( $today ) - 4 * DAY_IN_SECONDS ) ) ) {
				self::failed( $a, 'Votre feuille Google ne donne pas de cours pour « ' . $a['symbol'] . ' ».' );
			}
		}
		return $n;
	}

	// ------------------------------------------------------------ devises : taux officiels de la BCE (unités de devise pour 1 euro)
	private static function fetch_fx( string $cur, string $from, string $to = '' ): array {
		$pence = 'GBX' === $cur;
		$body  = self::get( 'https://data-api.ecb.europa.eu/service/data/EXR/D.' . ( $pence ? 'GBP' : $cur ) . '.EUR.SP00.A?format=csvdata&detail=dataonly&startPeriod=' . $from . ( $to ? "&endPeriod=$to" : '' ), array(), 20 );
		$lines = preg_split( '/\r\n|\n/', trim( $body ) );
		$head  = array_flip( str_getcsv( array_shift( $lines ), ',', '"', '\\' ) );
		$out   = array();
		foreach ( $lines as $l ) {
			$r = str_getcsv( $l, ',', '"', '\\' );
			$d = $r[ $head['TIME_PERIOD'] ?? -1 ] ?? '';
			$p = self::number( $r[ $head['OBS_VALUE'] ?? -1 ] ?? '' );
			if ( $p && self::valid_date( $d ) ) {
				$out[ $d ] = $pence ? sprintf( '%.8F', 100 * (float) $p ) : $p;
			}
		}
		return $out;
	}

	/** Taux à une date (dernier jour ouvré connu). */
	public static function fx_on( string $cur, string $date ): float {
		if ( 'EUR' === $cur ) {
			return 1.0;
		}
		$from = gmdate( 'Y-m-d', strtotime( $date ) - 10 * DAY_IN_SECONDS );
		$find = function () use ( $cur, $date, $from ) {
			$r = IV_Store::rows( 'SELECT rate FROM ' . IV_Store::t( 'fx' ) . ' WHERE currency=%s AND date<=%s AND date>=%s ORDER BY date DESC LIMIT 1', array( $cur, $date, $from ) );
			return $r ? (float) $r[0]['rate'] : 0.0;
		};
		$r = $find();
		if ( ! $r ) {
			try {
				IV_Store::add_fx( $cur, self::fetch_fx( $cur, $from, $date ) );
			} catch ( IV_Error $e ) {
				throw new IV_Error( "Le taux de change $cur n'est pas disponible. Saisissez le prix en euros ou réessayez." );
			}
			$r = $find();
		}
		if ( ! $r ) {
			throw new IV_Error( "La Banque centrale européenne ne publie pas de taux pour $cur à cette date : saisissez le prix en euros." );
		}
		return $r;
	}

	private static function refresh_fx(): void {
		$s = IV_Store::rows( "SELECT DISTINCT currency c FROM " . IV_Store::t( 'assets' ) . " WHERE currency<>'EUR'" );
		$o = IV_Store::rows( 'SELECT MIN(date) d FROM ' . IV_Store::t( 'ops' ) )[0]['d'];
		$o = $o ? gmdate( 'Y-m-d', strtotime( $o ) - 40 * DAY_IN_SECONDS ) : gmdate( 'Y-m-d', time() - 5 * YEAR_IN_SECONDS );
		foreach ( array_column( $s, 'c' ) as $c ) {
			$k = IV_Store::opt( "fx_ok_$c" );
			$t = get_transient( $k );
			if ( $t && $t <= $o ) {
				continue; // déjà relevé il y a moins de 6 heures, depuis la première opération
			}
			$r = IV_Store::rows( 'SELECT MIN(date) a, MAX(date) b FROM ' . IV_Store::t( 'fx' ) . ' WHERE currency=%s', array( $c ) )[0];
			// historique incomplet : on reprend depuis la première opération ; sinon seulement les derniers jours
			$from = $r['a'] && get_option( IV_Store::opt( "fx_from_$c" ) ) && get_option( IV_Store::opt( "fx_from_$c" ) ) <= $o ? gmdate( 'Y-m-d', strtotime( $r['b'] ) - 3 * DAY_IN_SECONDS ) : $o;
			$p    = self::fetch_fx( $c, $from );
			if ( $p ) {
				IV_Store::add_fx( $c, $p );
				set_transient( $k, $o, 6 * HOUR_IN_SECONDS );
				if ( $from === $o ) {
					update_option( IV_Store::opt( "fx_from_$c" ), $o, false );
				}
			}
		}
	}

	// ------------------------------------------------------------ actualisation
	private static function failed( array $a, string $why ): void {
		IV_Store::save( 'assets', array( 'error' => mb_substr( $why, 0, 200 ), 'checked_at' => current_time( 'mysql', true ) ), (int) $a['id'] );
	}

	/** Durée pendant laquelle un cours reste frais, en secondes. */
	private static function ttl( array $a, int $av ): int {
		if ( 'coingecko' === $a['provider'] || 'gsheet' === $a['provider'] ) {
			return 15 * MINUTE_IN_SECONDS;
		}
		return $a['watch'] ? 3 * DAY_IN_SECONDS : max( 6, min( 24, 2 * $av ) ) * HOUR_IN_SECONDS; // tient dans les 25 appels gratuits
	}

	private static function followed(): array {
		return IV_Store::rows( 'SELECT a.* FROM ' . IV_Store::t( 'assets' ) . " a WHERE a.provider<>'manuel' ORDER BY a.watch, a.checked_at IS NOT NULL, a.checked_at" );
	}

	private static function stale( array $a, int $av, int $min = 0 ): bool {
		$ttl = $min ? min( $min, self::ttl( $a, $av ) ) : self::ttl( $a, $av );
		if ( $a['error'] ) {
			$ttl = min( $ttl, HOUR_IN_SECONDS );
		}
		return ! $a['checked_at'] || time() - strtotime( $a['checked_at'] . ' UTC' ) > $ttl;
	}

	public static function status(): array {
		$l  = self::followed();
		$av = count( array_filter( $l, function ( $a ) { return 'alphavantage' === $a['provider'] && ! $a['watch']; } ) );
		$k  = IV_Store::keys();
		return array(
			'keys'    => array( 'alphavantage' => ! empty( $k['alphavantage'] ), 'coingecko' => ! empty( $k['coingecko'] ) ),
			'av_used' => self::av_used(),
			'sheet'   => IV_Sheet::last() + array( 'alive' => IV_Sheet::alive() ),
			'stale'   => (bool) array_filter( $l, function ( $a ) use ( $av, $k ) { return ( 'alphavantage' !== $a['provider'] || ! empty( $k['alphavantage'] ) ) && self::stale( $a, $av ); } ),
			'last'    => $l ? max( array_map( function ( $a ) { return $a['checked_at'] ? strtotime( $a['checked_at'] . ' UTC' ) : 0; }, $l ) ) : 0,
		);
	}

	/** Met à jour ce qui n'est plus frais. $only limite à certains supports, $force ignore la fraîcheur (sauf la limite Alpha Vantage). */
	public static function refresh( bool $force = false, array $only = array() ): void {
		$lock = IV_Store::opt( 'refreshing' );
		if ( get_transient( $lock ) ) {
			return;
		}
		set_transient( $lock, 1, 90 );
		$t0 = microtime( true );
		try {
			$l  = self::followed();
			$av = count( array_filter( $l, function ( $a ) { return 'alphavantage' === $a['provider'] && ! $a['watch']; } ) );
			$l  = array_values( array_filter( $l, function ( $a ) use ( $force, $only, $av ) { return $only ? in_array( (int) $a['id'], $only, true ) : self::stale( $a, $av, $force ? 60 : 0 ); } ) );
			$by = array( 'coingecko' => array(), 'gsheet' => array(), 'alphavantage' => array() );
			foreach ( $l as $a ) {
				$by[ $a['provider'] ][] = $a;
			}
			try {
				self::refresh_fx();
			} catch ( IV_Error $e ) { // les derniers taux connus restent utilisés
				unset( $e );
			}
			if ( $by['coingecko'] ) {
				self::refresh_crypto( $by['coingecko'] );
			}
			if ( $by['gsheet'] ) {
				self::refresh_sheet( $by['gsheet'] );
			}
			if ( ! empty( IV_Store::keys()['alphavantage'] ) ) {
				foreach ( $by['alphavantage'] as $a ) {
					if ( microtime( true ) - $t0 > 18 ) {
						break; // la suite au prochain passage
					}
					try {
						self::av_price( $a );
					} catch ( IV_Error $e ) {
						self::failed( $a, $e->getMessage() );
					}
				}
			}
			self::histories( $t0 );
		} finally {
			delete_transient( $lock );
		}
	}

	/** Historique : une fois par mois et par support, avec le temps et les appels qui restent. */
	private static function histories( float $t0 ): void {
		$l = IV_Store::rows( 'SELECT * FROM ' . IV_Store::t( 'assets' ) . " WHERE provider IN ('coingecko','alphavantage') AND NOT (provider='alphavantage' AND watch=1) AND price IS NOT NULL AND (hist_at IS NULL OR hist_at<%s)", array( gmdate( 'Y-m-d H:i:s', time() - 30 * DAY_IN_SECONDS ) ) );
		foreach ( $l as $a ) {
			if ( microtime( true ) - $t0 > 22 || ( 'alphavantage' === $a['provider'] && self::av_used() >= self::AV_BUDGET - 4 ) ) {
				continue;
			}
			try {
				'coingecko' === $a['provider'] ? self::crypto_history( $a ) : self::av_history( $a );
				IV_Store::save( 'assets', array( 'hist_at' => current_time( 'mysql', true ) ), (int) $a['id'] );
			} catch ( IV_Error $e ) { // nouvel essai dans un jour
				IV_Store::save( 'assets', array( 'hist_at' => gmdate( 'Y-m-d H:i:s', time() - 29 * DAY_IN_SECONDS ) ), (int) $a['id'] );
			}
		}
	}

	// ------------------------------------------------------------ recherche d'un support
	public static function search( string $q, string $kind ): array {
		$q = trim( $q );
		if ( mb_strlen( $q ) < 2 || mb_strlen( $q ) > 60 ) {
			return array();
		}
		$out = array();
		if ( 'crypto' === $kind ) {
			try {
				foreach ( array_slice( (array) ( self::json( 'https://api.coingecko.com/api/v3/search?query=' . rawurlencode( $q ), self::cg_headers() )['coins'] ?? array() ), 0, 10 ) as $c ) {
					$out[] = array( 'name' => (string) $c['name'], 'class' => 'crypto', 'provider' => 'coingecko', 'symbol' => (string) $c['id'], 'ticker' => strtoupper( (string) $c['symbol'] ), 'currency' => 'EUR', 'place' => empty( $c['market_cap_rank'] ) ? 'non classée' : 'n° ' . (int) $c['market_cap_rank'] );
				}
			} catch ( IV_Error $e ) {
				foreach ( self::COINS as $id => $c ) {
					if ( false !== stripos( "$c[0] $c[1]", $q ) ) {
						$out[] = array( 'name' => $c[1], 'class' => 'crypto', 'provider' => 'coingecko', 'symbol' => $id, 'ticker' => $c[0], 'currency' => 'EUR', 'place' => 'crypto connue' );
					}
				}
				if ( ! $out ) {
					throw new IV_Error( 'La recherche est momentanément saturée. Réessayez dans une minute.' );
				}
			}
			return $out;
		}
		$has = ! empty( IV_Store::keys()['alphavantage'] );
		$err = null;
		try {
			foreach ( (array) ( self::json( 'https://api.twelvedata.com/symbol_search?outputsize=30&symbol=' . rawurlencode( $q ) )['data'] ?? array() ) as $r ) {
				$p = self::PLACES[ $r['mic_code'] ?? '' ] ?? null;
				if ( ! $p ) {
					continue;
				}
				$t   = strtoupper( (string) $r['symbol'] );
				$c   = 'GBP' === strtoupper( (string) $r['currency'] ) && 'GBP' !== $r['currency'] ? 'GBX' : strtoupper( (string) $r['currency'] );
				$row = array( 'name' => (string) $r['instrument_name'], 'class' => 'ETF' === $r['instrument_type'] ? 'etf' : ( false !== stripos( (string) $r['instrument_type'], 'fund' ) ? 'fonds' : 'action' ), 'provider' => 'gsheet', 'symbol' => $p[0] . $t, 'ticker' => $t, 'currency' => $c, 'place' => (string) $r['exchange'] . ', ' . (string) $r['country'] );
				if ( $has && '' !== $p[1] ) {
					$row['provider'] = 'alphavantage';
					$row['symbol']   = $t . ( '-' === $p[1] ? '' : $p[1] );
				}
				$row['paris'] = 'XPAR' === $r['mic_code'];
				$out[]        = $row;
			}
			usort( $out, function ( $a, $b ) use ( $q ) { return array( strtoupper( $q ) !== $a['ticker'], ! $a['paris'] ) <=> array( strtoupper( $q ) !== $b['ticker'], ! $b['paris'] ); } );
			$out = array_slice( $out, 0, 12 );
		} catch ( IV_Error $e ) {
			$err = $e;
		}
		if ( ! $out && $err ) {
			throw new IV_Error( 'La recherche ne répond pas. Vous pouvez saisir le support à la main.' );
		}
		return $out;
	}

	/** Recherche chez Alpha Vantage, à la demande : elle consomme un appel du jour. */
	public static function search_av( string $q ): array {
		$out = array();
		foreach ( (array) ( self::av( array( 'function' => 'SYMBOL_SEARCH', 'keywords' => trim( $q ) ) )['bestMatches'] ?? array() ) as $r ) {
			$out[] = array( 'name' => (string) $r['2. name'], 'class' => 'ETF' === $r['3. type'] ? 'etf' : ( 'Equity' === $r['3. type'] ? 'action' : 'fonds' ), 'provider' => 'alphavantage', 'symbol' => (string) $r['1. symbol'], 'ticker' => strtok( (string) $r['1. symbol'], '.' ), 'currency' => strtoupper( (string) $r['8. currency'] ), 'place' => (string) $r['4. region'] );
		}
		return $out;
	}
}
