# Assemble le plan 1 : fond fixe + zone recalculée, traits noirs, étalonnage, retournement. comp.py <dossier de sortie> [i0 i1]
import sys, os; from encre import *; from concurrent.futures import ProcessPoolExecutor as PX; from functools import lru_cache
W,H=1080,1920; F='f1/'
gr=lambda a:np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).resize((W,H),Image.LANCZOS)).astype(np.float32)/255
def etal(a):   # étalonnage : vert plus profond, peau plus chaude, léger contraste
    l=(a@np.array([.30,.59,.11],np.float32))[...,None]; a=l+(a-l)*1.16; a=np.clip(a,0,1); a=a+.10*(a*a*(3-2*a)-a); return np.clip(a*np.array([1.03,1.02,.985],np.float32),0,1)
def couche(c,i,n): return lire(F+c),encre(lire(F+i),lire(F+n),W,H,1.15)[0]
@lru_cache(4)
def fixe(k): return couche('fond_2.60.png','fondid_0260.png','fondnor_0260.png') if k=='fond' else couche('plein_1.00.png','pleinid_0100.png','pleinnor_0100.png')
def rampe(n,a,b,d):   # 0 → 1 → 0 entre a et b (fractions), fondu de d pixels vers l'intérieur ; pas de fondu au bord de l'image
    p=(np.arange(n)+.5); x=np.ones(n)
    if a>0: x=np.minimum(x,(p-a*n)/d)
    if b<1: x=np.minimum(x,(b*n-p)/d)
    return np.clip(x,0,1).astype(np.float32)
def une(i,O):
    im,ink=(x.copy() for x in fixe('fond'))
    def pose(c,x0,x1,y0,y1,mg=.004):   # colle une couche dans la zone (image finale, y depuis le haut)
        nonlocal im,ink
        for n_,(A,B) in enumerate(((im,c[0]),(ink,c[1]))):
            h,w=A.shape[:2]; X=rampe(w,max(0,x0+mg) if x0>0 else 0,min(1,x1-mg) if x1<1 else 1,.010*w)[::-1]; Y=rampe(h,y0+mg if y0>0 else 0,y1-mg if y1<1 else 1,.012*h); k=np.outer(Y,X).astype(np.float32); k=k[...,None] if A.ndim==3 else k; R=A*(1-k)+B*k
            if n_: ink=R
            else: im=R
    if i is not None:
        a=couche(f'a_{i:04d}.png',f'aid_{i:04d}.png',f'anor_{i:04d}.png')
        if i<31: pose(a,0,1,.28,1)
        else:   # devant la truelle : joint encore plein ; derrière : ligne propre
            u=min(1,max(0,(i/30-1.15)/1.30)); tip=.5-(.215-.45*(.5-.5*np.cos(np.pi*u)))/.300
            if tip+.62<1: pose(fixe('plein'),tip+.55,1,.48,.80)
            if tip-.08<1: pose(a,max(0,tip-.08),min(1,tip+.62),.48,1)
    im=etal(gr(im)); im=im*(1-ink[...,None]*.94)+np.array([.055,.05,.043],np.float32)*ink[...,None]*.94; n=75 if i is None else i
    Image.fromarray((im[:,::-1]*255+.5).astype('uint8')).save(f'{O}/{n:03d}.jpg',quality=90,subsampling=0); return n
if __name__=='__main__':
    O=sys.argv[1]; os.makedirs(O,exist_ok=True); a,b=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (0,76); L=[i for i in range(a,b) if os.path.exists(F+f'anor_{i:04d}.png') and i<75]+[None]
    with PX(2) as p: print('images',len(list(p.map(une,L,[O]*len(L)))))
