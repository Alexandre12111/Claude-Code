<?php // php -S 127.0.0.1:8097 claude.php : faux service Claude pour les essais. Il répond dans la forme demandée, note ce qu'il a reçu dans claude.jsonl et ne sort jamais sur le réseau.
$dir = getenv( 'FAUX_DIR' ) ?: sys_get_temp_dir(); $x = json_decode( (string) @file_get_contents( "$dir/claude.json" ), true ) ?: array();
$u = parse_url( $_SERVER['REQUEST_URI'], PHP_URL_PATH ); $cle = str_replace( 'Bearer ', '', $_SERVER['HTTP_AUTHORIZATION'] ?? '' );
$err = function ( $c, $t, $m ) { http_response_code( $c ); header( 'Content-Type: application/json' ); exit( json_encode( array( 'type' => 'error', 'error' => array( 'type' => $t, 'message' => $m ) ) ) ); };
if ( 'sk-ant-demonstration-0001' !== $cle ) { $err( 401, 'authentication_error', 'invalid x-api-key' ); }
if ( '/v1/models' === $u ) { header( 'Content-Type: application/json' ); exit( json_encode( array( 'data' => array(), 'has_more' => false, 'first_id' => null, 'last_id' => null ) ) ); }
$b = json_decode( file_get_contents( 'php://input' ), true ); $txt = ''; $n = 0;
foreach ( $b['messages'][0]['content'] as $c ) { if ( 'image' === $c['type'] ) { $n++; $s = $c['source']; $i = getimagesizefromstring( base64_decode( $s['data'] ?? '' ) ); $tailles[] = $i ? "$i[0]x$i[1]" : '?'; $media = $s['media_type'] ?? '?'; } else { $txt = $c['text']; } }
file_put_contents( "$dir/claude.jsonl", json_encode( array( 'model' => $b['model'], 'effort' => $b['output_config']['effort'] ?? '', 'fallbacks' => $b['fallbacks'] ?? '', 'beta' => $_SERVER['HTTP_ANTHROPIC_BETA'] ?? '', 'images' => $tailles ?? array(), 'media' => $media ?? '', 'thinking' => $b['thinking'] ?? null, 'texte' => $txt, 'system' => $b['system'] ), JSON_UNESCAPED_UNICODE ) . "\n", FILE_APPEND );
if ( ! empty( $x['credit'] ) ) { $err( 400, 'invalid_request_error', 'Your credit balance is too low to access the Anthropic API.' ); }
if ( ! empty( $x['limite'] ) ) { $err( 429, 'rate_limit_error', 'Rate limited' ); }
usleep( (int) ( $x['lent'] ?? 300000 ) );
$m = json_decode( file_get_contents( __DIR__ . '/claude.faux.json' ), true ); $fiche = $m['fiche']; $cmp = $m['conseils'];
$rep = isset( $b['output_config']['format']['schema']['properties']['axes'] ) ? $cmp : $fiche;
if ( ! empty( $x['pirate'] ) ) { $rep['resume'] = '<img src=x onerror="window.PIRATE=1">'; $rep['sujet'] = '<script>window.PIRATE=1</script>'; $rep['fin']['texte'] = '"><img src=x onerror="window.PIRATE=1">'; }
$stop = ! empty( $x['refus'] ) ? 'refusal' : 'end_turn';
header( 'Content-Type: text/event-stream' ); $ev = function ( $t, $d ) { echo "event: $t\ndata: " . json_encode( array( 'type' => $t ) + $d, JSON_UNESCAPED_UNICODE ) . "\n\n"; @ob_flush(); flush(); };
$ev( 'message_start', array( 'message' => array( 'id' => 'msg_demo', 'type' => 'message', 'role' => 'assistant', 'model' => $b['model'], 'content' => array(), 'stop_reason' => null, 'stop_sequence' => null, 'usage' => array( 'input_tokens' => 1500 + 2800 * $n, 'output_tokens' => 1, 'cache_creation_input_tokens' => 0, 'cache_read_input_tokens' => 0 ) ) ) );
$ev( 'content_block_start', array( 'index' => 0, 'content_block' => array( 'type' => 'thinking', 'thinking' => '', 'signature' => '' ) ) ); $ev( 'content_block_delta', array( 'index' => 0, 'delta' => array( 'type' => 'signature_delta', 'signature' => 'abc' ) ) ); $ev( 'content_block_stop', array( 'index' => 0 ) );
$ev( 'content_block_start', array( 'index' => 1, 'content_block' => array( 'type' => 'text', 'text' => '' ) ) );
if ( 'refusal' !== $stop ) { foreach ( mb_str_split( empty( $x['casse'] ) ? json_encode( $rep, JSON_UNESCAPED_UNICODE ) : '{"sujet":', 400 ) as $p ) { $ev( 'content_block_delta', array( 'index' => 1, 'delta' => array( 'type' => 'text_delta', 'text' => $p ) ) ); usleep( (int) ( $x['goutte'] ?? 0 ) ); } }
$ev( 'content_block_stop', array( 'index' => 1 ) ); $ev( 'message_delta', array( 'delta' => array( 'stop_reason' => $stop, 'stop_sequence' => null ), 'usage' => array( 'output_tokens' => 1800 ) ) ); $ev( 'message_stop', array() );
