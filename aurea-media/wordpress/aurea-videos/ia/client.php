<?php
/**
 * Appels à Claude avec le SDK officiel d'Anthropic. Fichier chargé seulement au moment d'une analyse, et seulement avec PHP 8.1 ou plus.
 * La réponse est lue au fil de l'eau : l'hébergeur ne coupe pas une analyse un peu longue.
 */
defined( 'ABSPATH' ) || exit;
require_once __DIR__ . '/vendor/autoload.php';

use Anthropic\Core\Exceptions as E;
use Anthropic\Lib\Streaming\MessageAccumulator;

final class AV_Claude {

	const MODEL = 'claude-opus-5-6';
	/** Dollars par million de jetons lus, puis écrits. */
	const PRIX = array( 4.0, 20.0 );

	private static function client( string $key ): \Anthropic\Client {
		// AV_ANTHROPIC_BASE_URL : réservé aux essais (service simulé).
		return new \Anthropic\Client( apiKey: $key, baseUrl: defined( 'AV_ANTHROPIC_BASE_URL' ) ? AV_ANTHROPIC_BASE_URL : null, requestOptions: array( 'timeout' => 280.0, 'streamIdleTimeout' => 120.0, 'maxRetries' => 2 ) );
	}

	/** Messages compris par une personne qui n'est pas développeuse. */
	private static function dire( \Throwable $e ): AV_Error {
		$m = $e->getMessage();
		if ( $e instanceof E\AuthenticationException || $e instanceof E\PermissionDeniedException ) {
			return new AV_Error( 'La clé Claude est refusée : il faut en coller une nouvelle dans les Réglages.', 401 );
		}
		if ( $e instanceof E\PaymentRequiredException || false !== stripos( $m, 'credit balance' ) ) {
			return new AV_Error( 'Votre compte Claude pour les développeurs n\'a plus de crédit. Rechargez le sur platform.claude.com, puis reprenez.', 402 );
		}
		if ( $e instanceof E\RateLimitException ) {
			return new AV_Error( 'Claude demande de patienter une minute. L\'analyse reprendra où elle s\'est arrêtée.', 429 );
		}
		if ( $e instanceof E\APIConnectionException ) {
			return new AV_Error( 'Claude est injoignable pour le moment.' );
		}
		error_log( 'Aurea Vidéos, Claude : ' . $m ); // phpcs:ignore
		return new AV_Error( $e instanceof E\BadRequestException ? 'Claude a refusé cette demande.' : 'Claude ne répond pas pour le moment.' );
	}

	/** Essaie une clé sans rien dépenser. */
	public static function essayer( string $key ): void {
		try {
			self::client( $key )->models->list( limit: 1 );
		} catch ( \Throwable $e ) {
			throw self::dire( $e );
		}
	}

	/**
	 * Une question, une réponse dans la forme demandée.
	 *
	 * @return array{0:array,1:float} la réponse et son coût estimé en dollars
	 */
	public static function demander( string $key, string $system, array $content, array $schema, string $effort, callable $tick ): array {
		$cost = 0.0;
		for ( $i = 0; $i < 2; $i++ ) { // une réponse qui sort de la forme demandée est redemandée une fois
			try {
				$s = self::client( $key )->beta->messages->createStream(
					model: self::MODEL,
					maxTokens: 32000,
					system: $system,
					messages: array( array( 'role' => 'user', 'content' => $content ) ),
					outputConfig: array( 'effort' => $effort, 'format' => array( 'type' => 'json_schema', 'schema' => $schema ) ),
					fallbacks: 'default',
					betas: array( 'server-side-fallback-2026-07-01' ),
				);
				$a = MessageAccumulator::forBetaMessages();
				foreach ( $s as $event ) {
					$a->accumulate( $event );
					$tick();
				}
				if ( ! $a->isComplete() ) {
					throw new AV_Error( 'La réponse de Claude a été coupée. Réessayez.' );
				}
				$m = $a->message();
			} catch ( AV_Error $e ) {
				throw $e;
			} catch ( \Throwable $e ) {
				throw self::dire( $e );
			}
			$cost += ( $m->usage->inputTokens * self::PRIX[0] + $m->usage->outputTokens * self::PRIX[1] ) / 1e6;
			$stop  = $m->stopReason instanceof \BackedEnum ? $m->stopReason->value : (string) $m->stopReason;
			if ( 'refusal' === $stop ) {
				throw new AV_Error( 'Claude a préféré ne pas analyser cette vidéo.' );
			}
			if ( 'end_turn' === $stop ) {
				foreach ( array_reverse( $m->content ) as $b ) {
					if ( 'text' === $b->type ) {
						$d = json_decode( $b->text, true );
						if ( is_array( $d ) ) {
							return array( $d, $cost );
						}
						break;
					}
				}
			}
		}
		throw new AV_Error( 'La réponse de Claude est illisible. Réessayez.' );
	}
}
