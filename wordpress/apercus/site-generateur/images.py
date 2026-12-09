import sys, os
from PIL import Image, ImageOps
P, DL, O = sys.argv[1:4]
B = lambda n: os.path.join(P, '%03d.jpg' % n)
L = lambda f: os.path.join(DL, f)
IMG = [
 # accueil
 (B(7),'tea-room-salle',1800),(B(58),'boites-orange',1200),(B(47),'the',1200),(B(16),'pralines',900),(B(0),'torte',900),(B(67),'gebaeck',900),(B(24),'boite-chocolats',900),
 (B(37),'vitrine-pralines',1800),(B(89),'zutaten',1100),(B(53),'spritzbeutel',1100),(B(25),'glacage',1100),(B(63),'vitrine-hand',1100),(B(44),'rathstuebli',1200),
 (B(55),'escalier-boutique',1800),(B(59),'geschenke-bande',1800),(B(57),'fenetre-rathaus',1600),
 (B(78),'laden-advent',600),(B(43),'tee-tisch',600),(B(66),'vitrine-detail',600),(B(85),'kuchen',600),(B(42),'table-cafe',1100),(B(36),'vitrine-band',1200),
 # confiserie
 (B(4),'theke-vitrine',1800),(B(3),'schaufenster',900),(B(80),'theke',900),(B(73),'backstube',900),(B(18),'verpackung',900),(L('WhatsApp-Image-2026-09-15-at-17.33.33.jpeg'),'fassade',1400),
 # tea room
 (B(41),'tea-room-hell',1800),(B(42),'tea-room-tisch',1800),(B(35),'offsite',1100),(B(8),'offsite-tuer',900),(B(62),'laden',900),(B(40),'tea-room-fenster',900),(B(45),'aussicht',900),(B(48),'gastfreundschaft',900),(B(70),'theke-handschuhe',900),
 (B(26),'fruehstueck',900),(B(56),'zeitung',900),(B(84),'kuchen-tisch',900),(B(46),'tee',900),
 # geschichte
 (L('archiv-schiesserhaus-marktplatz.jpg'),'archiv-schiesserhaus',1500),(L('archiv-fassade-patisserie-leckerly.jpg'),'archiv-fassade',1000),(L('archiv-konditoren-torten.jpg'),'archiv-konditoren',1200),
 (L('archiv-verkaufstheke-confiserie.jpg'),'archiv-verkaufstheke',1200),(L('archiv-schaufenster-seit-1870.jpg'),'archiv-schaufenster',1500),(L('schiesser-marktplatz-1900.jpg'),'archiv-markt-1900',900),
 (L('archiv-backstube-confiserie.jpg'),'archiv-backstube',1200),(L('archiv-kasse-tea-room.jpg'),'archiv-kasse',1000),(B(86),'backstube-heute',1200),
 # kontakt, firmengeschenke
 (B(19),'verkauf-boxen',1800),(B(60),'boxen-getragen',1800),(B(20),'box-hand',900),
]
for src, name, w in IMG:
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(O, name + '.jpg'), quality=78, optimize=True, progressive=True)
print(len(IMG), 'images')
