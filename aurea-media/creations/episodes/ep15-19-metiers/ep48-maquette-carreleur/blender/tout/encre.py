# Traits noirs de bande dessinée : contours tirés des passes objet et normales de Blender.
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, zoom, maximum_filter as MX
def lire(f): return np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255
def encre(idp,nor,W,H,ep=1.,muets=()):   # renvoie le masque d'encre (0 à 1) à la taille W x H ; muets : numéros d'objets sans trait entre eux
    q=np.round(idp[...,0]*255).astype(int); n=nor*2-1; l=np.linalg.norm(n,axis=-1); n=n/np.maximum(l,1e-3)[...,None]; e=np.zeros(q.shape,np.float32); d=np.zeros(q.shape,np.float32); m=np.isin(q,muets)
    for ax in(0,1):
        a=np.roll(q,-1,ax); am=np.roll(m,-1,ax); e=np.maximum(e,(a!=q)&~(m&am)); b=np.roll(n,-3,ax); c=1-(b*n).sum(-1); d=np.maximum(d,np.where((np.roll(q,-3,ax)==q)&~m,c,0))
    e[:,-1]=e[-1]=0; d[:,-4:]=0; d[-4:]=0
    k=W/q.shape[1]; up=lambda x:np.asarray(Image.fromarray(x).resize((W,H),Image.BICUBIC)); s=1.5*ep*W/1080
    if ep>1.3:   # trait épais (mains détourées) : on élargit la ligne avant de l'adoucir
        r=max(1,int(round(1.5*ep*W/1080))); y,x=np.ogrid[-r:r+1,-r:r+1]; rond=x*x+y*y<=r*r+.5; gros=lambda m:np.clip((G(MX((m>.3).astype(np.float32),footprint=rond),1.)-.25)/.5,0,1); return np.maximum(gros(up(e.astype(np.float32))),gros(up((d>.8).astype(np.float32)))*.8),q
    E=np.clip((G(up(e.astype(np.float32)),s)-.13)/.16,0,1); D=np.clip((G(up(np.clip((d-.55)/.5,0,1)),s*.8)-.25)/.3,0,1); return np.maximum(E,D*.85),q
