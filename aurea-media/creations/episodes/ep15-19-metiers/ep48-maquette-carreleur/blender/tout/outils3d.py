# Outils communs des plans 3D de l'épisode 48 (exécutés après le noyau : matières, carreaux, lumière, caméra)
import json, numpy as np, base64
B48=os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else os.environ['S']+'/tout'
F_BRI=bpy.data.fonts.load(os.environ['S']+'/tout/bricolage800.ttf'); F_BAN=bpy.data.fonts.load(os.environ['S']+'/tout/bangers.ttf')
def mat(nom,c,rug=.5,met=0,coat=0,emi=None,force=1,sheen=0,sss=0,bosse=None):
    k=N(nom); b=k.b.inputs; b['Base Color'].default_value=(*c,1); b['Roughness'].default_value=rug; b['Metallic'].default_value=met; b['Coat Weight'].default_value=coat; b['Coat Roughness'].default_value=.06; b['Sheen Weight'].default_value=sheen; b['Subsurface Weight'].default_value=sss; b['Subsurface Radius'].default_value=(.006,.003,.002); b['Subsurface Scale'].default_value=1
    if emi: b['Emission Color'].default_value=(*emi,1); b['Emission Strength'].default_value=force
    if bosse: tc=k.n('ShaderNodeTexCoord'); n=k.n('ShaderNodeTexNoise',Scale=bosse[0],Detail=4); k.l(tc.outputs['Object'],n.inputs['Vector']); k.l(k.bosse(n.outputs['Fac'],bosse[1],bosse[2]),k.b.inputs['Normal'])
    return k.m
def m_image(nom,f,force=1.,rug=.25,emission=True):   # image plaquée par les UV
    k=N(nom); im=k.n('ShaderNodeTexImage'); im.image=bpy.data.images.load(f) if isinstance(f,str) else f; im.extension='EXTEND'
    if emission: k.l(im.outputs[0],k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value=force; k.b.inputs['Base Color'].default_value=(.01,.01,.01,1)
    else: k.l(im.outputs[0],k.b.inputs['Base Color'])
    k.b.inputs['Roughness'].default_value=rug; return k.m
def vider(*noms):
    for o in list(bpy.data.objects):
        if any(o.name==n or (n.endswith('*') and o.name.startswith(n[:-1])) for n in noms): bpy.data.objects.remove(o,do_unlink=True)
def texte(s,taille,mt,police=None,relief=.003,biseau=.0006,flop=False,cote=None,dilate=0.):
    c=bpy.data.curves.new('t_'+s[:8],'FONT'); c.body=s; c.font=police or F_BRI; c.size=taille; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=relief; c.bevel_depth=biseau; c.bevel_resolution=2; c.offset=dilate; c.resolution_u=8; c.materials.append(mt); o=lier(bpy.data.objects.new('t_'+s[:8],c)); o.scale.x=-1 if flop else 1; return o
def boite(nom,lx,ly,lz,r,mt,seg=5,coin=None):   # pavé arrondi ; coin = rayon des angles vus de dessus
    import bmesh; bm=bmesh.new(); R=coin or r; n=12; P=[]
    for cx,cy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(n+1): a=math.radians(a0+90*i/n); P.append((cx*(lx/2-R)+R*math.cos(a),cy*(ly/2-R)+R*math.sin(a)))
    v=[bm.verts.new((x,y,-lz/2)) for x,y in P]; f=bm.faces.new(v); e=bmesh.ops.extrude_face_region(bm,geom=[f]); [setattr(q.co,'z',lz/2) for q in e['geom'] if isinstance(q,bmesh.types.BMVert)]; bm.normal_update(); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free(); me.materials.append(mt); o=lier(bpy.data.objects.new(nom,me)); b=o.modifiers.new('b','BEVEL'); b.width=r; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(50); b.harden_normals=False
    for p in me.polygons: p.use_smooth=True
    b2=o.modifiers.new('w','WEIGHTED_NORMAL'); b2.keep_sharp=False; return o
def trou(x0,x1,y0,y1,z=-.0125):   # joints autour d'un emplacement vide + colle peignée au fond
    vider('p','p.0*'); b=1.2
    for r in ((-b,x0,-b,b),(x1,b,-b,b),(x0,x1,-b,y0),(x0,x1,y1,b)): plan(*r,-.0018,JOINT)
    return plan(x0,x1,y0,y1,z,COLLE,int((x1-x0)*1500),140,peigne)
class Castor:
    def __init__(s,ech,dossier,poils=46000,long_=.085):
        s.d=dossier; s.e=ech; s.meta=json.load(open(dossier+'/meta.json')); s.O=[]; k=0; s.racine=lier(bpy.data.objects.new('castor',None)); X=[]
        fourrure=N('fourrure'); tc=fourrure.n('ShaderNodeHairInfo'); g=fourrure.rampe(tc.outputs['Intercept'],[(0,(.16,.045,.013)),(.55,(.36,.115,.036)),(1,(.56,.22,.085))]); rnd=fourrure.mix(fourrure.math('MULTIPLY',tc.outputs['Random'],.35),g,(.24,.07,.02)); fourrure.l(rnd,fourrure.b.inputs['Base Color']); fourrure.b.inputs['Roughness'].default_value=.55; fourrure.b.inputs['Sheen Weight'].default_value=.15; s.mf=fourrure.m
        creme=N('creme'); tc=creme.n('ShaderNodeHairInfo'); g=creme.rampe(tc.outputs['Intercept'],[(0,(.60,.42,.24)),(1,(.92,.74,.50))]); creme.l(g,creme.b.inputs['Base Color']); creme.b.inputs['Roughness'].default_value=.6; s.mc=creme.m
        cache={}
        def matiere(m):
            c=tuple(round(x,3) for x in m['col']); nom=m['nom'] or m['chemin'].split('/')[-2]
            if m['tex']:
                f=dossier+f"/tex_{nom}.png"; open(f,'wb').write(base64.b64decode(m['tex'].split(',')[1])); return m_image('tx'+nom,f,rug=.45,emission=False)
            q=(c,nom.startswith('casque'),'blanc' in nom or 'dent' in nom or nom.startswith('pupille'),m['op'])
            if q in cache: return cache[q]
            if m['op']<1:   # joue, lustre du nez : léger voile
                k=N('voile'); t=k.n('ShaderNodeBsdfTransparent'); mx=k.n('ShaderNodeMixShader'); mx.inputs[0].default_value=m['op']*.8; k.b.inputs['Base Color'].default_value=(*c,1); k.l(t.outputs[0],mx.inputs[1]); k.l(k.b.outputs[0],mx.inputs[2]); k.l(mx.outputs[0],k.t.nodes['Material Output'].inputs[0]); r=k.m
            elif nom.startswith('casque'): r=mat('casque',(.86,.43,.012) if 'bord' not in nom else (.74,.32,.008),.28,coat=1,bosse=(60,.05,.0005))
            elif 'blanc' in nom: r=mat('oeil',(.93,.91,.87),.12,coat=1,sss=.1)
            elif 'pupille' in nom: r=mat('pupille',(.010,.005,.003),.06,coat=1)
            elif nom=='reflet': r=mat('reflet',(1,1,1),.3,emi=(1,1,1),force=1.2)
            elif 'dent' in nom: r=mat('dent',(.93,.87,.74),.18,coat=1,sss=.2)
            elif nom=='nez': r=mat('nez',(.018,.007,.005),.22,coat=1,bosse=(160,.25,.0006))
            elif c==(.392,.127,.042): r=mat('poil',(.27,.082,.025),.7,sheen=.5,bosse=(420,.5,.0009))
            elif c==(.922,.694,.423) or c==(.965,.791,.565): r=mat('clair',(.80,.61,.37),.75,sheen=.4,bosse=(420,.45,.0008))
            elif nom in('ceinture','poche'): r=mat('cuir',c,.42,bosse=(260,.4,.0006))
            elif nom=='boucle': r=mat('laiton',(.80,.50,.12),.25,met=1)
            else: r=mat('div',c,.45,coat=.3)
            cache[q]=r; return r
        for j,m in enumerate(s.meta):
            idx=np.array(m['idx'],np.int32).reshape(-1,3); me=bpy.data.meshes.new('g%d'%j); me.vertices.add(m['n']); me.loops.add(idx.size); me.polygons.add(len(idx)); me.loops.foreach_set('vertex_index',idx.ravel()); me.polygons.foreach_set('loop_start',np.arange(0,idx.size,3,dtype=np.int32)); me.polygons.foreach_set('loop_total',np.full(len(idx),3,np.int32)); me.polygons.foreach_set('use_smooth',np.ones(len(idx),bool)); me.update()
            if m['uv']:
                u=me.uv_layers.new(); uv=np.array(m['uv'],np.float32).reshape(-1,2); u.data.foreach_set('uv',uv[idx.ravel()].ravel())
            me.materials.append(matiere(m)); o=lier(bpy.data.objects.new('g%d'%j,me)); o.parent=s.racine; nom=m['nom'] or m['chemin'].split('/')[-2]; c=tuple(round(x,3) for x in m['col']); o['enc']=20 if c==(.392,.127,.042) and 'paupiere' not in m['chemin'] else 23 if nom=='ventre' else 26 if nom in('museau','menton') else 30+(j*7)%60 if nom in('casque_dome','casque_bord','casque_arete','casque_badge','ceinture','boucle','poche','nez','queue','crayon_corps','telCeinture','dent','bouche_cavite') else 95 if 'oeil' in m['chemin'] else 20
            if 'pupille' in m['chemin']: o['enc']=97
            s.O.append((o,k,m['n'],idx)); k+=m['n']
            if poils and (c==(.392,.127,.042) and nom in('corps','brasD','brasG','jambeD','jambeG','epauleBouleD','epauleBouleG','oreille') or nom in('ventre',)): X.append((o,idx,k-m['n'],nom))
        s.H=[]; 
        if poils:
            A=s.lire(882); rng=np.random.default_rng(3); T=[]; 
            pts=lambda *noms: np.concatenate([A[k_:k_+m_['n']] for (o_,k_,n_,i_),m_ in zip(s.O,s.meta) if (m_['nom'] or m_['chemin'].split('/')[-2]) in noms or ('oeil' in noms and 'oeil' in m_['chemin'])]); loinde=lambda c,P: np.concatenate([np.sqrt(((c[q:q+400,None,:2]-P[None,:,:2])**2).sum(-1)).min(1) for q in range(0,len(c),400)])
            VE=pts('ventre'); VE=VE[VE[:,2]>.2]; FA=pts('museau','menton','oeil')[::3]; CE=pts('ceinture'); c0,c1=CE[:,1].min()-.03,CE[:,1].max()+long_*1.05
            for o,idx,k0,nom in X:
                V=A[k0:][idx]; ar=np.linalg.norm(np.cross(V[:,1]-V[:,0],V[:,2]-V[:,0]),axis=1)/2; ct=V.mean(1)
                if nom in('corps','ventre'):   # rien sous le ventre, le museau, les yeux et la ceinture
                    dv=(ct[:,2]>0)&((loinde(ct,FA)<.05)|((loinde(ct,VE)<.17) if nom=='corps' else False)); ar=ar*~dv*~((ct[:,1]>c0)&(ct[:,1]<c1))
                T.append((o,idx,k0,nom,ar))
            tot=sum(t[4].sum() for t in T)
            for o,idx,k0,nom,ar in T:
                n=max(50,int(poils*ar.sum()/tot)); f=rng.choice(len(idx),n,p=ar/ar.sum()); u=rng.random((n,2)); m_=u.sum(1)>1; u[m_]=1-u[m_]; b=np.stack([1-u.sum(1),u[:,0],u[:,1]],1).astype(np.float32); hc=bpy.data.hair_curves.new('h'+nom); hc.add_curves([4]*n); hc.materials.append(s.mc if nom=='ventre' else s.mf); ho=lier(bpy.data.objects.new('h'+nom,hc)); ho.parent=s.racine; ho['enc']=23 if nom=='ventre' else 20; s.H.append((hc,idx[f]+k0,b,rng.normal(size=(n,3)).astype(np.float32),(long_*(.65+.7*rng.random(n))*(1 if nom=='corps' else .75)).astype(np.float32),nom))
        s.racine.scale=(ech,)*3; s.racine.rotation_euler=(0,0,0)
    def lire(s,i): return np.fromfile(f'{s.d}/{i}.bin',np.float32).reshape(-1,3)
    def pose(s,i):   # repère three (y haut, z vers la caméra) : le même que le mur (z = vers la caméra)
        A=s.lire(i)
        for o,k,n,idx in s.O: o.data.vertices.foreach_set('co',A[k:k+n].ravel()); o.data.update()
        for hc,F,b,al,lg,nom in s.H:
            V=A[F]; P0=(V*b[...,None]).sum(1); Nn=np.cross(V[:,1]-V[:,0],V[:,2]-V[:,0]); Nn/=np.maximum(1e-9,np.linalg.norm(Nn,axis=1))[:,None]; bas=np.array([0,-1,0],np.float32); D1=Nn+.35*al*.5+bas*.35; D1/=np.linalg.norm(D1,axis=1)[:,None]; D2=Nn*.45+bas*1.0+.30*al; D2/=np.linalg.norm(D2,axis=1)[:,None]; L=lg[:,None]
            Q=np.stack([P0-Nn*.01,P0+D1*L*.38,P0+D1*L*.38+(D1+D2)*L*.17,P0+D1*L*.38+(D1+D2)*L*.17+D2*L*.32],1).astype(np.float32); hc.attributes['position'].data.foreach_set('vector',Q.ravel())
            if 'radius' not in hc.attributes: hc.attributes.new('radius','FLOAT','POINT')
            hc.attributes['radius'].data.foreach_set('value',np.tile(np.array([.0085,.0075,.0055,.0015],np.float32),len(P0)))
            hc.update_tag()
