<?php // Faux Google pour les essais (mu-plugin, avec faux.php) : jeton, chaîne, envoi en morceaux, lecture, commentaires. État dans wp-content/yt.json.
function yt_lire(){ return json_decode((string)@file_get_contents(WP_CONTENT_DIR.'/yt.json'),true) ?: ['v'=>[],'s'=>[],'c'=>[],'jeton'=>0,'appels'=>[]]; }
function yt_ecrire($d){ file_put_contents(WP_CONTENT_DIR.'/yt.json',json_encode($d)); }
add_filter('wp_is_application_passwords_available','__return_true');
add_filter('pre_http_request', function($r,$a,$u){
  $h=parse_url($u,PHP_URL_HOST); $p=parse_url($u,PHP_URL_PATH); parse_str((string)parse_url($u,PHP_URL_QUERY),$q); $m=$a['method']??'GET';
  if(!in_array($h,['oauth2.googleapis.com','www.googleapis.com'],true)) return $r;
  $out=function($d,$c=200,$t=[]){ return ['headers'=>new WpOrg\Requests\Utility\CaseInsensitiveDictionary($t),'body'=>json_encode($d),'response'=>['code'=>$c,'message'=>''],'cookies'=>[],'filename'=>null]; };
  $non=fn($c,$k)=>$out(['error'=>['code'=>$c,'message'=>$k,'errors'=>[['reason'=>$k]]]],$c);
  $d=yt_lire(); $d['appels'][]="$m $p"; yt_ecrire($d);
  if($p==='/revoke'){ $d['coupe']=1; yt_ecrire($d); return $out([]); }
  if($p==='/token'){ $b=$a['body']; if($b['client_secret']!=='GOCSPX-demonstration-0000') return $out(['error'=>'invalid_client'],401);
    if($b['grant_type']==='authorization_code'){ if($b['code']!=='4/code-bon'||$b['redirect_uri']!==home_url('/stats/youtube/retour')||rtrim(strtr(base64_encode(hash('sha256',$b['code_verifier'],true)),'+/','-_'),'=')!==($d['defi']??'')) return $out(['error'=>'invalid_grant'],400); }
    elseif(!empty($d['coupe'])||$b['refresh_token']!=='1//renouveler-demonstration') return $out(['error'=>'invalid_grant'],400);
    $d['jeton']++; yt_ecrire($d); return $out(['access_token'=>'ya29.jeton-numero-'.$d['jeton'],'expires_in'=>3599,'scope'=>$d['portee']??'https://www.googleapis.com/auth/youtube.force-ssl']+($b['grant_type']==='authorization_code'?['refresh_token'=>'1//renouveler-demonstration']:[])); }
  if(($a['headers']['Authorization']??'')!=='Bearer ya29.jeton-numero-'.$d['jeton']) return $non(401,'authError');
  if(!empty($d['panne'])) return $non(403,$d['panne']);
  $fin=function($id) use(&$d){ foreach($d['v'] as &$v) if($v['id']===$id&&isset($v['status']['publishAt'])&&strtotime($v['status']['publishAt'])<=time()+($d['avance']??0)){ $v['status']['privacyStatus']='public'; $v['snippet']['publishedAt']=$v['status']['publishAt']; unset($v['status']['publishAt']); } };
  foreach($d['v'] as $v) $fin($v['id']);
  if($p==='/youtube/v3/channels') return $out(['items'=>empty($d['vide'])?[['id'=>'UCdemonstration000000000A','snippet'=>['title'=>'Studio Démo'],'contentDetails'=>['relatedPlaylists'=>['uploads'=>'UUdemo']]]]:[]]);
  if($p==='/youtube/v3/playlistItems') return $d['v']?$out(['items'=>array_map(fn($v)=>['contentDetails'=>['videoId'=>$v['id']]],array_reverse(array_values(array_filter($d['v'],fn($v)=>empty($v['retard'])))))]):$non(404,'playlistNotFound');
  if($p==='/youtube/v3/videos') return $out(['items'=>array_values(array_filter($d['v'],fn($v)=>in_array($v['id'],explode(',',$q['id']),true)))]);
  if($p==='/youtube/v3/commentThreads') return $out(['items'=>$d['c']]);
  if($p==='/youtube/v3/comments'){ $b=json_decode($a['body'],true); $d['reponses'][]=$b['snippet']; yt_ecrire($d); return $out(['id'=>$b['snippet']['parentId'].'.rep']); }
  if($p==='/upload/youtube/v3/thumbnails/set'){ $d['mini'][$q['videoId']]=strlen($a['body']); yt_ecrire($d); return $out(['items'=>[]]); }
  if($p==='/upload/youtube/v3/videos'&&$m==='POST'){ $k='s'.count($d['s']); $d['s'][$k]=['n'=>(int)$a['headers']['X-Upload-Content-Length'],'lu'=>0,'b'=>json_decode($a['body'],true)]; yt_ecrire($d); return $out([],200,['Location'=>"https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&upload_id=$k"]); }
  if($p==='/upload/youtube/v3/videos'&&$m==='PUT'){ $k=$q['upload_id']; preg_match('~bytes (\d+)-(\d+)/(\d+)~',$a['headers']['Content-Range'],$g); $s=&$d['s'][$k]; if((int)$g[1]!==$s['lu']||$g[2]-$g[1]+1!==strlen($a['body'])) return $out([],308,['Range'=>'bytes=0-'.($s['lu']-1)]); $s['lu']+=strlen($a['body']);
    if($s['lu']<$s['n']){ yt_ecrire($d); return $out([],308,['Range'=>'bytes=0-'.($s['lu']-1)]); }
    $id=substr('demo'.count($d['v']).'AbCdEfGh_-',0,11); $d['v'][]=['id'=>$id,'retard'=>1,'snippet'=>$s['b']['snippet']+['channelId'=>'UCdemonstration000000000A','publishedAt'=>gmdate('c')],'status'=>$s['b']['status']+['uploadStatus'=>'uploaded'],'statistics'=>['viewCount'=>'0','likeCount'=>'0','commentCount'=>'0'],'processingDetails'=>['processingStatus'=>'processing']]; yt_ecrire($d); return $out(['id'=>$id]); }
  return $non(400,'inconnu '.$p);
},99,3);
