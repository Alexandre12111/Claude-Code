# Plan 3 : un seul téléphone en grand devant le mur carrelé ; la photo est placée ensuite dans l'écran (coins donnés par « ECRAN »)
import os; S=os.environ['S']; os.environ.setdefault('SEC','1'); os.environ.setdefault('QUOI',''); os.environ.update(MIR='1',LARG='.300',CY='-.012',TILT='0'); src=open(S+'/tout/noyau.py').read(); k_=src.index("sc.render.engine='CYCLES'"); exec(src[:k_]); exec(open(S+'/tout/outils3d.py').read()); exec(open(S+'/tout/reperes.py').read())
vider('c-10','c00','c10','c0-1','c01','c-1-1','c-11','c1-1','c11') if False else None
bpy.ops.import_scene.gltf(filepath=os.path.abspath(S+'/../../../..')+'/ressources-pbr/maison/telephone.glb'); imp=list(bpy.context.selected_objects); tel=lier(bpy.data.objects.new('tel',None)); piv=lier(bpy.data.objects.new('piv',None)); bpy.context.view_layer.update()
xs=[(o.matrix_world@Vector(c)) for o in imp if o.type=='MESH' for c in o.bound_box]; lo_,hi=[Vector([f(v[i] for v in xs) for i in range(3)]) for f in(min,max)]; ce=(lo_+hi)/2; KT=2.95; NOIRE=mat('dalle',(.002,.002,.003),.08); NOIRE.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.16
for o in list(imp):
    if o.name in('Mesh_4','voile-brillant'): imp.remove(o); bpy.data.objects.remove(o,do_unlink=True)
for o in imp:
    o['enc']=60
    if o.parent is None: o.parent=piv
    if o.name.startswith('ECRAN'): o.data.materials.clear(); o.data.materials.append(NOIRE); o['enc']=66; ECR=o
piv.parent=tel; piv.location=-ce; tel.scale=(KT,)*3
for o in bpy.data.objects:
    if o.name.startswith('c') and o.type=='MESH' and len(o.name)<6 or o.name.startswith('p'): o['enc']=9   # mur : pas de trait noir, il reste au second plan
ca.dof.use_dof=True; ca.dof.focus_distance=.82-.150; ca.dof.aperture_fstop=1.1
for l in bpy.data.objects:
    if l.type=='LIGHT': l.data.energy*={'cle':.75,'appoint':1.6,'reflet':.5}[l.name]
aire('bord',(-.55,.15,.42),(0,-.10,.15),1.2,.05,.8,(1,1,1))
def coins(t):
    from bpy_extras.object_utils import world_to_camera_view as V; bpy.context.view_layer.update(); bb=[Vector(c) for c in ECR.bound_box]; m0=[min(c[i] for c in bb) for i in range(3)]; m1=[max(c[i] for c in bb) for i in range(3)]; ax=min(range(3),key=lambda i:m1[i]-m0[i]); u,v=[i for i in range(3) if i!=ax]; P=[]
    for a in(m0,m1):
        for b in(m0,m1):
            q=[0,0,0]; q[u]=a[u]; q[v]=b[v]; q[ax]=(m0[ax]+m1[ax])/2; w=V(sc,cam,ECR.matrix_world@Vector(q)); P.append((w.x*1080,(1-w.y)*1920))
    open(OUT+'_ecran.txt','a').write(json.dumps([int(round(t*30)),P])+'\n')
def etat(t):
    cadrer(t); pate.hide_render=True; u=prog(t,T_['s3']-.16,T_['s3']+.56); s=1-(1-u)**3*math.cos(u*3.4); h=1-s; tel.location=(.02*h,-.1455-.42*h,.150+.05*h); R=Matrix.Rotation(-.020+.16*h,4,'Z')@Matrix.Rotation(math.radians(-7)-.55*h,4,'Y')@Matrix.Rotation(math.radians(-90+4)-.35*h,4,'X'); tel.rotation_euler=R.to_euler(); coins(t)
exec(src[k_:])
