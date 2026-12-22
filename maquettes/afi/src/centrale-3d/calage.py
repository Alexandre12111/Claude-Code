"""Calage de la caméra sur la photo d'origine (image de référence 1100 x 663) par moindres carrés (numpy seul)."""
import numpy as np
W,H=1100,663
# points relevés dans les agrandissements, ramenés au repère 1100 x 663
c=lambda x,y:(x/2.8958,145+y/2.8958)      # zoom compresseur
r=lambda x,y:(418+x/2.6316,13+y/2.6316)   # zoom réservoir
s=lambda x,y:(660+x/3.2258,198+y/3.2258)  # zoom sécheur
class Cam:
    def __init__(k,p): k.x,k.y,k.h,k.a,k.f,k.cy=p; k.F=np.array([np.sin(k.a),np.cos(k.a)]); k.R=np.array([np.cos(k.a),-np.sin(k.a)])
    def pt(k,X,Y,Z):
        v=np.array([X-k.x,Y-k.y]); d=v@k.F; return np.array([W/2+k.f*(v@k.R)/d, k.cy-k.f*(Z-k.h)/d])
    def plan(k,px,py,**q):
        u=(px-W/2)/k.f; w=(k.cy-py)/k.f; D=np.array([*(k.F+u*k.R),w]); O=np.array([k.x,k.y,k.h]); (n,v),=q.items(); i='XYZ'.index(n); t=(v-O[i])/D[i]; return O+t*D
def ajuste(f,p,n=60):
    p=np.array(p,float); lam=1e-3; e=f(p); E=e@e
    for _ in range(n):
        J=np.array([(f(p+np.eye(len(p))[i]*1e-5)-e)/1e-5 for i in range(len(p))]).T
        A=J.T@J; d=np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-9),-J.T@e); e2=f(p+d); E2=e2@e2
        if E2<E: p,e,E,lam=p+d,e2,E2,lam/3
        else: lam*=4
    return p,e
# inconnues : caméra (x,y,a,f,cy) avec h imposé à 1,05 m, châssis (L,P,Hc), caisson (x0,y0,l,p,z0,z1,bandeau)
h=1.05
O=[((0,0,0),c(160,1435)),((0,0,'Hc'),c(172,1262)),(('L',0,0),s(1365,1222)),(('L',0,'Hc'),s(1365,1070)),((0,'P',0),c(28,1280)),((0,'P','Hc'),c(38,1130)),
   (('x0','y0','z1'),c(185,78)),(('x0','yp','z1'),c(78,128)),(('x1','y0','z1'),c(1245,113)),(('x0','y0','z0'),c(172,1160)),(('x1','y0','z0'),c(1245,1110))]
nom=['cx','cy_','a','f','py','L','P','Hc','x0','y0','x1','yp','z0','z1']
def dec(p): return dict(zip(nom,p))
def cam(p): q=dec(p); return Cam([q['cx'],q['cy_'],h,q['a'],q['f'],q['py']])
def res(p):
    q=dec(p); k=cam(p); g=lambda v:q[v] if isinstance(v,str) else v
    e=np.concatenate([k.pt(*map(g,P))-np.array(I) for P,I in O])
    return np.concatenate([e,[(q['py']-331.5)*.05,(q['f']-1821)*.002]])
p0=[-1.2,-6.0,.41,1821,331.5,4.28,1.4,.2,.03,.05,1.4,.9,.3,1.6]
p,e=ajuste(res,p0)
if __name__=='__main__':
    for n,v in dec(p).items(): print(f'{n:4s} {v:9.4f}')
    print('écart moyen px',np.sqrt((e**2).mean()).round(2),'max',abs(e).max().round(2))
K=cam(p); Q=dec(p)
