# Assemblage des plans tout Blender : fond fixe + zones, traits noirs, étalonnage, photos dans l'écran du plan 3. comp3d.py <plan|tous> <dossier de sortie> [images]
import sys, os, json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..'); from encre import *; from functools import lru_cache; from concurrent.futures import ProcessPoolExecutor as PX
ICI=os.path.dirname(os.path.abspath(__file__)); F=os.environ.get('F2',ICI+'/../f2')+'/'; PH=os.environ.get('PHOTOS',''+ICI+'/../../photos')+'/'; W,H=1080,1920; exec(open(ICI+'/reperes.py').read())
gr=lambda a:np.asarray(Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).resize((W,H),Image.LANCZOS)).astype(np.float32)/255
def etal(a):
    l=(a@np.array([.30,.59,.11],np.float32))[...,None]; a=l+(a-l)*1.16; a=np.clip(a,0,1); a=a+.10*(a*a*(3-2*a)-a); return np.clip(a*np.array([1.03,1.02,.985],np.float32),0,1)
MUET={'p2':(5,82),'p3':(),'p5':(11,14),'p6':(20,23,95,99),'p4':()}; EPA={'p2':1.1,'p3':1.9,'p4':1.0,'p5':1.25,'p6':1.1}
def retire(m,q,ids):   # efface les traits des objets « muets » (grains, mur flou) et de leurs bords
    k=np.isin(q,ids).astype(np.float32); k=np.asarray(Image.fromarray(k).resize((W,H),Image.BILINEAR)); return m*(1-np.clip(k*1.6,0,1))
@lru_cache(12)
def couche(p,i):
    a=gr(lire(F+f'{p}_{i:04d}.png')); idp,nor=lire(F+f'{p}id_{i:04d}.png'),lire(F+f'{p}nor_{i:04d}.png')
    if p=='p2':   # les grains gardent leur couleur : on les bouche avant de chercher les contours
        q=np.round(idp[...,0]*255).astype(int); g=np.isin(q,(5,)); from scipy.ndimage import distance_transform_edt as DT, median_filter as MF; ix=DT(g,return_distances=False,return_indices=True); idp=idp[ix[0],ix[1]]; nor=nor[ix[0],ix[1]]; nor=MF(nor,(3,3,1))
    if p=='p3':   # téléphone légèrement flou au bord : contours lissés, pas de trait sur le mur ni dans les biseaux
        from scipy.ndimage import median_filter as MF; q=np.round(idp[...,0]*255).astype(int); q=np.where(np.isin(q,(60,66)),q,9); fl=G((q!=9).astype(np.float32),3.)>.5; ec=G((q==66).astype(np.float32),2.2)>.5; q=np.where(ec,66,np.where(fl,60,9)); idp=np.repeat((q/255.)[...,None],3,2).astype(np.float32); nor=np.zeros_like(nor)+np.array([.5,.5,1],np.float32)
    if p=='p6':   # fourrure : les brins isolés prennent le numéro de leur voisinage
        from scipy.ndimage import median_filter as MF; q=np.round(idp[...,0]*255).astype(int); m=MF(q,5); h=np.isin(q,(20,23))|np.isin(m,(20,23)); idp=np.where(h[...,None],m[...,None]/255.,idp).astype(np.float32)
    e,q=encre(idp,nor,W,H,min(EPA[p],1.3),MUET[p])
    pass
    return a,e,q
def rampe(n,a,b,d):
    p=(np.arange(n)+.5); x=np.ones(n)
    if a>0: x=np.minimum(x,(p-a*n)/d)
    if b<1: x=np.minimum(x,(b*n-p)/d)
    return np.clip(x,0,1).astype(np.float32)
def pose(b,c,z):   # z : zone Blender (x0,x1,y0,y1), y depuis le bas ; image non retournée
    x0,x1,y0,y1=z; k=np.outer(rampe(H,1-y1+.004 if y1<1 else 0,1-y0-.004 if y0>0 else 1,.014*H),rampe(W,x0+.004 if x0>0 else 0,x1-.004 if x1<1 else 1,.012*W)); return b[0]*(1-k[...,None])+c[0]*k[...,None],b[1]*(1-k)+c[1]*k
fondu=lambda a,b,u:(a[0]*(1-u)+b[0]*u,a[1]*(1-u)+b[1]*u)
def fini(im,ink,flop,f,garde=None):
    e=etal(im) if garde is None else etal(im)*(1-garde[1][...,None])+garde[0]*garde[1][...,None]; e=e*(1-ink[...,None]*.94)+np.array([.055,.05,.043],np.float32)*ink[...,None]*.94; e=e[:,::-1] if flop else e; Image.fromarray((np.clip(e,0,1)*255+.5).astype('uint8')).save(f,quality=91,subsampling=0)
ZD=(0,1,.50,1); ZP=(.14,.86,.28,.95); ZB=(0,1,0,.60); Z6a=(0,1,0,.70); Z6b=Z6a
S2=[(120,164),(179,215),(230,244),(259,306)]
def plan2(i):
    for a,b in S2:
        if a<=i<=b: return fondu(couche('p2',a),couche('p2',b),(i-a)/(b-a))
    for (a,b),(c,d) in zip(S2,S2[1:]):
        if b<i<c: return pose(fondu(couche('p2',b),couche('p2',c),(i-b)/(c-b)),couche('p2',i),ZD)
    return couche('p2',120 if i<120 else 306)[:2]
@lru_cache(1)
def photos():
    R=[]
    for n,fx in (('deux',.12),('hero',.08),('trois',.84)):
        im=Image.open(PH+n+'.jpg').convert('RGB'); h=2050; hi=1560; w=int(im.width*hi/im.height); im=im.resize((w,hi),Image.LANCZOS); cw=946; x=int((w-cw)*fx); pg=Image.new('RGB',(cw,h),(246,247,249)); pg.paste(im.crop((x,0,x+cw,hi)),(0,0)); R.append(pg)
    return R
def homog(src,dst):   # transformation perspective : coefficients pour PIL (sortie → entrée)
    A=[];B=[]
    for (x,y),(X_,Y_) in zip(dst,src): A+=[[x,y,1,0,0,0,-X_*x,-X_*y],[0,0,0,x,y,1,-Y_*x,-Y_*y]]; B+=[X_,Y_]
    return np.linalg.solve(np.array(A,float),np.array(B,float))
def coins():
    d={}
    for l in open(F+'p3_ecran.txt'): i,P=json.loads(l); P=sorted(P,key=lambda p:p[1]); h,b=sorted(P[:2]),sorted(P[2:]); d[i]=[h[0],h[1],b[1],b[0]]
    return d
io=lambda u:(lambda u:u*u*(3-2*u))(min(1,max(0,u))); out_=lambda u:1-(1-min(1,max(0,u)))**3
def plan3(i):
    t=i/30; k=min(317,max(294,i)); a,e,q=couche('p3',k); C_=coins()[k]; w,h=946,2050; OU=T_['s3']+.42; g1=T_['ouv']+.12; g2=max(g1+1.15,T_['s4']-1.35); gl=io((t-g1)/.42)+io((t-g2)/.42); pg=Image.new('RGB',(w,h),(9,10,12)); P=photos()
    for n,im in enumerate(P):
        dx=int(round((n-gl)*w))
        if abs(dx)<w: z=1+.035*(t-10)/6; im2=im if z<=1.0005 else im.transform((w,h),Image.AFFINE,(1/z,0,w/2*(1-1/z),0,1/z,h*.35*(1-1/z)),Image.BILINEAR); pg.paste(im2,(dx,0))
    if t<OU+.9:   # la photo s'ouvre en carreaux
        m=Image.new('L',(w,h),0); from PIL import ImageDraw; d=ImageDraw.Draw(m); n,l=4,8; cw,ch=w/n,h/l
        for x in range(n):
            for y in range(l):
                u=out_((t-OU-.045*(x+y))/.24)
                if u>0: d.rectangle([x*cw+cw/2*(1-u),y*ch+ch/2*(1-u),x*cw+cw/2*(1+u),y*ch+ch/2*(1+u)],fill=255)
        pg=Image.composite(pg,Image.new('RGB',(w,h),(9,10,12)),m)
    co=homog([(0,0),(w,0),(w,h),(0,h)],C_); sc=pg.transform((W,H),Image.PERSPECTIVE,co,Image.BICUBIC); m=np.asarray(Image.fromarray((q==66).astype(np.float32)).resize((W,H),Image.BICUBIC)); m=np.clip((G(np.clip(m,0,1),.7)-.35)/.3,0,1); s=np.asarray(sc).astype(np.float32)/255; refl=np.clip(a-.13,0,1); s=np.clip(s*.97+refl*.55,0,1); return a,e,(s,m)
def plan4(i):
    if i<=549: return couche('p4',max(474,i))[:2]
    if i<572: return couche('p4',549)[:2]
    return pose(couche('p4',549),couche('p4',min(591,i)),ZP)
def plan5(i):
    return couche('p5',654)[:2] if i<671 or i>720 else pose(couche('p5',654),couche('p5',i),ZB)
def boucle(i):   # sonnerie : 0,78 s de vibration, 0,32 s de repos ; les 20 premières images sont uniques (poussière éjectée)
    if i<729: return 725
    if i<=748: return i
    return 749+(i-749)%4 if ((i-729)/30)%1.1<.78 else 760
def plan7(i): return couche('p2',boucle(i))[:2]
def im6(i): return max(840,i) if i<=890 else 890+2*((i-890)//2) if i<936 else 936+2*(((i-936)//2)%23)
def plan6(i):
    k=im6(i); return couche('p6',840)[:2] if k==840 else pose(couche('p6',840),couche('p6',k),Z6a)
PL={'p2':(plan2,0,range(113,307)),'p3':(plan3,0,range(293,487)),'p4':(plan4,1,range(473,667)),'p5':(plan5,1,range(653,725)),'p7':(plan7,0,range(724,847)),'p6':(plan6,0,range(833,1020))}
CLE={'p5':lambda i:654 if i<671 or i>720 else i,'p7':boucle,'p6':im6,'p4':lambda i:max(474,i) if i<=549 else 549 if i<572 else min(591,i)}   # images identiques : calculées une seule fois
def une(a):
    p,i,O=a; r=PL[p][0](i); fini(r[0],r[1],PL[p][1],f'{O}/{p}_{i:04d}.jpg',r[2] if len(r)>2 else None); return i
if __name__=='__main__':
    p,O=sys.argv[1],sys.argv[2]; os.makedirs(O,exist_ok=True)
    for p in (PL if p=='tous' else [p]):
        L=[int(v) for v in sys.argv[3].split(',')] if len(sys.argv)>3 else list(PL[p][2]); vu={}; faire=[]; lien=[]
        for i in L:
            k=CLE[p](i) if p in CLE else i
            if k in vu: lien.append((vu[k],i))
            else: vu[k]=i; faire.append((p,i,O))
        with PX(int(os.environ.get('CP','4'))) as x: n=len(list(x.map(une,faire,chunksize=6)))
        for a,b in lien:
            d=f'{O}/{p}_{b:04d}.jpg'
            if os.path.lexists(d): os.remove(d)
            os.link(f'{O}/{p}_{a:04d}.jpg',d)
        print(p,n,'calculées',len(lien),'répétées',flush=True)
