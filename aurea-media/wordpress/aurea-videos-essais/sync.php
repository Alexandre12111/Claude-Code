<?php // états successifs
$f=WP_CONTENT_DIR.'/faux.json'; $s=function($x)use($f){ file_put_contents($f,json_encode($x)); AV_Sync::run(30); };
global $wpdb; $t=$wpdb->prefix.'aurea_videos_'; @unlink(WP_CONTENT_DIR.'/push.jsonl');
$wpdb->query("DELETE p FROM {$t}posts p JOIN {$t}videos v ON v.id=p.video_id WHERE v.title='Fleuriste'"); $s(['frais'=>1,'plus'=>12]); $s(['frais'=>1,'plus'=>12,'tard'=>1]); $s(['frais'=>1,'plus'=>12,'tard'=>1]); $s(['frais'=>1,'plus'=>12,'ig0'=>1]);
foreach($wpdb->get_results("SELECT v.title,COUNT(*) n,GROUP_CONCAT(net) g FROM {$t}posts p JOIN {$t}videos v ON v.id=p.video_id GROUP BY v.id") as $r) echo "$r->title $r->n $r->g\n";
// historique fictif pour la courbe
$wpdb->query("DELETE FROM {$t}days"); for($d=24;$d>=0;$d--) $wpdb->query($wpdb->prepare("INSERT INTO {$t}days (post_id,day,views) SELECT id,%s,ROUND(views*(1-EXP(-(DATEDIFF(%s,DATE(at))+1)/3))) FROM {$t}posts WHERE status='published' AND DATE(at)<=%s",$x=gmdate('Y-m-d',time()-$d*86400),$x,$x));
