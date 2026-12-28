# Plan 2 (téléphone muet, poussière, compteur en céramique) et fin du plan 5 (appel d'Inès) : même décor
import os; S=os.environ['S']; os.environ.setdefault('SEC','1'); os.environ.setdefault('QUOI',''); os.environ.update(MIR='1',LARG='.305',CY='-.030',TILT='11'); src=open(S+'/tout/noyau.py').read(); k_=src.index("sc.render.engine='CYCLES'"); exec(src[:k_]); exec(open(S+'/tout/outils3d.py').read())
RES=os.path.abspath(S+'/../../../..')+'/ressources-pbr/maison/'
bpy.ops.import_scene.gltf(filepath=RES+'telephone.glb'); imp=list(bpy.context.selected_objects); tel=lier(bpy.data.objects.new('tel',None)); KT=1.75
for o in imp:
    if o.parent is None: o.parent=tel
for o in list(imp):
    if o.name in('Mesh_4','voile-brillant'): imp.remove(o); bpy.data.objects.remove(o,do_unlink=True)
for o in imp: o['enc']=60
# écran : verre noir, poussière (niveau réglable), image d'appel (force réglable)
k=N('ecran'); uv=k.n('ShaderNodeUVMap'); im=k.n('ShaderNodeTexImage'); im.image=bpy.data.images.load(S+'/tout/ecran_ines.png'); mp_=k.n('ShaderNodeMapping'); mp_.inputs['Scale'].default_value=(1,-1,1); mp_.inputs['Location'].default_value=(0,1,0); k.l(uv.outputs[0],mp_.inputs[0]); k.l(mp_.outputs[0],im.inputs[0]); NIV=k.n('ShaderNodeValue'); FOR=k.n('ShaderNodeValue'); tc=k.n('ShaderNodeTexCoord')
a=k.n('ShaderNodeTexNoise',Scale=95,Detail=7,Roughness=.72); b_=k.n('ShaderNodeTexNoise',Scale=900,Detail=3,Roughness=.8); c_=k.n('ShaderNodeTexNoise',Scale=26,Detail=3); [k.l(tc.outputs['Object'],x.inputs['Vector']) for x in(a,b_,c_)]
g=k.math('ADD',k.math('MULTIPLY',a.outputs['Fac'],.42),k.math('ADD',k.math('MULTIPLY',b_.outputs['Fac'],.38),k.math('MULTIPLY',c_.outputs['Fac'],.30)))   # vers .55
mr=k.n('ShaderNodeMapRange'); k.l(g,mr.inputs[0]); lo=k.math('SUBTRACT',.715,k.math('MULTIPLY',NIV.outputs[0],.205)); k.l(lo,mr.inputs[1]); k.l(k.math('ADD',lo,.16),mr.inputs[2]); mr.inputs[3].default_value=0; mr.inputs[4].default_value=1; dep=k.math('MULTIPLY',mr.outputs[0],k.math('ADD',.28,k.math('MULTIPLY',NIV.outputs[0],.40)))
k.l(k.mix(dep,(.004,.005,.007),(.60,.55,.46)),k.b.inputs['Base Color']); k.l(k.math('ADD',.07,k.math('MULTIPLY',dep,.8)),k.b.inputs['Roughness']); em=k.mix(dep,im.outputs[0],(.05,.10,.07)); k.l(em,k.b.inputs['Emission Color']); k.l(FOR.outputs[0],k.b.inputs['Emission Strength']); k.l(k.bosse(dep,.5,.0009),k.b.inputs['Normal'])
for o in imp:
    if o.name.startswith('ECRAN'): o.data.materials.clear(); o.data.materials.append(k.m); o['enc']=66; ECR=o
    elif o.type=='MESH':
        for m in o.data.materials:
            p=m.node_tree.nodes.get('Principled BSDF') if m.use_nodes else None
bpy.context.view_layer.update(); xs=[(o.matrix_world@Vector(c)) for o in imp if o.type=='MESH' for c in o.bound_box]; lo_,hi=[Vector([f(v[i] for v in xs) for i in range(3)]) for f in(min,max)]; ce=(lo_+hi)/2; print('IMG tel',[round(v,4) for v in hi-lo_],[round(v,4) for v in ce])
piv=lier(bpy.data.objects.new('piv',None))
for o in imp:
    if o.parent is tel: o.parent=piv
piv.parent=tel; piv.location=-ce; tel.scale=(KT,)*3; EPT=(hi-lo_).y*KT; ZT=EPT/2+.0004; YT=-.1175
# grains de poussière
rng=np.random.default_rng(8); OCT=np.array([(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)],np.float32); FO=np.array([(0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5)],np.int32)
POUS=mat('grain',(.78,.72,.62),.95,sss=0)
class Grains:
    def __init__(s,nom,n,x,y,z,r):
        s.n=n; s.p=np.stack([x,y,z+r*.6],1).astype(np.float32); s.r=r.astype(np.float32); s.d=(OCT[None]*(.6+.8*rng.random((n,6,1)))+.25*rng.normal(size=(n,6,3))).astype(np.float32); f=(FO[None]+6*np.arange(n)[:,None,None]).reshape(-1,3); me=bpy.data.meshes.new(nom); me.vertices.add(n*6); me.loops.add(f.size); me.polygons.add(len(f)); me.loops.foreach_set('vertex_index',f.ravel()); me.polygons.foreach_set('loop_start',np.arange(0,f.size,3,dtype=np.int32)); me.polygons.foreach_set('loop_total',np.full(len(f),3,np.int32)); me.materials.append(POUS); me.update(); s.me=me; s.o=lier(bpy.data.objects.new(nom,me)); s.o['enc']=5; s.maj(1)
    def maj(s,niveau,dp=None):   # les grains apparaissent dans l'ordre ; dp : déplacement par grain
        a=np.clip((niveau*1.02-np.arange(s.n)/s.n)/.05,0,1).astype(np.float32); P=s.p if dp is None else s.p+dp; V=P[:,None]+s.d*(s.r*a)[:,None,None]; s.me.vertices.foreach_set('co',V.astype(np.float32).ravel()); s.me.update()
LX_,LY_=(hi-lo_).x*KT,(hi-lo_).z*KT; nt_=5200; u=rng.random((nt_,2)); GT=Grains('gt',nt_,(u[:,0]-.5)*LX_*.95,(u[:,1]-.5)*LY_*.965,np.full(nt_,EPT),.00026+.00085*rng.random(nt_)**5); GT.o.parent=lier(bpy.data.objects.new('gtp',None))
ns=9000; GS=Grains('gs',ns,(rng.random(ns)-.5)*.62,(rng.random(ns)-.5)*.80+YT*.3,np.zeros(ns),.00028+.0011*rng.random(ns)**6)
VOL=np.stack([rng.normal(0,.20,nt_),rng.normal(.0,.22,nt_),.25+.75*rng.random(nt_)],1).astype(np.float32)*(.5+.9*rng.random((nt_,1)).astype(np.float32)); RET=(rng.random(nt_)*.16).astype(np.float32); PART=rng.random(nt_)<.80
# chiffres en céramique, contour noir
ORA=m_email('ora',((.72,.060,.012),(.98,.13,.030),(1.,.26,.08))); NOIR=mat('noir',(.010,.009,.008),.3,coat=.6); ORA.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.10,.02,1); ORA.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.22; CH={}
for s_ in '123':
    e_=lier(bpy.data.objects.new('ch'+s_,None)); a1=texte(s_,.232,NOIR,F_BAN,relief=.0060,biseau=.0010,dilate=.0062); a2=texte(s_,.232,ORA,F_BAN,relief=.0100,biseau=.0024); a1.parent=a2.parent=e_; a1['enc']=70; a2['enc']=77; a2.location.z=.0040; bpy.context.view_layer.update()
    for q_ in(a1,a2): bb=[Vector(c) for c in q_.bound_box]; q_.location.x=-(min(c.x for c in bb)+max(c.x for c in bb))/2; q_.location.y=-(min(c.y for c in bb)+max(c.y for c in bb))/2
    CH[s_]=e_
# outils du chantier, un peu de vie autour du téléphone
CROI=mat('croi',(.86,.84,.78),.4)
for x,y,r in((-.128,-.215,.4),(-.105,-.175,1.1),(.132,.060,.2)):
    for a_ in(0,90): q_=boite('cr',.020,.0044,.0044,.0008,CROI); q_.location=(x,y,.0022); q_.rotation_euler=(0,0,r+math.radians(a_)); q_['enc']=82
# lumière : pièce sombre, un rayon chaud
for l in list(bpy.data.objects):
    if l.type=='LIGHT': l.data.energy*={'cle':.11,'appoint':.55,'reflet':.22}[l.name]
mm.inputs[2].default_value=.085; mm.inputs[1].default_value=-.045
sp=bpy.data.lights.new('ray','SPOT'); sp.energy=26; sp.spot_size=math.radians(24); sp.spot_blend=.35; sp.color=(1,.80,.50); sp.shadow_soft_size=.012; so=lier(bpy.data.objects.new('ray',sp)); so.location=(.62,.55,.85); so.rotation_euler=(Vector((-.01,-.045,0))-so.location).to_track_quat('-Z','Y').to_euler()
vit=aire('vitre',(-.03,-.045,.80),(-.03,-.0451,0),.30,.035,.42); vit.rotation_euler.rotate_axis('Z',.55)
vert=bpy.data.lights.new('vert','AREA'); vert.shape='RECTANGLE'; vert.size=LX_*1.3; vert.size_y=LY_*1.1; vert.energy=0; vert.color=(.35,1,.62); vo=lier(bpy.data.objects.new('vert',vert)); vo.visible_glossy=False; vo.visible_camera=False
c1,c2,c3=5.52,7.42,8.24   # remplacés par les repères de la voix
exec(open(S+'/tout/reperes.py').read())
LK=bpy.data.collections.new('recoit'); [LK.objects.link(o) for o in bpy.data.objects if o.type=='MESH' and o not in imp and o is not GT.o]; vo.light_linking.receiver_collection=LK
TS=T_['coupe']+.12
def etat(t):
    cadrer(t); pate.hide_render=True; bas=t<20; nb=sum(t>=T_[q_]-.10 for q_ in('c1','c2','c3')); force=nb
    f=os.environ.get('NB'); nb=int(f) if f else nb; niv=lisser(t,[(4,.10),(T_['c1'],.28),(T_['c2'],.55),(T_['c3'],.82),(10,1.)]) if bas else 1.; v=t-TS; on=(not bas) and v>0
    tel.location=(0,YT,ZT); rz=-.085; dx=dz=dr=0
    if on and not (os.environ.get('CALME') or int(round(t*30))==760): j=int(round(t*30))%4; dx=(0,.0022,0,-.0022)[j]; dr=(0,.010,0,-.010)[j]; dz=.0008 if j%2 else 0
    tel.rotation_euler=(math.radians(-90),0,0); R=Matrix.Rotation(rz+dr,4,'Z')@Matrix.Rotation(math.radians(-90),4,'X'); tel.rotation_euler=R.to_euler(); tel.location=(dx,YT,ZT+dz)
    gp=GT.o.parent; gp.location=(dx,YT,dz); gp.rotation_euler=(0,0,rz+dr); FOR.outputs[0].default_value=(1.05*clamp(v/.07) if on else 0); vert.energy=(1.1*clamp(v/.07) if on else 0); vo.location=(0,YT,.115); vo.rotation_euler=(0,0,rz)
    if on:
        q=np.clip(v-RET,0,None)[:,None]; d=VOL*q; d[:,2:3]-=4.6*q*q; sol_=-(GT.p[:,2]); d*=PART[:,None]; touche=(d[:,2]<sol_)&PART; tv=(VOL[:,2]+np.sqrt(VOL[:,2]**2+4*4.6*GT.p[:,2]))/(2*4.6); hors=(np.abs(GT.p[:,0]+VOL[:,0]*tv)>LX_*.5)|(np.abs(GT.p[:,1]+VOL[:,1]*tv)>LY_*.5); z_=np.where(hors,-GT.p[:,2]+.0004,0); lim=tv; tc_=np.minimum(q[:,0],lim); d[:,0]=VOL[:,0]*tc_*PART; d[:,1]=VOL[:,1]*tc_*PART; bas_=q[:,0]>=lim; d[:,2]=np.where(bas_,z_,d[:,2])*PART; GT.maj(1.,d); NIV.outputs[0].default_value=lerp(1.,.34,clamp(v/.62))
    else: GT.maj(niv**1.3); NIV.outputs[0].default_value=niv
    GS.maj(.35+.65*niv**1.2)
    for s_,e_ in CH.items():
        ok=bas and int(s_)==nb
        for o in e_.children: o.hide_render=not ok
        if ok:
            t0=[0,T_['c1'],T_['c2'],T_['c3']][nb] if not f else -9; w=t-t0+.10   # la chute commence avant le mot
            h=clamp(w/.17); z=lerp(.30,.0075,h**1.7); reb=.010*abs(math.sin((w-.17)*20))*math.exp(-(w-.17)*12) if w>.17 else 0; e_.location=(.004,.0745,z+reb); e_.rotation_euler=(lerp(-.5,0,h),lerp(.35,0,h),lerp(-.5,-.05+.05*(nb-2),h))
exec(src[k_:])
