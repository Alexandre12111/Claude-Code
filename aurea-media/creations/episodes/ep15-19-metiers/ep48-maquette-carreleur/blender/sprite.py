# Main ou pouce sur fond transparent, avec traits noirs : sprite.py <entrée> <sortie.png> [largeur]
import sys; from encre import *; from comp import etal
e,o=sys.argv[1:3]; im=Image.open(f'sp/{e}_0.50.png').convert('RGBA'); W,H=im.size; a=np.asarray(im).astype(np.float32)/255; ink,q=encre(lire(f'sp/{e}id_0050.png'),lire(f'sp/{e}nor_0050.png'),W,H,float(sys.argv[3]))
al=np.maximum(a[...,3],ink)[...,None]; c=etal(a[...,:3])*(1-ink[...,None])+np.array([.055,.05,.043])*ink[...,None]; r=(np.dstack([c,al])[:,::-1]*255+.5).clip(0,255).astype('uint8'); I=Image.fromarray(r); print(I.size,I.getbbox()); I.save(o,optimize=True)
