"""Impressions nettes posées sur la machine : logos, écrans, cadran, plaque, étiquettes."""
import math, os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
ICI=os.path.dirname(os.path.abspath(__file__)); D=ICI+'/etiquettes/'; os.makedirs(D,exist_ok=True)
def F(g,t):   # Inter si elle est installée, sinon la Barlow du site
    f=f'/usr/share/fonts/opentype/inter/{g}.otf'; return ImageFont.truetype(f if os.path.exists(f) else ICI+'/../polices/barlow-600.woff2',t)
# logo : agrandi 4 fois, contours repris (noir et rouge, puis blanc et rouge)
l=Image.open(ICI+'/../assets/marque-gardner-denver.webp').convert('RGBA'); w,h=l.size; k=4
a=np.asarray(l.getchannel('A').resize((w*k,h*k),Image.BICUBIC).filter(ImageFilter.GaussianBlur(2.2)),float)/255
v=np.asarray(l,float); rouge=((v[...,0]-v[...,1]>60)&(v[...,3]>90)).astype(float)*255
R=np.asarray(Image.fromarray(rouge.astype('uint8')).resize((w*k,h*k),Image.BICUBIC).filter(ImageFilter.GaussianBlur(2.2)),float)/255
net=lambda x:np.clip((x-.5)*3.2+.5,0,1); a,R=net(a),net(R)
for nom,c in (('logo-noir',(12,12,13)),('logo-blanc',(244,245,246))):
    o=np.zeros((h*k,w*k,4)); 
    for i in range(3): o[...,i]=c[i]*(1-R)+(205,20,32)[i]*R
    o[...,3]=a*255; m=24; im=Image.new('RGBA',(w*k+2*m,h*k+2*m),(*c,0)); im.paste(Image.fromarray(o.round().astype('uint8'),'RGBA'),(m,m)); im.save(D+nom+'.png'); print(nom,im.size)
def texte(nom,L,H,fonc,fond=(0,0,0,0)):
    im=Image.new('RGBA',(L,H),fond); fonc(ImageDraw.Draw(im)); im.save(D+nom+'.png')
# « Refrigerated Air Dryer »
def f(d): d.text((700,86),'Refrigerated Air Dryer',font=F('InterDisplay-Bold',118),fill=(16,16,18,255),anchor='mm'); d.rounded_rectangle((36,176,1364,196),6,fill=(205,20,32,255))
texte('texte-secheur',1400,212,f)
# écran du compresseur
def f(d):
    d.rectangle((0,0,840,530),fill=(196,219,244)); d.rectangle((0,0,840,84),fill=(24,66,128)); d.text((34,42),'EN CHARGE',font=F('Inter-SemiBold',44),fill='white',anchor='lm'); d.text((806,42),'10:42',font=F('Inter-SemiBold',44),fill='white',anchor='rm')
    d.text((40,250),'7,2',font=F('InterDisplay-Bold',250),fill=(16,38,74),anchor='lm'); d.text((486,300),'bar',font=F('Inter-SemiBold',92),fill=(16,38,74),anchor='lm')
    for i,(a,b) in enumerate((('78 °C','Huile'),('64 %','Charge'),('4 218 h','Marche'))): d.text((44+i*270,428),b,font=F('Inter-SemiBold',34),fill=(58,88,130),anchor='lm'); d.text((44+i*270,482),a,font=F('Inter-Bold',54),fill=(16,38,74),anchor='lm')
texte('ecran-compresseur',840,530,f)
# écran du sécheur : chiffres clairs sur fond noir
def f(d):
    d.rectangle((0,0,900,430),fill=(5,8,12)); d.text((450,190),'+3 °C',font=F('InterDisplay-Bold',230),fill=(168,214,250),anchor='mm'); d.text((450,362),'POINT DE ROSÉE',font=F('Inter-SemiBold',52),fill=(96,134,170),anchor='mm')
texte('ecran-secheur',900,430,f)
# cadran du manomètre 0 à 16 bar
def f(d):
    C=700; d.ellipse((4,4,2*C-4,2*C-4),fill=(247,247,244))
    g=lambda v:math.radians(135+270*v/16)
    for i in range(0,161):
        v=i/10; a=g(v); r1=.87*C; r2=r1-(.13 if i%20==0 else .09 if i%10==0 else .045)*C
        if i%2 and i%5: continue
        d.line([(C+r1*math.cos(a),C+r1*math.sin(a)),(C+r2*math.cos(a),C+r2*math.sin(a))],fill=(20,20,22),width=18 if i%20==0 else 11 if i%10==0 else 6)
    d.arc((C-.9*C,C-.9*C,C+.9*C,C+.9*C),math.degrees(g(11)),math.degrees(g(16)),fill=(205,24,32),width=26)
    for v in range(0,17,4): a=g(v); d.text((C+.585*C*math.cos(a),C+.585*C*math.sin(a)),str(v),font=F('Inter-Bold',136),fill=(20,20,22),anchor='mm')
    d.text((C,C+.36*C),'bar',font=F('Inter-SemiBold',104),fill=(20,20,22),anchor='mm')
    a=g(7.2); n=a+math.pi/2; p=lambda r,t:(C+r*C*math.cos(a)+t*C*math.cos(n),C+r*C*math.sin(a)+t*C*math.sin(n)); d.polygon([p(.76,0),p(0,.034),p(-.2,.045),p(-.2,-.045),p(0,-.034)],fill=(18,18,20)); d.ellipse((C-62,C-62,C+62,C+62),fill=(18,18,20))
texte('cadran',1400,1400,f)
# indicateur de colmatage des filtres
def f(d):
    d.ellipse((4,4,596,596),fill=(246,246,243)); d.arc((70,70,530,530),135,315,fill=(38,150,74),width=70); d.arc((70,70,530,530),315,405,fill=(206,30,34),width=70); a=math.radians(200); d.line([(300,300),(300+205*math.cos(a),300+205*math.sin(a))],fill=(20,20,22),width=20); d.ellipse((264,264,336,336),fill=(20,20,22))
texte('indicateur',600,600,f)
# triangle « danger électrique »
def f(d):
    d.polygon([(400,30),(780,690),(20,690)],fill=(20,20,20)); d.polygon([(400,92),(724,656),(76,656)],fill=(250,196,0)); d.polygon([(436,210),(330,440),(396,440),(350,560),(330,552),(362,626),(424,566),(400,566),(486,396),(420,396),(486,222)],fill=(20,20,20))
texte('triangle',800,720,f)
# plaque signalétique et étiquettes : lignes de texte plausibles, sans donnée inventée lisible
def f(d):
    d.rectangle((0,0,1100,720),fill=(196,199,202)); d.rounded_rectangle((26,26,1074,694),18,outline=(40,42,46),width=6); random.seed(4)
    d.text((70,100),'RÉSERVOIR D’AIR',font=F('Inter-Bold',64),fill=(34,36,40),anchor='lm'); d.text((1030,100),'CE',font=F('Inter-Bold',84),fill=(34,36,40),anchor='rm')
    for i,t in enumerate(('Volume','PS','TS','N° de série','Année')): y=205+i*96; d.text((70,y),t,font=F('Inter-SemiBold',42),fill=(50,52,56),anchor='lm'); d.rounded_rectangle((430,y-32,1030,y+32),6,outline=(70,72,76),width=4)
texte('plaque',1100,720,f)
def f(d):
    d.ellipse((4,4,796,796),fill=(247,190,0))
    for t,s in (('ARRÊT',-1),('URGENCE',1)):
        n=len(t); pas=17 if s<0 else 15.5
        for i,ch in enumerate(t):
            a=math.radians((-90 if s<0 else 90)+(i-(n-1)/2)*pas*(-s)); x,y=400+335*math.cos(a),400+335*math.sin(a); g=Image.new('RGBA',(130,130)); ImageDraw.Draw(g).text((65,65),ch,font=F('Inter-Bold',88),fill=(18,18,20,255),anchor='mm'); g=g.rotate(-(math.degrees(a)+90) if s<0 else -(math.degrees(a)-90),resample=Image.BICUBIC); d._image.alpha_composite(g,(round(x-65),round(y-65)))
texte('arret',800,800,f)
if not os.environ.get('PLANCHE'): raise SystemExit
P=[Image.open(D+n+'.png').convert('RGBA') for n in ('logo-noir','logo-blanc','texte-secheur','ecran-compresseur','ecran-secheur','cadran','indicateur','triangle','plaque','arret')]
s=Image.new('RGB',(1500,900),(110,120,130)); x=y=10; hm=0
for im in P:
    im.thumbnail((360,280)); 
    if x+im.width>1490: x=10; y+=hm+10; hm=0
    s.paste(im,(x,y),im); x+=im.width+10; hm=max(hm,im.height)
s.save(D+'z-planche.png')
