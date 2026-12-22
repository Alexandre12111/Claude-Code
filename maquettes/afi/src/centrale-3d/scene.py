"""Centrale d'air comprimé sur châssis : même cadrage que la photo d'origine.
python scene.py sortie.png largeur echantillons [x0 y0 x1 y1 en % pour ne calculer qu'une zone]"""
import sys, os, math, time, random, warnings; warnings.simplefilter('ignore'); ICI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,ICI)
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
from outils3d import *
from calage import K
I=ICI+'/etiquettes/'; rad=math.radians; X,Y,Z=V(1,0,0),V(0,1,0),V(0,0,1)

# ---------- matières ----------
ANT=laque('anthracite',(.030,.036,.044),.37,.03,.42); CUVE=laque('cuve',(.027,.033,.041),.25,.02,.30,vernis=.35,var=.04); BLANC=laque('blanc',(.74,.745,.735),.36,.02,.0)
NOIR=plastique('noir',(.011,.011,.012),.42); GRIS=plastique('gris',(.055,.058,.062),.45); CLAIR=plastique('clair',(.62,.63,.64),.4); FOND=plastique('fond',(.0035,.0035,.004),.9,0)
ZINC=metal('zinc',(.62,.63,.65),.30,.09,60,.05); INOX=metal('inox',(.80,.80,.79),.17,.05,18); LAITON=metal('laiton',(.78,.53,.20),.24,.08,60); ALU=metal('alu',(.72,.73,.74),.33,.05,30)
CAOU=plastique('caoutchouc',(.013,.013,.014),.55,.12,500); ROUGE=plastique('rouge',(.62,.012,.014),.28,0,Coat_Weight=.6); ORANGE=plastique('orange',(.72,.13,.012),.4,0); JAUNE=plastique('jaune',(.86,.50,.0),.4,0)
VERRE=plastique('verre',(.02,.02,.022),.06,0,Coat_Weight=1.)
def flexible(nom,c,rug):
    k=N(nom); uv=k.n('ShaderNodeUVMap'); s=k.n('ShaderNodeSeparateXYZ'); k.l(uv.outputs[0],s.inputs[0]); u,v=s.outputs[0],s.outputs[1]
    a=k.math('SINE',k.math('ADD',k.math('MULTIPLY',u,2*math.pi*14),k.math('MULTIPLY',v,900))); b=k.math('SINE',k.math('SUBTRACT',k.math('MULTIPLY',u,2*math.pi*14),k.math('MULTIPLY',v,900)))
    p=k.bsdf(Base_Color=c,Roughness=rug); k.relief(p,k.math('MAXIMUM',a,b),.22,.0012); return k.m
BLEU=flexible('flexible bleu',(.004,.050,.185),.34); FNOIR=flexible('flexible noir',(.012,.012,.013),.45)
d=lambda n,**k: imprime(n,I+n+'.png',**k)
LN,LB,TS=d('logo-noir'),d('logo-blanc'),d('texte-secheur'); EC,ES=d('ecran-compresseur',rug=.12,emis=1.5),d('ecran-secheur',rug=.12,emis=1.6); CAD,IND=d('cadran',rug=.22),d('indicateur',rug=.22); TRI,PLA,ARR=d('triangle'),d('plaque',rug=.38),d('arret')

def plaque(c,u,v,l,h,ep,r,m,ch=.0015,n=8,nom='plaque'):
    """plaque à coins arrondis posée en c (centre de la face arrière), épaisseur ep vers u x v"""
    c,u,v=V(c),V(u).normalized(),V(v).normalized(); w=u.cross(v); bm=bmesh.new(); r=min(r,l*.499,h*.499); P=[]
    for sx,sy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(n+1): a=rad(a0+90*i/n); P.append((sx*(l/2-r)+r*math.cos(a),sy*(h/2-r)+r*math.sin(a)))
    f=bm.faces.new([bm.verts.new(c+u*x+v*y) for x,y in P]); g=bmesh.ops.extrude_face_region(bm,geom=[f]); hv=[e for e in g['geom'] if isinstance(e,bmesh.types.BMVert)]; bmesh.ops.translate(bm,vec=w*ep,verts=hv)
    if ch: S=set(hv); bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.verts[0] in S and e.verts[1] in S],offset=min(ch,ep*.48),segments=2,profile=.5,affect='EDGES',clamp_overlap=True)
    return pose(nom,bm,m)
def solide(P,m,ch=.002,nom='solide'):
    """hexaèdre : quatre points du bas puis quatre points du haut"""
    bm=bmesh.new(); v=[bm.verts.new(V(p)) for p in P]
    for f in ((3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)): bm.faces.new([v[i] for i in f])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    if ch: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=ch,segments=3,profile=.5,affect='EDGES',clamp_overlap=True)
    return pose(nom,bm,m)
def perce(o,*B):
    for a,b in B:
        c=boite(a,b,None,0,nom='outil'); c.hide_render=True; q=o.modifiers.new('b','BOOLEAN'); q.operation='DIFFERENCE'; q.object=c; q.solver='EXACT'; o.modifiers.move(len(o.modifiers)-1,0)
def tore(c,n,R,r,m,a0=0,a1=360,nb=64): 
    M=repere(c,n); return tube([M@Vector((R*math.cos(rad(a0+(a1-a0)*i/nb)),R*math.sin(rad(a0+(a1-a0)*i/nb)),0)) for i in range(nb+1)],r,m,seg=24,brut=True)
def oeil(c,n,m,R=.036,t=.020,e=.014):
    """anneau de levage découpé dans une tôle épaisse"""
    n=V(n).normalized(); tour(V(c)-n*e/2,n,[(t,0),(R,0),(R,e),(t,e),(t,0)],m,64,.002); s=n.cross(Z).normalized(); p=V(c)-Z*(R+.022)
    solide([p+s*a*(R+.006)+n*b*e/2 for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))]+[p+Z*(.030)+s*a*(R-.001)+n*b*e/2 for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))],m,.002)
def verrou(x,z,y,m=NOIR,r=.0115):
    tour((x,y,z),-Y,[(0,.0008),(r*.62,.0008),(r*.66,.0034),(r*.92,.0034),(r,.0022),(r,0),(0,0)],m,40,.0006); boite((x-r*.5,y-.0022,z-.0016),(x+r*.5,y-.0006,z+.0016),ZINC,.0004,2)
def vis(p,n,m=ZINC,r=.007): tour(p,n,[(0,0),(r*1.25,0),(r*1.25,.0012),(r,.0014),(r*.9,.0042),(r*.5,.0052),(0,.0054)],m,24,.0006)

# ---------- châssis ----------
L,P,H=4.05,1.35,.196; F1,F2=(1.047,1.270),(2.738,2.964); fz=(.041,.141)
trous=[((a,-.05,fz[0]),(b,P+.05,fz[1])) for a,b in (F1,F2)]
for y0,y1 in ((0,.075),(P-.075,P)): perce(boite((0,y0,0),(L,y1,H),ANT,.009,5),*trous)
for x0,x1 in ((0,.075),(L-.075,L)): boite((x0,.07,.0),(x1,P-.07,H-.001),ANT,.008,4)
boite((.004,-.012,.0),(L-.004,.05,.0105),ANT,.0035); boite((.004,P-.05,0),(L-.004,P+.012,.0105),ANT,.0035)
for a,b in (F1,F2):   # fourreaux de fourche : tube rectangulaire traversant, doublé en façade
    e=.007
    for q in (((a-e,-.0085,fz[1]),(b+e,P+.0085,fz[1]+e)),((a-e,-.0085,fz[0]-e),(b+e,P+.0085,fz[0])),((a-e,-.0085,fz[0]-e),(a,P+.0085,fz[1]+e)),((b,-.0085,fz[0]-e),(b+e,P+.0085,fz[1]+e))): boite(*q,ANT,.0022)
for x in (.0525,L-.0475):   # platines d'extrémité boulonnées
    plaque((x,0,H/2+.002),X,Z,.093,H-.022,.008,.004,ANT)
    for z in (.050,.150) if x<1 else (.040,.100,.158): boulon((x,-.008,z),-Y,.0125,ZINC)
for x in (.42,1.30,1.62,2.46,3.34,3.70): boite((x,.07,.03),(x+.06,P-.07,H-.016),ANT,.005)
boite((.07,.07,H-.022),(1.36,P-.07,H-.014),ANT,.002); boite((1.355,.07,H-.016),(3.40,P-.07,H-.006),ANT,.002)
for x in (1.50,2.42,3.36): 
    for y in (.10,P-.10): vis((x,y,H-.006),Z,ZINC,.009)
oeil((L-.036,.034,H+.056),-Y,ANT); oeil((L-.036,P-.036,H+.056),-Y,ANT); oeil((.036,P-.036,H+.056),-Y,ANT); oeil((.038,.030,H+.056),-Y,ANT)

# ---------- compresseur ----------
x0,x1,y0,y1,z0,zt,z1=.037,1.334,.186,1.140,.288,1.457,1.536
boite((x0+.012,y0+.016,z0+.01),(x1-.004,y1-.004,z1-.02),FOND,0)
for a,b in ((x0,x0+.062),(x1-.084,x1)):
    for c1,c2 in ((y0,y0+.066),(y1-.06,y1)): boite((a,c1,z0),(b,c2,zt+.004),ANT,.0055,4)
boite((x0+.055,y0+.0015,z0),(x1-.078,y0+.05,z0+.0595),ANT,.005,4); boite((x0+.0015,y0+.06,z0),(x0+.05,y1-.05,z0+.058),ANT,.005,4)
boite((x0-.004,y0-.006,zt),(x1+.004,y1+.004,z1),ANT,.010,5)
boite((.17,.30,z1-.002),(.98,1.02,z1+.013),ANT,.005); boite((1.08,.42,z1-.002),(1.23,.88,z1+.010),ANT,.004)
for x in (.071,1.262,1.292): vis((x,y0-.006,zt+.043),-Y,ZINC,.0062)
vis((.070,y0+.0015,z0+.030),-Y,ZINC,.0062); vis((1.285,y0,z0+.030),-Y,ZINC,.0062)
yf=y0-.0025
boite((.1015,yf,z0+.0625),(.8672,y0+.016,zt-.0035),BLANC,.0028,4); boite((.8716,yf,z0+.0625),(1.2478,y0+.016,zt-.0035),BLANC,.0028,4)
for x,z in ((.134,1.381),(.822,1.381),(.134,.393),(.822,.393)): verrou(x,z,yf)
for z in (.70,1.22): vis((1.300,y0,z),-Y,NOIR,.005)
colle(None,(.463,yf,1.194),X,Z,.532,.532*912/2668,LN)
cx=1.067; plaque((cx,yf,1.169),X,Z,.242,.268,.0045,.010,NOIR); plaque((cx,yf-.004,1.229),X,Z,.150,.122,.011,.009,GRIS,.003); plaque((cx,yf-.0148,1.241),X,Z,.098,.068,.0012,.004,VERRE,.0005); colle(None,(cx,yf-.0161,1.241),X,Z,.088,.0555,EC)
for i in range(5): plaque((cx-.052+i*.026,yf-.0148,1.186),X,Z,.0165,.0125,.0028,.003,CLAIR,.0008)
ye=yf-.0045; colle(None,(cx,ye,1.092),X,Z,.076,.076,ARR,.0006); tour((cx,ye,1.092),-Y,[(0,0),(.0205,0),(.0205,.008),(.017,.0095),(.0145,.0095),(.0145,.018),(0,.018)],NOIR,64,.001); tour((cx,ye,1.092),-Y,[(0,.017),(.0205,.017),(.0245,.020),(.0245,.029),(.021,.0325),(.012,.034),(0,.0342)],ROUGE,64,.002)
colle(None,(1.196,yf,.432),X,Z,.050,.045,TRI)
# flanc gauche : persiennes et trappe
o=boite((x0+.004,y0+.068,z0+.0625),(x0+.016,y1-.062,zt-.0035),ANT,.002); perce(o,((x0-.02,.400,.690),(x0+.05,.992,1.340)))
for i in range(23):
    z=.7035+i*.0279; solide([(x0+.030,.396,z+.004),(x0+.030,.996,z+.004),(x0+.0015,.996,z-.0045),(x0+.0015,.396,z-.0045)]+[(x0+.030,.396,z+.0245),(x0+.030,.996,z+.0245),(x0+.0285,.996,z+.0252),(x0+.0285,.396,z+.0252)],ANT,.0006) if False else solide([(x0+.0018,.396,z-.0052),(x0+.0018,.996,z-.0052),(x0+.0036,.996,z-.0060),(x0+.0036,.396,z-.0060)]+[(x0+.0300,.396,z+.0190),(x0+.0300,.996,z+.0190),(x0+.0318,.996,z+.0182),(x0+.0318,.396,z+.0182)],ANT,.0004)
for a,b in (((x0-.0005,.388,.678),(x0+.006,1.004,.690)),((x0-.0005,.388,1.340),(x0+.006,1.004,1.352)),((x0-.0005,.388,.678),(x0+.006,.400,1.352)),((x0-.0005,.992,.678),(x0+.006,1.004,1.352))): boite(a,b,ANT,.0018)
for z in (.47,1.40): tour((x0+.004,.300,z),-X,[(0,.0008),(.007,.0008),(.0076,.0034),(.0106,.0034),(.0115,.0022),(.0115,0)],NOIR,40,.0006)
# pieds et traverse basse
for a,b in ((.078,.222),(1.122,1.270)):
    for c1 in (y0+.012,y1-.14): boite((a,c1,H),(b,c1+.12,z0+.004),ANT,.004); boite((a-.030,c1-.034,H-.001),(b+.030,c1+.15,H+.009),ANT,.002); [boulon((x,c1-.017,H+.009),Z,.0125,ZINC) for x in (a-.010,b+.010)]
boite((.34,.30,.226),(1.0,1.02,z0+.004),ANT,.004); boite((.23,.60,.215),(1.13,.72,z0),FOND,0)

# ---------- réservoir ----------
C=(1.997,.42); R=.357; zb,zh=.566,1.852; e2=2/2.22
prof=[(R*math.sin(t)**e2,zb-.196*math.cos(t)**e2) for t in [rad(90*i/40) for i in range(40)]]+[(R,zb),(R,(zb+zh)/2),(R,zh)]+[(R*math.cos(t)**e2,zh+.207*math.sin(t)**e2) for t in [rad(90*i/40) for i in range(1,40)]]+[(0,zh+.207)]
tour((*C,0),Z,prof,CUVE,220,angle=60)
for z in (zb,zh): tour((*C,0),Z,[(R-.002,z-.0065),(R+.0018,z-.004),(R+.0030,z),(R+.0018,z+.004),(R-.002,z+.0065)],CUVE,220,angle=80)
def dir_(phi): return V(math.sin(rad(phi)),-math.cos(rad(phi)),0)
def piquage(n,z,lg=.066,r=.044):
    n=V(n).normalized(); p=V(C[0],C[1],z); tour(p+n*(R-.05),n,[(r*.86,0),(r*.86,.05),(r*1.22,.0515),(r*1.02,.062),(r,.066),(r,.05+lg),(0,.05+lg)],CUVE,72,.0025); return p+n*(R+lg)
phi=-9
oe=zh+.207; cyl((*C,oe-.004),(*C,oe+.012),.030,CUVE,.003); oeil((*C,oe+.050),dir_(-22),CUVE,.034,.0185,.014)
nl=dir_(phi)
# soupape
zs=1.762; p=V(C[0],C[1],zs); prisme(p+nl*(R-.002),nl,.021,.020,LAITON); q=p+nl*(R+.030); cyl(p+nl*(R+.016),q+nl*.006,.0115,LAITON); tour(q-Z*.020,Z,[(0,0),(.013,0),(.0145,.004),(.0145,.030),(.0175,.032),(.0175,.046),(.012,.050),(.012,.060),(.0085,.064),(0,.064)],LAITON,48,.001); prisme(q-Z*.006,Z,.0195,.012,LAITON); tore(q+Z*.0515,dir_(phi-14),.0088,.0013,INOX)
# manomètre
zg=1.595; p=V(C[0],C[1],zg); prisme(p+nl*(R-.002),nl,.017,.018,LAITON); cyl(p+nl*(R+.012),p+nl*(R+.030),.009,LAITON); g=p+nl*(R+.026); tour(g,nl,[(0,0),(.040,0),(.0475,.004),(.0475,.024),(.0500,.026),(.0500,.034),(.0465,.0365),(.0445,.0335),(.0445,.0300),(0,.0300)],INOX,96,.0012); u=Z.cross(nl).normalized(); colle(None,g+nl*.0300,u,Z,.089,.089,CAD,.0004)
colle_cyl(C,R,rad(phi),1.372,.505,.505*912/2668,LB)
colle_cyl(C,R+.0022,rad(12),.735,.098,.064,PLA); [vis(V(C[0],C[1],.735+b*.024)+dir_(12+a*6.6)*(R+.003),dir_(12+a*6.6),ALU,.0028) for a in (-1,1) for b in (-1,1)]
# pieds
for f in (-55,35,125,215):
    n,t=dir_(f),V(math.cos(rad(f)),math.sin(rad(f)),0); c0=V(C[0],C[1],0)
    def qu(rr,z,w,e): return [c0+n*(rr+b*e)+t*a*w/2+Z*z for a,b in ((-1,1),(1,1),(1,0),(-1,0))]
    solide(qu(.318,H+.006,.112,-.009)+qu(.300,.530,.156,-.009),CUVE,.0025)
    for sgn in (-1,1): solide([p+t*sgn*0 for p in (c0+n*.318+t*sgn*.056+Z*(H+.006),c0+n*.318+t*sgn*.047+Z*(H+.006),c0+n*.276+t*sgn*.047+Z*(H+.006),c0+n*.276+t*sgn*.056+Z*(H+.006))]+[c0+n*.300+t*sgn*.078+Z*.530,c0+n*.300+t*sgn*.069+Z*.530,c0+n*.250+t*sgn*.069+Z*.530,c0+n*.250+t*sgn*.078+Z*.530],CUVE,.0022)
    pc=c0+n*.300+Z*(H-.004); plaque(pc,t,n,.178,.122,.012,.010,CUVE,.0018) if t.cross(n).z>0 else plaque(pc,-t,n,.178,.122,.012,.010,CUVE,.0018); [boulon(pc+t*a*.070+n*.018+Z*.012,Z,.0125,ZINC) for a in (-1,1)]
# purge : vanne à boisseau en laiton
p=V(C[0],C[1],0); tour(p+Z*.310,Z,[(0,0),(.013,0),(.013,.014),(.019,.018),(.019,.046),(.013,.050),(.013,.064),(0,.064)],LAITON,48,.001); prisme(p+Z*.3625,Z,.021,.014,LAITON); prisme(p+Z*.300,Z,.018,.016,LAITON); cyl(p+Z*.342,p+Z*.342+V(.6,-.8,0)*.032,.008,LAITON); q=p+Z*.342+V(.6,-.8,0)*.033; solide([q+V(a,b,c) for c in (-.0065,.0065) for a,b in ((-.010,-.003),(.092,-.010),(.092,-.004),(-.010,.003))],ORANGE,.0018)

# ---------- tuyauterie ----------
rt=.0252
def coude(p,q,s,rb=.052,r=rt,m=INOX):
    """coude à collets entre deux directions, p et s sur les axes, q au sommet"""
    p,q,s=V(p),V(q),V(s); a,b=(p-q).normalized(),(s-q).normalized(); tube([q+a*(rb+.004),q,q+b*(rb+.004)],r*1.10,m,rb,n=18)
    for w in (a,b): tour(q+w*(rb-.004),w,[(r,0),(r*1.24,0),(r*1.28,.003),(r*1.28,.017),(r*1.2,.021),(r,.021)],m,64,.0012)
# haut gauche : flexible bleu venant du compresseur
zA=1.632; p=piquage(-X,zA); q=raccord(p,-X,rt,INOX); xh=1.474; coude(q,(xh,C[1],zA),(xh,C[1],1.4)); f=V(xh,C[1],zA-.070); tour(f,-Z,[(rt,0),(.0305,0),(.0318,.003),(.0318,.045),(.0300,.048),(.0270,.048)],INOX,64,.0014); 
for i in range(3): tour(f-Z*(.010+i*.012),-Z,[(.0315,0),(.0335,.0015),(.0335,.0055),(.0315,.007)],INOX,64,.0006)
tube(lisse([(xh,C[1],zA-.085),(xh+.002,C[1],1.44),(xh-.002,C[1],1.30),(xh-.028,C[1],1.16),(1.385,C[1],1.05),(1.28,C[1],.985)]),.0272,BLEU,brut=True,seg=64)
# bas gauche : retour rigide et flexible noir
zB=.787; p=piquage(-X,zB); q=raccord(p,-X,rt,INOX); tube([q-X*-.004,(1.30,C[1],zB)],rt,INOX,brut=True); tour((1.392,C[1],zB),-X,[(rt,0),(.0335,0),(.0335,.030),(rt,.030)],INOX,64,.002)
zC=.668; coude((1.36,C[1],zC),(1.462,C[1],zC),(1.462,C[1],.5)); tube([(1.30,C[1],zC),(1.412,C[1],zC)],rt,INOX,brut=True); q=raccord((1.462,C[1],zC-.066),-Z,rt,INOX,.8); tour(q,-Z,[(rt,0),(.0305,0),(.0318,.003),(.0318,.040),(.0270,.043)],ZINC,64,.0014)
tube(lisse([(1.462,C[1],zC-.150),(1.466,C[1],.44),(1.450,C[1],.345),(1.395,C[1],.275),(1.29,C[1],.250)]),.0268,FNOIR,brut=True,seg=64)
# bas droite : entrée du sécheur
zD=.903; p=piquage(X,zD,.050); q=raccord(p,X,rt,INOX); tube([q-X*.004,(2.53,C[1],zD)],rt,INOX,brut=True); tour((2.532,C[1],zD),-X,[(rt,0),(.052,0),(.052,.012),(.036,.014),(.034,.034),(rt,.034)],NOIR,64,.002); [boulon((2.520,C[1]+.041*math.cos(rad(a)),zD+.041*math.sin(rad(a))),-X,.007,ZINC,False) for a in (45,135,225,315)]
# haut droite : descente puis conduite au-dessus du sécheur jusqu'aux filtres
yF,zF=.100,1.385; dR=V(2.4985-C[0],yF-C[1],0); dRn=dR.normalized(); p=piquage(dRn,1.624,.060); q=raccord(p,dRn,rt,INOX); S=V(2.4985,yF,1.624); tube([q-dRn*.004,S-dRn*.05],rt,INOX,brut=True); coude(q,S,S-Z); B=V(2.4985,yF,zF); tube([S-Z*.06,B+Z*.05],rt,INOX,brut=True); coude(S,B,B+X)
X1,X2=3.500,3.735; dm=.104; tube([B+X*.05,(X1-dm-.060,yF,zF)],rt,INOX,brut=True); raccord((X1-dm-.068,yF,zF),X,rt,INOX)
for x in (2.86,): tour((x-.016,yF,zF),X,[(rt,0),(.0335,0),(.0335,.032),(rt,.032)],INOX,64,.002)
for x in (2.70,3.16): tour((x-.010,yF,zF),X,[(rt-.001,0),(rt+.0045,0),(rt+.0045,.020),(rt-.001,.020)],ZINC,64,.001); boite((x-.010,yF-.006,1.309),(x+.010,yF+.006,zF-.020),ZINC,.001); boite((x-.032,yF-.020,1.3085),(x+.032,yF+.020,1.3135),ZINC,.001); [vis((x+a*.022,yF,1.3135),Z,ZINC,.0055) for a in (-1,1)]

# ---------- sécheur ----------
a0,a1,b0,b1,h0,h1=2.532,3.314,.068,.837,H-.006,1.309
boite((a0+.010,b0+.014,h0+.05),(a1-.006,b1-.006,h1-.010),FOND,0)
for a,b in ((a0,a0+.054),(a1-.052,a1)):
    for c1,c2 in ((b0,b0+.055),(b1-.055,b1)): boite((a,c1,h0),(b,c2,h1-.012),ANT,.005,4)
boite((a0+.05,b0+.0015,h0),(a1-.048,b0+.05,.2565),ANT,.004,4); boite((a0-.002,b0-.003,h1-.016),(a1+.002,b1+.002,h1),ANT,.005,4)
boite((a0+.0025,b0+.057,h0),(a0+.016,b1-.057,h1-.0195),ANT,.003); vb=[(z) for z in (.32,1.20)]
for z in (.30,1.22):
    for y in (b0+.085,b1-.085): tour((a0+.0025,y,z),-X,[(0,.0008),(.006,.0008),(.0066,.003),(.0088,.003),(.0095,.002),(.0095,0)],NOIR,32,.0005)
o=boite((a0+.0015,.20,.36),(a0+.012,.70,.62),ANT,.0015)
for i in range(9): z=.385+i*.0255; solide([(a0-.0085,.225,z),(a0-.0085,.675,z),(a0+.004,.675,z-.001),(a0+.004,.225,z-.001)]+[(a0-.0072,.225,z+.0015),(a0-.0072,.675,z+.0015),(a0+.004,.675,z+.016),(a0+.004,.225,z+.016)],ANT,.0006)
bf=b0-.0025; pg,pd=a0+.0575,a1-.0555; boite((pg,bf,.7085),(pd,b0+.014,h1-.0195),BLANC,.0028,4)
for x,z in ((pg+.042,1.250),(pd-.040,1.250),(pg+.042,.752),(pd-.040,.752)): verrou(x,z,bf,r=.0100)
colle(None,(2.866,bf,1.150),X,Z,.372,.372*912/2668,LN); colle(None,(2.925,bf,.772),X,Z,.350,.350*212/1400,TS)
cx=2.921; plaque((cx,bf,.943),X,Z,.222,.157,.0045,.008,NOIR); plaque((cx,bf-.004,.962),X,Z,.150,.075,.0015,.004,VERRE,.0005); colle(None,(cx,bf-.0056,.962),X,Z,.140,.0669,ES); [plaque((cx-.045+i*.030,bf-.0044,.892),X,Z,.018,.0125,.0022,.003,CLAIR,.0008) for i in range(4)]
# façade basse : 8 x 20 fentes réelles, batterie d'ailettes derrière
q0,q1=.2600,.7045; g0,g1,k0,k1=2.638,3.196,.281,.668; e=.0014; yy=(bf,b0+.012)
for a,b in (((pg,yy[0],q0),(g0,yy[1],q1)),((g1,yy[0],q0),(pd,yy[1],q1)),((g0-.002,yy[0],q0),(g1+.002,yy[1],k0)),((g0-.002,yy[0],k1),(g1+.002,yy[1],q1))): pass
bm=bmesh.new(); xs=[pg,g0]; zs=[q0,k0]; nx,nz=8,20; bx,bz=.0085,.0064; lx=(g1-g0-(nx-1)*bx)/nx; lz=(k1-k0-(nz-1)*bz)/nz
for i in range(nx): xs+=[g0+i*(lx+bx)+lx,g0+(i+1)*(lx+bx)]
for i in range(nz): zs+=[k0+i*(lz+bz)+lz,k0+(i+1)*(lz+bz)]
xs[-1]=pd; zs[-1]=q1; vv={(i,j):bm.verts.new((x,yy[0],z)) for i,x in enumerate(xs) for j,z in enumerate(zs)}
for i in range(len(xs)-1):
    for j in range(len(zs)-1):
        if i%2==1 and j%2==1: continue
        bm.faces.new((vv[i,j],vv[i+1,j],vv[i+1,j+1],vv[i,j+1]))
g=bmesh.ops.extrude_face_region(bm,geom=bm.faces[:]); bmesh.ops.translate(bm,vec=(0,.0022,0),verts=[v for v in g['geom'] if isinstance(v,bmesh.types.BMVert)])
bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); bmesh.ops.bevel(bm,geom=[ed for ed in bm.edges if len(ed.link_faces)==2 and ed.calc_face_angle()>.5],offset=.0006,segments=2,profile=.5,affect='EDGES',clamp_overlap=True); pose('grille',bm,BLANC)
boite((pg+.004,b0+.055,q0+.004),(pd-.004,b0+.060,q1-.004),FOND,0)
for i in range(120): x=g0+(g1-g0)*i/119; boite((x-.0004,b0+.034,k0),(x+.0004,b0+.055,k1),ALU,0)
for x,z in ((pg+.026,.686),(pd-.026,.686),(pg+.026,.2705),(pd-.026,.2705)): verrou(x,z,bf,r=.0075)
for x in (a0+.105,a1-.105): boite((x-.046,b0-.040,H-.002),(x+.046,b0+.004,H+.004),ZINC,.001); boite((x-.046,b0-.004,H),(x+.046,b0+.0015,H+.050),ZINC,.001); [boulon((x+a*.028,b0-.022,H+.004),Z,.0105,ZINC) for a in (-1,1)]; [vis((x+a*.028,b0-.004,H+.032),-Y,ZINC,.0062) for a in (-1,1)]

# ---------- supports et filtres ----------
boite((3.326,.070,H-.006),(3.372,.118,1.318),ANT,.005,4); boite((3.312,.056,H-.002),(3.392,.150,H+.008),ANT,.0018)
xp=3.955; boite((xp-.037,.063,H),(xp+.037,.137,.846),ANT,.007,4); boite((xp-.064,.040,H-.001),(xp+.064,.165,H+.010),ANT,.002); [boulon((xp+a*.051,.054,H+.010),Z,.0115,ZINC) for a in (-1,1)]
boite((3.368,.070,.573),(xp-.034,.130,.636),ANT,.006,4)
tour((3.340,yF,zF),X,[(rt-.001,0),(rt+.005,0),(rt+.005,.022),(rt-.001,.022)],ZINC,64,.001); boite((3.338,yF-.010,1.312),(3.364,yF+.010,zF-.020),ZINC,.001)
for xf in (X1,X2):
    c=(xf,yF,0); bz_=1.300
    tour(c,Z,[(0,1.452),(.040,1.452),(.044,1.446),(.066,1.440),(.0855,1.424),(.0880,1.412),(.0880,1.318),(.0905,1.314),(.0905,bz_),(0,bz_)],ANT,128,.003)
    for a in range(12): n=dir_(a*30+15); s=V(-n.y,n.x,0); q=V(xf,yF,1.445); solide([q+n*r_+s*w+Z*h_ for h_,r_,w in ((-.004,.030,-.003),(-.004,.030,.003),(-.030,.0855,.003),(-.030,.0855,-.003),(.0035,.030,-.0022),(.0035,.030,.0022),(-.0195,.0840,.0022),(-.0195,.0840,-.0022))],ANT,.0012)
    for sg in (-1,1): tour((xf+sg*.060,yF,zF),X*sg,[(0,0),(.046,0),(.046,.030),(.042,.034),(.042,dm-.060),(0,dm-.060)],ANT,64,.002)
    tour(c,Z,[(0,bz_-.001),(.0900,bz_-.001),(.0900,bz_-.030),(.0860,bz_-.034),(0,bz_-.034)],ANT,128,.0015)
    for a in range(36): n=dir_(a*10); solide([V(xf,yF,0)+n*r_+V(-n.y,n.x,0)*w+Z*h_ for h_ in (bz_-.029,bz_-.003) for r_,w in ((.088,-.0035),(.088,.0035),(.0935,.0028),(.0935,-.0028))],ANT,.0010)
    zb0=.838; tour(c,Z,[(.0800,bz_-.030),(.0800,bz_-.060),(.0775,.905),(.0755,.880),(.066,.856),(.046,.842),(.024,zb0),(0,zb0)],ANT,128,.006,8)
    for a in range(16): n=dir_(a*22.5+4); w_=.0028; solide([V(xf,yF,0)+n*r_+V(-n.y,n.x,0)*w+Z*h_ for h_,ra,rb_ in ((.900,.0745,.0822),(bz_-.050,.0770,.0845)) for r_,w in ((ra,-w_),(ra,w_),(rb_,w_*.7),(rb_,-w_*.7))],ANT,.0010)
    colle_cyl((xf,yF),.0880,rad(-15),1.368,.112,.112*912/2668,LB,.0007,24)
    # purge automatique et tube de rejet
    tour(c,Z,[(0,zb0+.002),(.017,zb0+.002),(.017,zb0-.010),(.0125,zb0-.013),(.0125,zb0-.020),(.0205,zb0-.024),(.0205,zb0-.066),(.0165,zb0-.074),(.009,zb0-.078),(0,zb0-.078)],NOIR,64,.0015); prisme((xf,yF,zb0-.023),Z,.0175,.011,LAITON); tour((xf,yF,zb0-.076),-Z,[(0,0),(.0075,0),(.0075,.012),(.0058,.014),(.0058,.026),(0,.026)],LAITON,32,.0008)
    tube(lisse([(xf,yF,zb0-.098),(xf+.001,yF,.700),(xf+.010,yF+.012,.664),(xf+.034,yF+.044,.648),(xf+.085,yF+.050,.644),(xf+.16,yF+.050,.643)]),.0042,CAOU,brut=True,seg=20)
    # indicateur de colmatage
    prisme((xf,yF,1.450),Z,.013,.012,LAITON); g=V(xf,yF-.012,1.482); nn=dir_(-16); cyl((xf,yF,1.460),(xf,yF,1.478),.007,LAITON); tour(g,nn,[(0,0),(.0225,0),(.0245,.002),(.0245,.017),(.0225,.019),(.0215,.0165),(0,.0165)],NOIR,64,.001); colle(None,g+nn*.0165,Z.cross(nn).normalized(),Z,.042,.042,IND,.0004)
tube([(X1+dm-.004,yF,zF),(X2-dm+.004,yF,zF)],rt*1.05,INOX,brut=True); tour((X1+dm-.001,yF,zF),X,[(rt,0),(.0335,0),(.0335,X2-X1-2*dm+.002),(rt,X2-X1-2*dm+.002)],INOX,64,.002)
q=raccord((X2+dm,yF,zF),X,rt,INOX,.62); T=V(xp,yF,zF); coude(q,T,T-Z,.046); tube([T-Z*.04,(xp,yF,.880)],rt,INOX,brut=True)
tour((xp,yF,.846),Z,[(0,0),(.066,0),(.066,.013),(0,.013)],ANT,72,.002); tour((xp,yF,.859),Z,[(0,0),(.066,0),(.066,.013),(.036,.015),(.033,.040),(rt,.043)],INOX,72,.002)
for a in range(4): n=dir_(a*90+45); boulon(V(xp,yF,.872)+n*.050,Z,.0095,ZINC); prisme(V(xp,yF,.836)+n*.050,Z,.0093,.010,ZINC)

# ---------- mur et sol ----------
YW,ZP=4.980,.372
k=N('bardage'); p=k.pos(); s=k.n('ShaderNodeSeparateXYZ'); k.l(p,s.inputs[0]); mp=k.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(6,6,.35); k.l(p,mp.inputs[0]); tr=k.bruit(mp.outputs[0],1.6,6,.6); gr=k.bruit(p,.55,4,.55)
co=k.rampe(k.math('ADD',k.math('MULTIPLY',tr,.45),k.math('MULTIPLY',gr,.55)),(.32,(.285,.322,.365)),(.68,(.365,.402,.445))); co=k.mel(k.math('MULTIPLY',k.borne(s.outputs[2],ZP,ZP+.8,1,0),k.borne(tr,.35,.7,.1,.6)),co,(.27,.275,.275)); b=k.bsdf(Base_Color=co,Roughness=k.borne(tr,.3,.7,.40,.55)); BARD=k.m
def beton(nom,c0,c1,ech,rel=.25,sol=False):
    k=N(nom); p=k.pos(); n1=k.bruit(p,ech*.42,5,.62); n2=k.bruit(p,ech*3.2,8,.70); n3=k.bruit(p,ech*46,4,.7); n4=k.bruit(p,ech*230,2,.6)
    f=k.math('ADD',k.math('ADD',k.math('MULTIPLY',n1,.46),k.math('MULTIPLY',n2,.34)),k.math('ADD',k.math('MULTIPLY',n3,.12),k.math('MULTIPLY',n4,.08))); mi=tuple((a+b)/2 for a,b in zip(c0,c1)); co=k.rampe(f,(.405,c0),(.50,mi),(.595,c1))
    v=k.n('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=ech*24; k.l(p,v.inputs['Vector']); co=k.mel(k.math('MULTIPLY',k.borne(v.outputs[0],.0,.16,1,0),k.borne(n2,.50,.60,0,.45)),co,tuple(a*.42 for a in c0)); h=k.math('ADD',k.math('MULTIPLY',n3,.6),k.math('MULTIPLY',n2,.8))
    if sol:
        # auréoles d'eau séchée
        a=k.math('ABSOLUTE',k.math('SUBTRACT',k.bruit(p,.75,3,.55),.5)); co=k.mel(k.math('MULTIPLY',k.borne(a,.0,.012,1,0),k.borne(n2,.46,.60,0,.30)),co,tuple(x*.62 for x in c0)); co=k.mel(k.borne(k.bruit(p,.62,3,.5),.52,.66,0,.34),co,tuple(x*.70 for x in c0))
        # balayage fin dans un sens
        mp=k.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.2,58,1); mp.inputs['Rotation'].default_value=(0,0,.09); k.l(p,mp.inputs[0]); ba=k.bruit(mp.outputs[0],3.2,4,.6); co=k.mel(k.borne(ba,.35,.65,.0,.22),co,tuple(x*1.12 for x in c1)); h=k.math('ADD',h,k.math('MULTIPLY',ba,.9))
    b=k.bsdf(Base_Color=co,Roughness=k.borne(n2,.3,.7,.60,.88)); k.relief(b,h,rel,.004); return k.m
SOL=beton('sol',(.190,.181,.168),(.445,.427,.398),1.,.34,True); PLI=beton('soubassement',(.290,.284,.272),(.450,.440,.422),1.3,.2)
pas=.2462; x=.431-pas*14; pr=[]
while x<13: pr+=[(x-.034,0),(x-.0135,-.030),(x+.0135,-.030),(x+.034,0)]; x+=pas
pr=conge([(-4,0)]+pr+[(13.2,0)],.0045,3); bm=bmesh.new(); lo=[bm.verts.new((a,YW+b,ZP+.012)) for a,b in pr]; hi=[bm.verts.new((a,YW+b,5.2)) for a,b in pr]; [bm.faces.new((lo[i],lo[i+1],hi[i+1],hi[i])) for i in range(len(pr)-1)]; pose('bardage',bm,BARD,50,False)
boite((-4,YW-.050,ZP-.002),(13.2,YW+.05,ZP+.004),BARD,.001); boite((-4,YW-.052,ZP-.018),(13.2,YW-.049,ZP+.004),BARD,.0006); boite((-4,YW-.012,-.05),(13.2,YW+.3,ZP),PLI,.006)
x=.431-pas*14
while x<9.5: [vis((x+.050,YW,z),-Y,ZINC,.0055) for z in (ZP+.07,1.72,3.05)]; x+=pas
gx=[-9.2,-5.3,-1.62,2.35,6.28,10.2,14.]; gy=[-12,-7.4,-3.9,-1.05,2.62,YW-.014]
for a,b in zip(gx,gx[1:]):
    for c1,c2 in zip(gy,gy[1:]): boite((a+.0035,c1+.0035,-.12),(b-.0035,c2-.0035,0),SOL,.0045,3)
boite((-30,-30,-.2),(30,YW,-.1),FOND,0)

# ---------- ciel, soleil voilé et cour en face (reflets) ----------
S_=bpy.context.scene; w=D.worlds.new('ciel'); S_.world=w; w.use_nodes=True; t=w.node_tree; t.nodes.clear(); k=N.__new__(N); k.t=t; ou=t.nodes.new('ShaderNodeOutputWorld'); bg=t.nodes.new('ShaderNodeBackground'); t.links.new(bg.outputs[0],ou.inputs[0])
v=k.n('ShaderNodeTexCoord').outputs['Generated']; s=k.n('ShaderNodeSeparateXYZ'); k.l(v,s.inputs[0]); mp=k.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,2.6); k.l(v,mp.inputs[0]); nu=k.bruit(mp.outputs[0],1.7,6,.55)
base=k.rampe(s.outputs[2],(.0,(.62,.66,.70)),(.10,(.80,.84,.88)),(.45,(.66,.76,.90)),(1.,(.42,.56,.78))); co=k.mel(k.borne(nu,.40,.62,0,.92),base,(1.,.99,.97)); k.l(co,bg.inputs[0]); bg.inputs[1].default_value=float(os.environ.get('CIEL',.68))
so=D.lights.new('soleil','SUN'); so.energy=float(os.environ.get('SOLEIL',4.3)); so.angle=rad(float(os.environ.get('ANGLE',5))); so.color=(1.,.955,.89); o=D.objects.new('soleil',so); S_.collection.objects.link(o)
az,el=rad(float(os.environ.get('AZ',27))),rad(float(os.environ.get('EL',44))); dv=V(math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)); o.rotation_mode='QUATERNION'; o.rotation_quaternion=Z.rotation_difference(dv)
MUR=plastique('mur en face',(.23,.225,.215),.8,0); SOM=plastique('sombre',(.06,.065,.07),.6,0)
boite((-16,-24,0),(-3.5,-19,5.2),MUR,0); boite((2.5,-27,0),(19,-21,4.0),MUR,0); boite((5,-20.98,0),(9,-20.9,3.2),SOM,0); boite((-13,-18.98,0),(-9,-18.9,3.),SOM,0); boite((-14,-12,0),(-11,6,4.2),MUR,0)

# ---------- caméra et rendu ----------
c=D.cameras.new('cam'); c.sensor_width=36; c.lens=K.f/1100*36; c.shift_y=-(331.5-K.cy)/1100; c.clip_start=.1; c.dof.use_dof=True; c.dof.focus_distance=6.95; c.dof.aperture_fstop=5.6
o=D.objects.new('cam',c); o.location=(K.x,K.y,K.h); o.rotation_euler=(math.pi/2,0,-K.a); S_.collection.objects.link(o); S_.camera=o
if __name__=='__main__':
    f,l,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); r_=S_.render; r_.engine='CYCLES'; r_.resolution_x=l; r_.resolution_y=round(l*663/1100); r_.filepath=f; r_.image_settings.file_format='PNG'; r_.image_settings.color_depth='16' if l>=2000 else '8'; r_.film_transparent=False
    if len(sys.argv)>4: a,b,c_,d_=[float(v)/100 for v in sys.argv[4:8]]; r_.use_border=True; r_.use_crop_to_border=True; r_.border_min_x,r_.border_max_x,r_.border_min_y,r_.border_max_y=a,c_,1-d_,1-b
    y=S_.cycles; y.device='CPU'; y.samples=n; y.use_adaptive_sampling=True; y.adaptive_threshold=float(os.environ.get('SEUIL',.02)); y.use_denoising=True; y.denoiser='OPENIMAGEDENOISE'; y.denoising_input_passes='RGB_ALBEDO_NORMAL'; y.denoising_prefilter='ACCURATE'; y.max_bounces=8; y.diffuse_bounces=4; y.glossy_bounces=5; y.transparent_max_bounces=12; y.caustics_reflective=False; y.caustics_refractive=False; y.sample_clamp_indirect=6
    vs=S_.view_settings; vs.view_transform='AgX'; vs.look=os.environ.get('LOOK','AgX - Medium High Contrast'); vs.exposure=float(os.environ.get('EXPO',.46)); r_.threads_mode='AUTO'
    t0=time.time(); print('objets',len(D.objects),'sommets',sum(len(m.vertices) for m in D.meshes)); bpy.ops.render.render(write_still=True); print('rendu',round(time.time()-t0),'s')
