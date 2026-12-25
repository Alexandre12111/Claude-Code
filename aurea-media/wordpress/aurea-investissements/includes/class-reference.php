<?php
/**
 * Repères des supports courants : frais annuels, pays, secteurs, dividendes. Google Sheets ne donne pas ces informations
 * (ses attributs de fonds ne fonctionnent pas), elles sont donc livrées avec l'extension et datées. Tout ce qui en découle
 * est présenté comme une estimation, et chaque valeur se corrige dans la fiche du support.
 *
 * Sources : fiches d'indice MSCI (30/11/2026), State Street pour le S&P 500 (24/12/2026), justETF (fin 10/2026),
 * calendriers de dividendes 2026 des sociétés. Les poids sont en pourcentage.
 */
defined( 'ABSPATH' ) || exit;

class IV_Reference {

	const DATE = '2026-12';

	const SECTORS = array( 'tech' => 'Technologie', 'fin' => 'Finance', 'ind' => 'Industrie', 'sante' => 'Santé', 'cyc' => 'Consommation et luxe', 'base' => 'Alimentation et quotidien', 'com' => 'Communication et médias', 'nrj' => 'Énergie', 'mat' => 'Matériaux', 'util' => 'Eau, gaz, électricité', 'immo' => 'Immobilier coté', 'or' => 'Or', 'xx' => 'Autres secteurs' );

	const COUNTRIES = array( 'us' => 'États Unis', 'fr' => 'France', 'de' => 'Allemagne', 'nl' => 'Pays Bas', 'gb' => 'Royaume Uni', 'ch' => 'Suisse', 'es' => 'Espagne', 'it' => 'Italie', 'be' => 'Belgique', 'se' => 'Suède', 'dk' => 'Danemark', 'ie' => 'Irlande', 'lu' => 'Luxembourg',
		'jp' => 'Japon', 'ca' => 'Canada', 'cn' => 'Chine', 'tw' => 'Taïwan', 'kr' => 'Corée du Sud', 'in' => 'Inde', 'br' => 'Brésil', 'au' => 'Australie', 'xx' => 'Autres pays' );

	/** Indice => nom, pays, secteurs. */
	const INDEXES = array(
		'world'   => array( 'MSCI World', array( 'us' => 72.85, 'jp' => 5.67, 'gb' => 3.52, 'ca' => 3.42, 'ch' => 2.37, 'xx' => 12.17 ), array( 'tech' => 27.78, 'fin' => 16.48, 'ind' => 10.92, 'sante' => 10.43, 'cyc' => 9.35, 'com' => 7.75, 'base' => 5.61, 'nrj' => 4.19, 'mat' => 3.2, 'util' => 2.61, 'immo' => 1.66 ) ),
		'acwi'    => array( 'MSCI ACWI (monde et émergents)', array( 'us' => 64.66, 'jp' => 5.03, 'gb' => 3.12, 'tw' => 3.06, 'ca' => 3.04, 'xx' => 21.09 ), array( 'tech' => 29.06, 'fin' => 17.07, 'ind' => 10.4, 'sante' => 9.61, 'cyc' => 9.2, 'com' => 7.57, 'base' => 5.32, 'nrj' => 4.14, 'mat' => 3.48, 'util' => 2.55, 'immo' => 1.6 ) ),
		'sp500'   => array( 'S&P 500', array( 'us' => 97.33, 'ie' => 1.21, 'xx' => 1.46 ), array( 'tech' => 35.23, 'fin' => 12.3, 'sante' => 10.27, 'cyc' => 9.75, 'com' => 9.61, 'ind' => 8.4, 'base' => 5.09, 'nrj' => 3.6, 'util' => 2.14, 'immo' => 1.93, 'mat' => 1.68 ) ),
		'nasdaq'  => array( 'Nasdaq 100', array( 'us' => 94.64, 'gb' => 1.69, 'nl' => 1.3, 'ca' => 1.06, 'xx' => 1.31 ), array( 'tech' => 64.52, 'base' => 11.93, 'sante' => 4.81, 'cyc' => 3.86, 'xx' => 14.88 ) ),
		'russell' => array( 'Russell 2000', array( 'us' => 94.93, 'xx' => 5.07 ), array( 'fin' => 26.13, 'sante' => 21.0, 'tech' => 12.48, 'ind' => 9.77, 'xx' => 30.62 ) ),
		'em'      => array( 'MSCI Marchés émergents', array( 'tw' => 27.2, 'cn' => 20.28, 'kr' => 18.14, 'in' => 13.87, 'br' => 4.09, 'xx' => 16.42 ), array( 'tech' => 39.14, 'fin' => 21.7, 'cyc' => 8.05, 'ind' => 6.26, 'com' => 6.09, 'mat' => 5.72, 'nrj' => 3.68, 'sante' => 3.09, 'base' => 3.06, 'util' => 2.05, 'immo' => 1.15 ) ),
		'emasia'  => array( 'MSCI Asie émergente', array( 'tw' => 34.67, 'kr' => 23.6, 'cn' => 21.58, 'in' => 14.04, 'xx' => 6.11 ), array( 'tech' => 53.48, 'fin' => 17.36, 'ind' => 5.62, 'base' => 5.04, 'xx' => 18.5 ) ),
		'china'   => array( 'MSCI Chine', array( 'cn' => 100 ), array( 'cyc' => 23.03, 'fin' => 22.95, 'com' => 16.4, 'tech' => 10.2, 'sante' => 6.32, 'ind' => 5.49, 'mat' => 4.81, 'nrj' => 3.73, 'base' => 3.35, 'util' => 2.09, 'immo' => 1.62 ) ),
		'india'   => array( 'MSCI Inde', array( 'in' => 100 ), array() ),
		'europe'  => array( 'MSCI Europe', array( 'gb' => 22.94, 'ch' => 15.42, 'fr' => 14.89, 'de' => 13.51, 'nl' => 7.93, 'xx' => 25.3 ), array( 'fin' => 24.5, 'ind' => 17.75, 'sante' => 14.51, 'base' => 9.38, 'tech' => 7.97, 'cyc' => 6.14, 'nrj' => 5.45, 'mat' => 5.34, 'util' => 5.15, 'com' => 3.24, 'immo' => 0.56 ) ),
		'emu'     => array( 'MSCI zone euro', array( 'fr' => 28.4, 'de' => 25.76, 'nl' => 15.12, 'es' => 11.71, 'it' => 9.21, 'xx' => 9.79 ), array( 'fin' => 26.6, 'ind' => 18.93, 'tech' => 13.84, 'cyc' => 7.76, 'util' => 7.38, 'sante' => 6.97, 'base' => 6.18, 'mat' => 4.39, 'nrj' => 4.14, 'com' => 3.24, 'immo' => 0.57 ) ),
		'euro50'  => array( 'EURO STOXX 50', array( 'de' => 29.68, 'fr' => 29.31, 'nl' => 17.59, 'es' => 10.69, 'xx' => 12.73 ), array( 'fin' => 26.23, 'ind' => 18.55, 'tech' => 17.06, 'cyc' => 8.71, 'xx' => 29.45 ) ),
		'stoxx'   => array( 'STOXX Europe 600', array( 'gb' => 22.46, 'ch' => 15.29, 'fr' => 13.14, 'de' => 12.83, 'xx' => 36.28 ), array( 'fin' => 25.72, 'ind' => 15.53, 'sante' => 12.45, 'tech' => 9.77, 'xx' => 36.53 ) ),
		'cac'     => array( 'CAC 40', array( 'fr' => 88.85, 'nl' => 7.82, 'lu' => 1.88, 'ch' => 1.45 ), array( 'ind' => 26.58, 'cyc' => 13.87, 'fin' => 13.85, 'nrj' => 9.92, 'xx' => 35.78 ) ),
		'dax'     => array( 'DAX', array( 'de' => 91.91, 'nl' => 6.92, 'xx' => 1.17 ), array( 'ind' => 33.42, 'fin' => 22.62, 'tech' => 16.05, 'sante' => 5.8, 'xx' => 22.11 ) ),
		'topix'   => array( 'Actions japonaises', array( 'jp' => 100 ), array( 'tech' => 21.05, 'fin' => 19.82, 'ind' => 19.3, 'cyc' => 9.33, 'xx' => 30.5 ) ),
		'ibex'    => array( 'IBEX 35', array( 'es' => 100 ), array() ),
		'mib'     => array( 'FTSE MIB', array( 'it' => 100 ), array() ),
		'immo'    => array( 'Immobilier coté européen', array( 'gb' => 32.88, 'fr' => 14.86, 'ch' => 13.91, 'se' => 12.8, 'xx' => 25.55 ), array( 'immo' => 100 ) ),
		'oblig'   => array( "Obligations d'État en euros", array(), array() ),
		'or'      => array( 'Or', array(), array( 'or' => 100 ) ),
	);

	/** Fonds cotés : code => indice, frais annuels en %, éligible au PEA, nom court. */
	const ETFS = array(
		'DCAM' => array( 'world', 0.20, 1, 'Amundi PEA Monde' ), 'WPEA' => array( 'world', 0.20, 1, 'iShares MSCI World Swap PEA' ), 'IWDA' => array( 'world', 0.20, 0 ), 'SWDA' => array( 'world', 0.20, 0 ), 'EUNL' => array( 'world', 0.20, 0 ), 'CW8' => array( 'world', 0.38, 1 ), 'CW8U' => array( 'world', 0.38, 1 ), 'EWLD' => array( 'world', 0.38, 1 ), 'MWRD' => array( 'world', 0.38, 1 ),
		'PSP5' => array( 'sp500', 0.12, 1, 'Amundi PEA S&P 500' ), 'ESE' => array( 'sp500', 0.14, 1 ), 'PE500' => array( 'sp500', 0.25, 1 ), 'CU2' => array( 'sp500', 0.35, 1 ), 'PUST' => array( 'nasdaq', 0.30, 1, 'Amundi PEA Nasdaq 100' ), 'PANX' => array( 'nasdaq', 0.30, 1 ), 'LQQ' => array( 'nasdaq', 0.60, 1 ), 'CL2' => array( 'sp500', 0.35, 1 ), 'RS2K' => array( 'russell', 0.35, 1 ),
		'MPEA' => array( 'em', 0.15, 1, 'iShares MSCI Emerging Markets PEA' ), 'PAEEM' => array( 'em', 0.30, 1 ), 'PLEM' => array( 'em', 0.55, 1 ), 'PAASI' => array( 'emasia', 0.30, 1, 'Amundi PEA Asie Émergente' ), 'PAEJ' => array( 'emasia', 0.60, 1 ), 'PASI' => array( 'china', 0.55, 1 ), 'PINR' => array( 'india', 0.85, 1 ), 'PTPXE' => array( 'topix', 0.20, 1 ), 'PTPXH' => array( 'topix', 0.20, 1 ),
		'PCEU' => array( 'europe', 0.15, 1 ), 'CEUU' => array( 'emu', 0.12, 1 ), 'EESG' => array( 'europe', 0.18, 1 ), 'ETZ' => array( 'stoxx', 0.19, 1 ), 'MSE' => array( 'euro50', 0.20, 1 ), 'C50' => array( 'euro50', 0.09, 1, 'Amundi EURO STOXX 50' ), 'CSX5' => array( 'euro50', 0.10, 1 ), 'CG1' => array( 'dax', 0.10, 1 ), 'C40' => array( 'cac', 0.25, 1 ), 'CAC' => array( 'cac', 0.25, 1 ), 'E40' => array( 'cac', 0.25, 1 ),
		'CS1' => array( 'ibex', 0.30, 1 ), 'FMI' => array( 'mib', 0.35, 1 ), 'MIB' => array( 'mib', 0.35, 1 ), 'CSMIB' => array( 'mib', 0.33, 1 ), 'PMEH' => array( 'immo', 0.40, 1 ), 'OBLI' => array( 'oblig', 0.25, 1 ), 'SGLN' => array( 'or', 0.12, 0 ), 'BX4' => array( null, 0.60, 1 ),
		'EUDV' => array( null, 0.30, 0 ), 'SEL' => array( null, 0.30, 1 ), 'CD8' => array( null, 0.30, 1 ), 'MMS' => array( null, 0.40, 1 ), 'EPAB' => array( null, 0.20, 1 ), 'MINV' => array( null, 0.23, 0 ), 'ZPRX' => array( null, 0.30, 0 ), 'GRE' => array( null, 0.45, 1 ),
	);

	/** Indice reconnu dans le nom d'un fonds, quand son code n'est pas dans la liste. */
	const NAMES = array( 'acwi' => 'ACWI|ALL ?COUNTRY|ALL ?WORLD', 'world' => 'MSCI ?WORLD|MSCI ?MONDE|PEA MONDE', 'sp500' => 'S&?P ?500', 'nasdaq' => 'NASDAQ', 'russell' => 'RUSSELL ?2000', 'emasia' => 'EMERGING ASIA|ASIE EMERGENTE', 'em' => 'EMERGENT|EMERGING', 'china' => 'CHINE|CHINA', 'india' => 'INDE|INDIA', 'topix' => 'JAPON|JAPAN|TOPIX', 'euro50' => 'EURO ?STOXX ?50', 'stoxx' => 'STOXX ?(EUROPE ?)?600', 'cac' => 'CAC ?40', 'dax' => 'DAX', 'europe' => 'EUROPE', 'or' => 'GOLD|\\bOR\\b' );

	/**
	 * Actions de Paris : code => nom, secteur, pays, dividendes versés en 2026 (mois => montant par action).
	 * L'estimation suppose les mêmes montants, aux mêmes mois, l'année suivante. null : dividende non connu ici.
	 */
	const PARIS = array(
		'AC' => array( 'Accor', 'cyc', 'fr', array( 6 => 1.35 ) ), 'AI' => array( 'Air Liquide', 'mat', 'fr', array( 5 => 3.70 ) ), 'AIR' => array( 'Airbus', 'ind', 'fr', array( 4 => 3.20 ) ), 'CS' => array( 'AXA', 'fin', 'fr', array( 5 => 2.32 ) ), 'BNP' => array( 'BNP Paribas', 'fin', 'fr', array( 5 => 2.57, 9 => 3.23 ) ),
		'EN' => array( 'Bouygues', 'ind', 'fr', array( 4 => 2.10 ) ), 'BVI' => array( 'Bureau Veritas', 'ind', 'fr', array( 5 => 0.92 ) ), 'CAP' => array( 'Capgemini', 'tech', 'fr', array( 6 => 3.40 ) ), 'CA' => array( 'Carrefour', 'base', 'fr', null ), 'ACA' => array( 'Crédit Agricole', 'fin', 'fr', array( 5 => 1.13, 10 => 0.57 ) ),
		'BN' => array( 'Danone', 'base', 'fr', array( 5 => 2.25 ) ), 'DSY' => array( 'Dassault Systèmes', 'tech', 'fr', array( 5 => 0.27 ) ), 'FGR' => array( 'Eiffage', 'ind', 'fr', array( 5 => 4.80 ) ), 'ENGI' => array( 'Engie', 'util', 'fr', array( 4 => 1.35 ) ), 'EL' => array( 'EssilorLuxottica', 'sante', 'fr', array( 5 => 4.00 ) ),
		'ERF' => array( 'Eurofins', 'sante', 'lu', array( 4 => 0.72 ) ), 'ENX' => array( 'Euronext', 'fin', 'nl', array( 5 => 3.18 ) ), 'RMS' => array( 'Hermès', 'cyc', 'fr', array( 2 => 5.00, 4 => 13.00 ) ), 'KER' => array( 'Kering', 'cyc', 'fr', array( 1 => 1.25, 6 => 1.75 ) ), 'OR' => array( "L'Oréal", 'base', 'fr', array( 5 => 7.20 ) ),
		'LR' => array( 'Legrand', 'ind', 'fr', array( 6 => 2.38 ) ), 'MC' => array( 'LVMH', 'cyc', 'fr', array( 4 => 7.50, 12 => 5.50 ) ), 'ML' => array( 'Michelin', 'cyc', 'fr', array( 5 => 1.38 ) ), 'ORA' => array( 'Orange', 'com', 'fr', array( 6 => 0.45, 12 => 0.30 ) ), 'RI' => array( 'Pernod Ricard', 'base', 'fr', array( 7 => 2.35, 12 => 2.35 ) ),
		'PUB' => array( 'Publicis', 'com', 'fr', array( 7 => 3.75 ) ), 'RNO' => array( 'Renault', 'cyc', 'fr', array( 5 => 2.20 ) ), 'SAF' => array( 'Safran', 'ind', 'fr', array( 5 => 3.35 ) ), 'SGO' => array( 'Saint Gobain', 'ind', 'fr', array( 6 => 2.30 ) ), 'SAN' => array( 'Sanofi', 'sante', 'fr', array( 5 => 4.12 ) ),
		'SU' => array( 'Schneider Electric', 'ind', 'fr', array( 5 => 4.20 ) ), 'GLE' => array( 'Société Générale', 'fin', 'fr', array( 6 => 1.00, 10 => 0.751 ) ), 'STLAP' => array( 'Stellantis', 'cyc', 'nl', array() ), 'STMPA' => array( 'STMicroelectronics', 'tech', 'ch', null ), 'HO' => array( 'Thales', 'ind', 'fr', array( 5 => 2.95, 12 => 1.05 ) ),
		'TTE' => array( 'TotalEnergies', 'nrj', 'fr', array( 1 => 0.90, 4 => 0.85, 7 => 0.85, 10 => 0.90 ) ), 'URW' => array( 'Unibail', 'immo', 'fr', array( 5 => 4.50 ) ), 'VIE' => array( 'Veolia', 'util', 'fr', array( 5 => 1.50 ) ), 'DG' => array( 'Vinci', 'ind', 'fr', array( 4 => 3.95, 10 => 1.10 ) ),
		'ATE' => array( 'Alten', 'tech', 'fr', array( 6 => 1.50 ) ), 'AMUN' => array( 'Amundi', 'fin', 'fr', array( 6 => 4.25 ) ), 'APAM' => array( 'Aperam', 'mat', 'lu', array( 3 => 0.50, 6 => 0.50, 9 => 0.50, 12 => 0.50 ) ), 'AKE' => array( 'Arkema', 'mat', 'fr', array( 5 => 3.60 ) ), 'BB' => array( 'Bic', 'ind', 'fr', array( 6 => 2.40 ) ),
		'BOL' => array( 'Bolloré', 'com', 'fr', array( 6 => 0.08 ) ), 'CARM' => array( 'Carmila', 'immo', 'fr', array( 5 => 1.36 ) ), 'COFA' => array( 'Coface', 'fin', 'fr', array( 5 => 1.25 ) ), 'COV' => array( 'Covivio', 'immo', 'fr', array( 3 => 1.50, 7 => 2.25 ) ), 'DBG' => array( 'Derichebourg', 'ind', 'fr', array( 2 => 0.13 ) ),
		'EDEN' => array( 'Edenred', 'fin', 'fr', array( 6 => 1.33 ) ), 'RF' => array( 'Eurazeo', 'fin', 'fr', array( 5 => 2.92 ) ), 'FDJU' => array( 'FDJ United', 'cyc', 'fr', array( 4 => 2.10 ) ), 'GFC' => array( 'Gecina', 'immo', 'fr', array( 3 => 2.75, 7 => 2.75 ) ), 'GET' => array( 'Getlink', 'ind', 'fr', array( 6 => 0.80 ) ),
		'GTT' => array( 'GTT', 'nrj', 'fr', array( 6 => 4.94, 12 => 4.30 ) ), 'ICAD' => array( 'Icade', 'immo', 'fr', array( 6 => 1.92 ) ), 'NK' => array( 'Imerys', 'mat', 'fr', array( 5 => 0.75 ) ), 'IPN' => array( 'Ipsen', 'sante', 'fr', array( 6 => 1.60 ) ), 'MMT' => array( 'M6', 'com', 'fr', array( 5 => 1.25 ) ),
		'MAU' => array( 'Maurel et Prom', 'nrj', 'fr', array( 8 => 0.38 ) ), 'MERY' => array( 'Mercialys', 'immo', 'fr', array( 5 => 1.00 ) ), 'MRN' => array( 'Mersen', 'ind', 'fr', array( 7 => 0.90 ) ), 'NEX' => array( 'Nexans', 'ind', 'fr', array( 5 => 2.90 ) ), 'OPM' => array( 'OPmobility', 'cyc', 'fr', array( 4 => 0.49 ) ),
		'PLX' => array( 'Pluxee', 'fin', 'fr', array( 12 => 0.65 ) ), 'RXL' => array( 'Rexel', 'ind', 'fr', array( 5 => 1.20 ) ), 'RUI' => array( 'Rubis', 'util', 'fr', null ), 'SCR' => array( 'SCOR', 'fin', 'fr', array( 5 => 1.90 ) ), 'SK' => array( 'SEB', 'cyc', 'fr', array( 5 => 2.80 ) ), 'SW' => array( 'Sodexo', 'cyc', 'fr', array( 12 => 1.74 ) ),
		'SOP' => array( 'Sopra Steria', 'tech', 'fr', array( 6 => 5.30 ) ), 'SPIE' => array( 'SPIE', 'ind', 'fr', array( 5 => 0.78, 9 => 0.32 ) ), 'TEP' => array( 'Teleperformance', 'ind', 'fr', array( 5 => 4.50 ) ), 'TE' => array( 'Technip Energies', 'nrj', 'fr', array( 5 => 1.00 ) ), 'TRI' => array( 'Trigano', 'cyc', 'fr', array( 4 => 2.10, 10 => 2.40 ) ),
		'VK' => array( 'Vallourec', 'nrj', 'fr', array( 8 => 2.05 ) ), 'FR' => array( 'Valeo', 'cyc', 'fr', array( 5 => 0.44 ) ), 'VCT' => array( 'Vicat', 'mat', 'fr', array( 5 => 2.00 ) ), 'VIRP' => array( 'Virbac', 'sante', 'fr', array( 7 => 1.45 ) ), 'VIV' => array( 'Vivendi', 'com', 'fr', array( 4 => 0.04 ) ), 'VU' => array( 'Vusion', 'tech', 'fr', array( 6 => 0.90 ) ),
		'MF' => array( 'Wendel', 'fin', 'fr', null ), 'MT' => array( 'ArcelorMittal', 'mat', 'lu', null ), 'CDI' => array( 'Christian Dior', 'cyc', 'fr', null ),
	);

	/** Autres grandes valeurs : code => nom, secteur, pays, dividendes dans la devise du titre (absents s'ils ne sont pas connus ici). */
	const WORLD = array(
		'AAPL' => array( 'Apple', 'tech', 'us' ), 'MSFT' => array( 'Microsoft', 'tech', 'us' ), 'NVDA' => array( 'NVIDIA', 'tech', 'us' ), 'AMZN' => array( 'Amazon', 'cyc', 'us' ), 'GOOGL' => array( 'Alphabet', 'com', 'us' ), 'GOOG' => array( 'Alphabet', 'com', 'us' ), 'META' => array( 'Meta Platforms', 'com', 'us' ), 'TSLA' => array( 'Tesla', 'cyc', 'us' ),
		'AMD' => array( 'AMD', 'tech', 'us' ), 'NFLX' => array( 'Netflix', 'com', 'us' ), 'KO' => array( 'Coca Cola', 'base', 'us', array( 4 => 0.53, 7 => 0.53, 10 => 0.53, 12 => 0.53 ) ), 'PEP' => array( 'PepsiCo', 'base', 'us' ), 'JNJ' => array( 'Johnson & Johnson', 'sante', 'us' ), 'PG' => array( 'Procter & Gamble', 'base', 'us' ),
		'V' => array( 'Visa', 'fin', 'us' ), 'MA' => array( 'Mastercard', 'fin', 'us' ), 'JPM' => array( 'JPMorgan', 'fin', 'us' ), 'BAC' => array( 'Bank of America', 'fin', 'us' ), 'GS' => array( 'Goldman Sachs', 'fin', 'us' ), 'DIS' => array( 'Disney', 'com', 'us' ), 'MCD' => array( "McDonald's", 'cyc', 'us' ), 'NKE' => array( 'Nike', 'cyc', 'us' ),
		'ORCL' => array( 'Oracle', 'tech', 'us', array( 1 => 0.50, 4 => 0.50, 7 => 0.50, 10 => 0.50 ) ), 'INTC' => array( 'Intel', 'tech', 'us' ), 'PLTR' => array( 'Palantir', 'tech', 'us' ), 'COIN' => array( 'Coinbase', 'fin', 'us' ), 'AVGO' => array( 'Broadcom', 'tech', 'us' ), 'COST' => array( 'Costco', 'base', 'us' ), 'WMT' => array( 'Walmart', 'base', 'us' ),
		'XOM' => array( 'Exxon Mobil', 'nrj', 'us' ), 'CVX' => array( 'Chevron', 'nrj', 'us' ), 'PFE' => array( 'Pfizer', 'sante', 'us' ), 'LLY' => array( 'Eli Lilly', 'sante', 'us' ), 'UNH' => array( 'UnitedHealth', 'sante', 'us' ), 'HD' => array( 'Home Depot', 'cyc', 'us' ), 'BA' => array( 'Boeing', 'ind', 'us' ), 'CRM' => array( 'Salesforce', 'tech', 'us' ),
		'ADBE' => array( 'Adobe', 'tech', 'us' ), 'PYPL' => array( 'PayPal', 'fin', 'us' ), 'UBER' => array( 'Uber', 'ind', 'us' ), 'ABNB' => array( 'Airbnb', 'cyc', 'us' ), 'SBUX' => array( 'Starbucks', 'cyc', 'us' ), 'IBM' => array( 'IBM', 'tech', 'us' ), 'QCOM' => array( 'Qualcomm', 'tech', 'us' ), 'CAT' => array( 'Caterpillar', 'ind', 'us' ), 'TSM' => array( 'TSMC', 'tech', 'tw' ),
		'ASML' => array( 'ASML', 'tech', 'nl' ), 'SAP' => array( 'SAP', 'tech', 'de' ), 'SIE' => array( 'Siemens', 'ind', 'de' ), 'ALV' => array( 'Allianz', 'fin', 'de' ), 'BMW' => array( 'BMW', 'cyc', 'de' ), 'VOW3' => array( 'Volkswagen', 'cyc', 'de' ), 'MBG' => array( 'Mercedes', 'cyc', 'de' ), 'ADS' => array( 'Adidas', 'cyc', 'de' ), 'NESN' => array( 'Nestlé', 'base', 'ch' ),
		'NOVN' => array( 'Novartis', 'sante', 'ch' ), 'NOVO' => array( 'Novo Nordisk', 'sante', 'dk' ), 'SHEL' => array( 'Shell', 'nrj', 'gb' ), 'AZN' => array( 'AstraZeneca', 'sante', 'gb' ), 'RACE' => array( 'Ferrari', 'cyc', 'it' ), 'IBE' => array( 'Iberdrola', 'util', 'es' ), 'ITX' => array( 'Inditex', 'cyc', 'es' ), 'BABA' => array( 'Alibaba', 'cyc', 'cn' ), 'SOLB' => array( 'Solvay', 'mat', 'be', array( 1 => 0.97, 5 => 1.46 ) ),
	);

	private static function norm( string $s ): string {
		return strtoupper( remove_accents( $s ) );
	}

	/** @return array [ code court, place ] : place « PA » pour Paris, « US » pour New York, « XX » pour une autre, vide si inconnue. */
	private static function place( array $a ): array {
		$s = strtoupper( trim( $a['symbol'] ?: $a['ticker'] ) );
		if ( preg_match( '/^([A-Z]+):([\w.-]+)$/', $s, $m ) ) {
			return array( $m[2], 'EPA' === $m[1] ? 'PA' : ( in_array( $m[1], array( 'NASDAQ', 'NYSE', 'NYSEARCA', 'NYSEAMERICAN', 'BATS' ), true ) ? 'US' : 'XX' ) );
		}
		if ( preg_match( '/^([\w-]+)\.([A-Z]+)$/', $s, $m ) ) {
			return array( $m[1], in_array( $m[2], array( 'PA', 'PAR' ), true ) ? 'PA' : ( in_array( $m[2], array( 'A', 'B' ), true ) ? 'US' : 'XX' ) );
		}
		return array( preg_replace( '/^.*:/', '', strtoupper( $a['ticker'] ?: $s ) ), 'USD' === $a['currency'] ? 'US' : '' );
	}

	private static function by_name( string $name, array $list ): ?string {
		$n = self::norm( $name );
		foreach ( $list as $k => $x ) {
			if ( mb_strlen( $x[0] ) >= 4 && preg_match( '/\b' . preg_quote( self::norm( $x[0] ), '/' ) . '\b/', $n ) ) {
				return (string) $k;
			}
		}
		return null;
	}

	private static function stock( array $x, string $how ): array {
		return array( 'kind' => 'action', 'fee' => 0.0, 'countries' => array( $x[2] => 100 ), 'sectors' => array( $x[1] => 100 ), 'divs' => $x[3] ?? null, 'cur' => 'us' === $x[2] ? 'USD' : 'EUR', 'how' => $how );
	}

	/** Repères d'un support, avant corrections. Champs inconnus : null ou vide. */
	public static function find( array $a ): array {
		$out = array( 'kind' => $a['class'], 'label' => null, 'fee' => null, 'countries' => array(), 'sectors' => array(), 'divs' => null, 'cur' => $a['currency'], 'how' => '' );
		if ( 'crypto' === $a['class'] ) {
			return array( 'fee' => 0.0, 'divs' => array() ) + $out;
		}
		list( $t, $place ) = self::place( $a );
		if ( 'action' === $a['class'] ) {
			if ( in_array( $place, array( 'PA', '' ), true ) && isset( self::PARIS[ $t ] ) ) {
				return self::stock( self::PARIS[ $t ], 'code' ) + $out;
			}
			if ( 'PA' !== $place && isset( self::WORLD[ $t ] ) ) {
				return self::stock( self::WORLD[ $t ], 'code' ) + $out;
			}
			foreach ( array( self::PARIS, self::WORLD ) as $l ) {
				if ( $k = self::by_name( $a['name'], $l ) ) {
					return self::stock( $l[ $k ], 'nom' ) + $out;
				}
			}
			return array( 'fee' => 0.0, 'countries' => 'PA' === $place ? array( 'fr' => 100 ) : ( 'US' === $place ? array( 'us' => 100 ) : array() ), 'how' => $place ? 'place' : '' ) + $out;
		}
		if ( ! in_array( $a['class'], array( 'etf', 'fonds' ), true ) ) {
			return $out;
		}
		$index = null;
		if ( isset( self::ETFS[ $t ] ) ) {
			$e          = self::ETFS[ $t ];
			$index      = $e[0];
			$out['fee'] = (float) $e[1];
			$out['how'] = 'code';
		} else {
			foreach ( self::NAMES as $k => $re ) {
				if ( preg_match( "/$re/", self::norm( $a['name'] ) ) ) {
					$index      = $k;
					$out['how'] = 'nom';
					break;
				}
			}
		}
		if ( $index ) {
			list( $out['label'], $out['countries'], $out['sectors'] ) = self::INDEXES[ $index ];
			foreach ( self::ETFS as $k => $e ) { // le moins cher du même indice, utilisable dans un PEA
				if ( $e[0] === $index && $e[2] && ! empty( $e[3] ) && null !== $out['fee'] && $e[1] < $out['fee'] - 0.04 && ! in_array( $t, array( 'LQQ', 'CL2' ), true ) && ( empty( $out['alt'] ) || $e[1] < $out['alt']['fee'] ) ) {
					$out['alt'] = array( 'ticker' => $k, 'name' => $e[3], 'fee' => (float) $e[1] );
				}
			}
		}
		return $out;
	}

	/** @return array Repères de chaque support, corrections de l'utilisateur comprises : id => fiche. */
	public static function all( array $assets, array $fix ): array {
		$out = array();
		foreach ( $assets as $a ) {
			if ( ! empty( $a['watch'] ) ) {
				continue;
			}
			$r         = self::find( $a );
			$r['auto'] = array( 'fee' => $r['fee'], 'country' => 1 === count( $r['countries'] ) ? array_key_first( $r['countries'] ) : '', 'sector' => 1 === count( $r['sectors'] ) ? array_key_first( $r['sectors'] ) : '', 'divs' => $r['divs'], 'cur' => $r['cur'] );
			$f         = (array) ( $fix[ $a['id'] ] ?? array() );
			if ( isset( $f['fee'] ) ) {
				$r['fee'] = (float) $f['fee'];
			}
			if ( ! empty( $f['country'] ) ) {
				$r['countries'] = array( $f['country'] => 100 );
			}
			if ( ! empty( $f['sector'] ) ) {
				$r['sectors'] = array( $f['sector'] => 100 );
			}
			if ( isset( $f['divs'] ) ) {
				$r['divs'] = (array) $f['divs'];
				$r['cur']  = $a['currency'];
			}
			$r['mine']      = array_keys( $f );
			$r['countries'] = (object) $r['countries'];
			$r['sectors']   = (object) $r['sectors'];
			$r['divs']      = null === $r['divs'] ? null : (object) $r['divs'];
			$r['auto']['divs'] = null === $r['auto']['divs'] ? null : (object) $r['auto']['divs'];
			$out[ $a['id'] ] = $r;
		}
		return $out;
	}

	/** Corrections envoyées par la fiche d'un support : un champ vide revient au repère automatique. */
	public static function clean( array $d ): array {
		$f = array();
		if ( isset( $d['fee'] ) && '' !== $d['fee'] && null !== $d['fee'] ) {
			$f['fee'] = IV_Store::pct( $d['fee'], 'Frais annuels', 0, 10 );
		}
		foreach ( array( 'country' => self::COUNTRIES, 'sector' => self::SECTORS ) as $k => $l ) {
			if ( ! empty( $d[ $k ] ) && isset( $l[ $d[ $k ] ] ) ) {
				$f[ $k ] = (string) $d[ $k ];
			}
		}
		if ( isset( $d['div'] ) && '' !== $d['div'] && null !== $d['div'] ) { // montant d'une année, réparti sur les mois choisis
			if ( ! is_numeric( $d['div'] ) || $d['div'] < 0 || $d['div'] > 1e6 ) {
				throw new IV_Error( 'Dividende par action : nombre incorrect.' );
			}
			$m = array_values( array_unique( array_filter( array_map( 'intval', (array) ( $d['months'] ?? array() ) ), function ( $x ) { return $x >= 1 && $x <= 12; } ) ) );
			if ( $d['div'] > 0 && ! $m ) {
				throw new IV_Error( 'Choisissez au moins un mois de versement.' );
			}
			$f['divs'] = $d['div'] > 0 ? array_fill_keys( $m, round( $d['div'] / count( $m ), 6 ) ) : array();
		}
		return $f;
	}

	/** Corrections relues d'une sauvegarde : seules les valeurs plausibles sont gardées. */
	public static function checked( array $f ): array {
		$out = array();
		if ( isset( $f['fee'] ) && is_numeric( $f['fee'] ) && $f['fee'] >= 0 && $f['fee'] <= 10 ) {
			$out['fee'] = (float) $f['fee'];
		}
		foreach ( array( 'country' => self::COUNTRIES, 'sector' => self::SECTORS ) as $k => $l ) {
			if ( is_string( $f[ $k ] ?? null ) && isset( $l[ $f[ $k ] ] ) ) {
				$out[ $k ] = $f[ $k ];
			}
		}
		if ( isset( $f['divs'] ) ) {
			$out['divs'] = array_filter( array_map( 'floatval', array_filter( (array) $f['divs'], 'is_numeric' ) ), function ( $v, $m ) { return $v > 0 && $m >= 1 && $m <= 12; }, ARRAY_FILTER_USE_BOTH );
		}
		return $out;
	}
}
