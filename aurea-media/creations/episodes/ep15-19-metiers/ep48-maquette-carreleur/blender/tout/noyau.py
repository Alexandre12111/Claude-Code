# Épisode 48, plan 1 dans Blender (Cycles) : main qui pose le carreau, truelle qui retire le surplus de joint.
# La main du modèle est une main gauche : la scène est construite en miroir, l'image finale est retournée (flop) pour montrer une main droite.
# Usage : S=<dossier> blender -b --python scene1.py -- <t0,t1,…|debut-fin> <sortie> [echantillons] [pourcentage] [fils]
import bpy, sys, os, math, random; S=os.environ['S']; sys.path.insert(0,S); from rig import *; from mathutils import noise
A=sys.argv[sys.argv.index('--')+1:]; TPS,OUT=A[0],A[1]; ECH=int(A[2]) if len(A)>2 else 32; PCT=int(A[3]) if len(A)>3 else 50; FILS=int(A[4]) if len(A)>4 else 4
POSE,R0,R1=0.42,float(os.environ.get('R0','1.15')),float(os.environ.get('R1','2.45'))
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; COL=sc.collection
def lier(o): COL.objects.link(o); return o
def maille(nom,v,f,mat=None,lisse=True):
    me=bpy.data.meshes.new(nom); me.from_pydata(v,[],f); me.update(); o=lier(bpy.data.objects.new(nom,me)); mat and me.materials.append(mat); me.polygons.foreach_set('use_smooth',[lisse]*len(me.polygons)); return o
clamp=lambda x,a=0,b=1:max(a,min(b,x)); lerp=lambda a,b,u:a+(b-a)*u; prog=lambda t,a,b:clamp((t-a)/(b-a)); sine=lambda u:.5-.5*math.cos(math.pi*u)
# ---------------- matières ----------------
class N:   # petit constructeur de nœuds
    def __init__(s,nom): s.m=bpy.data.materials.new(nom); s.m.use_nodes=True; s.t=s.m.node_tree; s.b=s.t.nodes['Principled BSDF']
    def n(s,ty,**k):
        x=s.t.nodes.new(ty)
        for a,v in k.items():
            if a.startswith('_'): setattr(x,a[1:],v)
            else: x.inputs[a.replace('__',' ')].default_value=v
        return x
    def l(s,a,b): s.t.links.new(a,b)
    def rampe(s,src,pts):
        r=s.n('ShaderNodeValToRGB'); e=r.color_ramp.elements
        while len(e)<len(pts): e.new(.5)
        for x,(p,c) in zip(e,pts): x.position=p; x.color=(*c,1) if len(c)==3 else c
        s.l(src,r.inputs[0]); return r.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        m=s.n('ShaderNodeMix',_data_type='RGBA',_blend_type=mode)
        for i,v in ((0,f),(6,a),(7,b)):
            if hasattr(v,'default_value') or hasattr(v,'links'): s.l(v,m.inputs[i])
            else: m.inputs[i].default_value=v if i==0 else (*v,1)
        return m.outputs[2]
    def math(s,op,a,b=0.):
        m=s.n('ShaderNodeMath',_operation=op)
        for i,v in enumerate((a,b)):
            if isinstance(v,(int,float)): m.inputs[i].default_value=v
            else: s.l(v,m.inputs[i])
        return m.outputs[0]
    def bosse(s,h,f,d,prec=None):
        b=s.n('ShaderNodeBump',Strength=f,Distance=d); s.l(h,b.inputs['Height']); prec and s.l(prec,b.inputs['Normal']); return b.outputs[0]
def m_email(nom='email',c=((.002,.060,.022),(.006,.135,.050),(.022,.235,.095))):
    k=N(nom); tc=k.n('ShaderNodeTexCoord'); oi=k.n('ShaderNodeObjectInfo'); mp=k.n('ShaderNodeVectorMath',_operation='ADD'); k.l(tc.outputs['Object'],mp.inputs[0]); cv=k.n('ShaderNodeVectorMath',_operation='SCALE'); cv.inputs['Scale'].default_value=9; cb=k.n('ShaderNodeCombineXYZ'); k.l(oi.outputs['Random'],cb.inputs[0]); k.l(oi.outputs['Random'],cb.inputs[1]); k.l(cb.outputs[0],cv.inputs[0]); k.l(cv.outputs[0],mp.inputs[1]); P=mp.outputs[0]
    n1=k.n('ShaderNodeTexNoise',Scale=9,Detail=4,Roughness=.5,Distortion=.15); k.l(P,n1.inputs['Vector']); n2=k.n('ShaderNodeTexNoise',Scale=140,Detail=3); k.l(P,n2.inputs['Vector']); n3=k.n('ShaderNodeTexNoise',Scale=11,Detail=1.5); k.l(P,n3.inputs['Vector'])
    f=k.math('ADD',n1.outputs['Fac'],k.math('MULTIPLY',k.math('SUBTRACT',oi.outputs['Random'],.5),.30)); col=k.rampe(f,[(.28,c[0]),(.52,c[1]),(.80,c[2])]); pt=k.rampe(n2.outputs['Fac'],[(.27,(1,1,1)),(.31,(0,0,0))]); col=k.mix(pt,col,(.002,.03,.015))
    k.l(col,k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value=.16; k.b.inputs['Coat Weight'].default_value=1; k.b.inputs['Coat Roughness'].default_value=.035; k.b.inputs['Specular IOR Level'].default_value=.5
    nb=k.bosse(n3.outputs['Fac'],.55,.006); nb=k.bosse(n1.outputs['Fac'],.18,.002,nb); k.l(nb,k.b.inputs['Normal']); k.l(nb,k.b.inputs['Coat Normal']); return k.m
def m_mortier(nom,c1,c2,rug=.92,ech=220,h=.0006,hum=0):
    k=N(nom); tc=k.n('ShaderNodeTexCoord'); a=k.n('ShaderNodeTexNoise',Scale=ech,Detail=6,Roughness=.7); b=k.n('ShaderNodeTexNoise',Scale=26,Detail=4); [k.l(tc.outputs['Object'],x.inputs['Vector']) for x in(a,b)]
    k.l(k.mix(k.rampe(b.outputs['Fac'],[(.35,(0,0,0)),(.68,(1,1,1))]),c1,c2),k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value=rug; k.l(k.bosse(a.outputs['Fac'],.6,h),k.b.inputs['Normal']); k.b.inputs['Subsurface Weight'].default_value=.06; k.b.inputs['Subsurface Radius'].default_value=(.004,.003,.002); k.b.inputs['Coat Weight'].default_value=hum; k.b.inputs['Coat Roughness'].default_value=.35; return k.m
def m_peau():
    k=N('peau'); tc=k.n('ShaderNodeTexCoord'); O=tc.outputs['Object']; r=k.n('ShaderNodeVertexColor',_layer_name='masques'); sp=k.n('ShaderNodeSeparateColor'); k.l(r.outputs[0],sp.inputs[0]); roug,ongle,bout=sp.outputs
    a=k.n('ShaderNodeTexNoise',Scale=38,Detail=5,Roughness=.6); b=k.n('ShaderNodeTexNoise',Scale=190,Detail=4,Roughness=.65); d=k.n('ShaderNodeTexNoise',Scale=62,Detail=7,Roughness=.72,Distortion=.4); v=k.n('ShaderNodeTexVoronoi',Scale=1150,_feature='DISTANCE_TO_EDGE'); v2=k.n('ShaderNodeTexVoronoi',Scale=640,_feature='DISTANCE_TO_EDGE'); [k.l(O,x.inputs['Vector']) for x in(a,b,d,v,v2)]
    col=k.mix(k.rampe(a.outputs['Fac'],[(.3,(0,0,0)),(.72,(1,1,1))]),(.43,.195,.105),(.58,.295,.170)); col=k.mix(k.math('MULTIPLY',k.rampe(b.outputs['Fac'],[(.55,(0,0,0)),(.75,(1,1,1))]),.40),col,(.34,.125,.065)); col=k.mix(k.math('MULTIPLY',roug,.60),col,(.52,.150,.085)); ligne=k.rampe(v2.outputs[0],[(0,(1,1,1)),(.05,(0,0,0))]); col=k.mix(k.math('MULTIPLY',ligne,.22),col,(.36,.15,.09))
    ng=k.mix(k.rampe(a.outputs['Fac'],[(.3,(0,0,0)),(.7,(1,1,1))]),(.52,.255,.185),(.62,.34,.255)); col=k.mix(ongle,col,ng)
    ou=k.n('ShaderNodeMapRange'); k.l(k.math('ADD',d.outputs['Fac'],k.math('MULTIPLY',bout,.12)),ou.inputs[0]); ou.inputs[1].default_value=.60; ou.inputs[2].default_value=.76; sale=k.math('MULTIPLY',ou.outputs[0],.80); col=k.mix(sale,col,(.62,.57,.49)); k.l(col,k.b.inputs['Base Color'])
    ru=k.math('ADD',k.math('MULTIPLY',ongle,-.24),k.math('ADD',.50,k.math('MULTIPLY',sale,.42))); k.l(ru,k.b.inputs['Roughness']); k.b.inputs['Specular IOR Level'].default_value=.42; k.b.inputs['Subsurface Weight'].default_value=.22; k.b.inputs['Subsurface Radius'].default_value=(.0060,.0022,.0012); k.b.inputs['Subsurface Scale'].default_value=1
    pas=k.math('SUBTRACT',1.,ongle); nb=k.bosse(k.math('MULTIPLY',v2.outputs[0],pas),.30,.0010); nb=k.bosse(k.math('MULTIPLY',v.outputs[0],pas),.35,.0005,nb); nb=k.bosse(k.math('MULTIPLY',b.outputs['Fac'],pas),.30,.0007,nb); nb=k.bosse(sale,.35,.0006,nb); k.l(nb,k.b.inputs['Normal']); return k.m
def m_tissu():
    k=N('tissu'); uv=k.n('ShaderNodeUVMap'); w=k.n('ShaderNodeTexWave',Scale=1,_wave_type='BANDS',_bands_direction='DIAGONAL'); mp=k.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(430,430,1); k.l(uv.outputs[0],mp.inputs[0]); k.l(mp.outputs[0],w.inputs['Vector']); tc=k.n('ShaderNodeTexCoord'); a=k.n('ShaderNodeTexNoise',Scale=45,Detail=6,Roughness=.7); b=k.n('ShaderNodeTexNoise',Scale=700,Detail=2); [k.l(tc.outputs['Object'],x.inputs['Vector']) for x in(a,b)]
    col=k.mix(k.rampe(a.outputs['Fac'],[(.3,(0,0,0)),(.75,(1,1,1))]),(.012,.028,.075),(.035,.075,.17)); col=k.mix(k.math('MULTIPLY',w.outputs['Fac'],.45),col,(.09,.15,.27)); col=k.mix(k.math('MULTIPLY',k.rampe(a.outputs['Fac'],[(.60,(0,0,0)),(.74,(1,1,1))]),.45),col,(.45,.43,.39)); k.l(col,k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value=.9; k.b.inputs['Sheen Weight'].default_value=.25
    nb=k.bosse(w.outputs['Fac'],.5,.0005); k.l(k.bosse(b.outputs['Fac'],.3,.0004,nb),k.b.inputs['Normal']); return k.m
def m_acier():
    k=N('acier'); tc=k.n('ShaderNodeTexCoord'); mp=k.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(900,14,60); k.l(tc.outputs['Object'],mp.inputs[0]); a=k.n('ShaderNodeTexNoise',Scale=1,Detail=4); k.l(mp.outputs[0],a.inputs['Vector']); b=k.n('ShaderNodeTexNoise',Scale=70,Detail=6,Roughness=.7); k.l(tc.outputs['Object'],b.inputs['Vector'])
    t=k.math('MULTIPLY',k.rampe(b.outputs['Fac'],[(.60,(0,0,0)),(.70,(1,1,1))]),.85); k.l(k.mix(t,(.62,.63,.65),(.60,.55,.47)),k.b.inputs['Base Color']); k.l(k.math('SUBTRACT',1.,t),k.b.inputs['Metallic']); k.l(k.math('ADD',k.math('MULTIPLY',a.outputs['Fac'],.25),k.math('ADD',.16,k.math('MULTIPLY',t,.5))),k.b.inputs['Roughness']); k.l(k.bosse(a.outputs['Fac'],.12,.0004),k.b.inputs['Normal']); return k.m
def m_bois():
    k=N('bois'); tc=k.n('ShaderNodeTexCoord'); mp=k.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,.10,1); k.l(tc.outputs['Object'],mp.inputs[0]); a=k.n('ShaderNodeTexNoise',Scale=260,Detail=5,Distortion=1.2); k.l(mp.outputs[0],a.inputs['Vector']); b=k.n('ShaderNodeTexNoise',Scale=60,Detail=5); k.l(tc.outputs['Object'],b.inputs['Vector'])
    col=k.rampe(a.outputs['Fac'],[(.3,(.20,.075,.022)),(.6,(.46,.21,.075)),(.8,(.60,.32,.13))]); k.l(k.mix(k.math('MULTIPLY',k.rampe(b.outputs['Fac'],[(.6,(0,0,0)),(.7,(1,1,1))]),.7),col,(.60,.55,.47)),k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value=.42; k.l(k.bosse(a.outputs['Fac'],.2,.0006),k.b.inputs['Normal']); return k.m
EMAIL=m_email(); JOINT=m_mortier('joint',(.70,.645,.55),(.80,.75,.66),.8,300,.0003); PATE=m_mortier('pate',(.36,.325,.27),(.50,.46,.39),.78,420,.0011,.10); COLLE=m_mortier('colle',(.30,.275,.24),(.42,.39,.34),.9,220,.0008); PEAU,TISSU,ACIER,BOIS=m_peau(),m_tissu(),m_acier(),m_bois()
# ---------------- carrelage ----------------
C,Jt,Y0=.150,.0085,-.010; pas=C+Jt; random.seed(4)
def carreau(x,y,nom):
    me=bpy.data.meshes.new(nom); h=C/2; e=.0045; n=14; v=[];f=[]; o=None
    import bmesh; bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=30,y_segments=30,size=h-.0014)
    for q in bm.verts: q.co.z=.00035*noise.noise(Vector((q.co.x*22+x*90,q.co.y*22+y*70,0)))
    g=bmesh.ops.extrude_edge_only(bm,edges=[q for q in bm.edges if q.is_boundary]); 
    for q in [k for k in g['geom'] if isinstance(k,bmesh.types.BMVert)]: s=h/(h-.0014); q.co.x*=s; q.co.y*=s; q.co.z-=.0011
    g=bmesh.ops.extrude_edge_only(bm,edges=[q for q in bm.edges if q.is_boundary])
    for q in [k for k in g['geom'] if isinstance(k,bmesh.types.BMVert)]: q.co.z=-.009
    # bords légèrement irréguliers, comme un carreau émaillé fait main
    for q in bm.verts:
        if max(abs(q.co.x),abs(q.co.y))>h-.004: q.co.x+=.00045*noise.noise(Vector((q.co.y*60,x*50,1))); q.co.y+=.00045*noise.noise(Vector((q.co.x*60,y*50,2)))
    bm.normal_update(); bm.to_mesh(me); bm.free(); me.materials.append(EMAIL); [setattr(p,'use_smooth',True) for p in me.polygons]; o=lier(bpy.data.objects.new(nom,me)); o.location=(x,y,0); o.rotation_euler=(random.uniform(-.006,.006),random.uniform(-.006,.006),random.uniform(-.002,.002)); return o
POSEE=None
for i in range(-3,4):
    for j in range(-4,5):
        o=carreau(i*pas,Y0+j*pas,f'c{i}{j}')
        if (i,j)==(0,0): POSEE=o
q=pas/2; b=.6
def plan(x0,x1,y0,y1,z,mat,nx=2,ny=2,fz=None): v=[(lerp(x0,x1,i/(nx-1)),lerp(y0,y1,j/(ny-1)),0) for j in range(ny) for i in range(nx)]; v=[(a,c,z+(fz(a,c) if fz else 0)) for a,c,_ in v]; return maille('p',v,[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)],mat)
qc=C/2+.0004
for r in ((-b,-qc,-b,b),(qc,b,-b,b),(-qc,qc,-b,Y0-qc),(-qc,qc,Y0+qc,b)): plan(*r,-.0018,JOINT)
peigne=lambda x,y:.0030*(abs(math.sin((x+.006*math.sin(y*38)+.002*noise.noise(Vector((x*30,y*60,0))))*math.pi/.0105))**.7)+.0008*noise.noise(Vector((x*160,y*160,3)))
plan(-qc,qc,Y0-qc,Y0+qc,-.0125,COLLE,220,150,peigne)
# ---------------- surplus de joint ----------------
YJ=Y0-q; NX,NC=900,26; XA,XB=-.24,.24
def h_pate(x,c): return max(.05,.50+.75*noise.noise(Vector((x*34,c*1.4,0)))+.30*noise.noise(Vector((x*80,c*3,5))))
def f_pate(front,gon):
    v=[]
    for i in range(NX):
        x=lerp(XA,XB,i/(NX-1)); k=clamp((front-x)/.006)*gon; hg,hd=h_pate(x,9),h_pate(x,14)
        for j in range(NC): a=math.pi*j/(NC-1); c=math.cos(a); s=math.sin(a); r=1+(.26*noise.noise(Vector((x*130,c*1.6,s*1.2+7)))+.17*noise.noise(Vector((x*330,c*4.2,s*3)))+.08*noise.noise(Vector((x*800,c*10,s*8))))*k; l=Jt*.5+(.0030+.0085*(hg if c>0 else hd))*k; v.append((x,YJ+c*l*(1 if k>0 else .96)*r+.0012*noise.noise(Vector((x*80,3,3)))*k,-.0016+(s**.8)*(.0002+(.0022+.0052*h_pate(x,4))*k)*r))
    return v
pate=maille('surplus',f_pate(9,.0),[(i*NC+j,i*NC+j+1,(i+1)*NC+j+1,(i+1)*NC+j) for i in range(NX-1) for j in range(NC-1)],PATE)
# ---------------- mains ----------------
def habiller(o,J,vs):
    me=o.data; me.materials.clear(); me.materials.append(PEAU); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); at=me.color_attributes.new('masques','FLOAT_COLOR','CORNER'); fa=me.attributes['.sculpt_face_set'].data; ong={DOIGTS[d][3] for d in DOIGTS}
    pts=[(j[1],.011,1.) for d,j in J.items()]+[(j[2],.009,.9) for d,j in J.items()]+[(j[3],.013,.75) for d,j in J.items()]+[(j[0]*1 if d=='pouce' else j[0]-(j[1]-j[0]).normalized()*.018,.013,.8) for d,j in J.items()]
    R=[max([a*math.exp(-((v.co-p).length/s)**2*.6) for p,s,a in pts]) for v in me.vertices]; Bt=[max([math.exp(-((v.co-j[3]).length/.016)**2) for j in J.values()]) for v in me.vertices]
    for p in me.polygons:
        g=1. if fa[p.index].value in ong else 0.
        for li in p.loop_indices: i=me.loops[li].vertex_index; at.data[li].color=(R[i],g,Bt[i],1)
def manche(ao,debut=.060,graine=0):   # tube de tissu autour de l'avant bras, plis et revers cousu
    nu,nv=120,150; v=[];f=[];L=.42; uv=[]
    for j in range(nv):
        s=j/(nv-1); y=-debut-L*s; r0=.0455+.022*min(1,s*2.2); rev=1.+(.10 if y>-debut-.034 else 0)
        for i in range(nu):
            a=2*math.pi*i/nu; pl=.0042*math.sin(y*118+2.6*math.sin(a+graine)+3.4*noise.noise(Vector((math.cos(a)*1.1,math.sin(a)*1.1,y*13+graine))))*(.55+.9*noise.noise(Vector((math.cos(a+1)*.9,math.sin(a+1)*.9,y*9+graine*2))))*(0.25+min(1,s*5))+.0034*noise.noise(Vector((math.cos(a)*2,math.sin(a)*2,y*26+graine*3))); co=-.0007 if abs(y+debut+.029)<.0012 else 0; r=(r0+pl*(.4 if rev>1 else 1))*rev+co; v.append((math.cos(a)*r*1.08,y,math.sin(a)*r*.92-.004)); uv.append((i/nu*.26,s*L))
    f=[(j*nu+i,(j+1)*nu+i,(j+1)*nu+(i+1)%nu,j*nu+(i+1)%nu) for j in range(nv-1) for i in range(nu)]; o=maille('manche',v,f,TISSU); ul=o.data.uv_layers.new()
    for p_ in o.data.polygons:
        c_=[o.data.loops[l].vertex_index for l in p_.loop_indices]; w_=max(v_%nu for v_ in c_)==nu-1 and min(v_%nu for v_ in c_)==0
        for l,v_ in zip(p_.loop_indices,c_): ul.data[l].uv=((v_%nu+(nu if w_ and v_%nu==0 else 0))/nu*.26,uv[v_][1])
    so=o.modifiers.new('e','SOLIDIFY'); so.thickness=.0022; so.offset=-1; o.modifiers.new('s','SUBSURF').render_levels=1
    ab=ao.data.bones['avant']; d=(ab.tail_local-ab.head_local).normalized(); q=Vector((0,1,0)).rotation_difference(d); o.data.transform(q.to_matrix().to_4x4()); vg=o.vertex_groups.new(name='avant'); vg.add(list(range(len(v))),1,'REPLACE'); am=o.modifiers.new('a','ARMATURE'); am.object=ao; o.modifiers.move(2,0); o.parent=ao; return o
def main(P,E,niv=3,graine=0):
    o=charger(S+'/main.blend'); ao,AX,J,vs=monter(o); habiller(o,J,vs); poser(ao,AX,P,E); mr=[m for m in o.modifiers if m.type=='MULTIRES'][0]; mr.levels=2; mr.render_levels=niv; manche(ao,graine=graine); return o,ao,AX,J
PLAT={}
for d,(a,b_,c) in {'index':(1,-13,-14),'majeur':(1,-10,-11),'annulaire':(2,-16,-14),'auriculaire':(3,-8,-8)}.items(): PLAT.update({d+'1':a,d+'2':b_,d+'3':c})
PLAT.update({'pouce1':-4,'pouce2':-8}); EP={'pouce0':((0,1,0),-24),'main':((1,0,0),20),'index1':((0,0,1),-3),'auriculaire1':((0,0,1),-7),'annulaire1':((0,0,1),-3)}
GRIP={}
for d,(a,b_,c) in {'index':(50,64,30),'majeur':(58,68,34),'annulaire':(62,66,30),'auriculaire':(60,66,34)}.items(): GRIP.update({d+'1':a,d+'2':b_,d+'3':c})
GRIP.update({'pouce1':6,'pouce2':18}); EG={'pouce0':((0,1,0),6),'main':((0,0,1),16)}
QUOI=os.environ.get('QUOI','12'); LARG=float(os.environ.get('LARG','.300')); CY=float(os.environ.get('CY','-.012')); SEC=os.environ.get('SEC')=='1'
if '1' in QUOI:
    M1,A1,AX1,_=main(PLAT,EP,graine=1); rm=lier(bpy.data.objects.new('r1',None)); A1.parent=rm
    dg=bpy.context.evaluated_depsgraph_get(); ev=M1.evaluated_get(dg).to_mesh()
    ry=math.radians(-16); RM=Matrix.Rotation(ry,4,'X')@A1.matrix_world.inverted()@M1.matrix_world; zz=sorted((RM@v.co).z for v in ev.vertices); A1.rotation_euler=(ry,0,0); A1.location.z=-zz[int(len(zz)*.012)]
if '2' in QUOI:
    M2,A2,AX2,J2=main(GRIP,EG,graine=5); rt=lier(bpy.data.objects.new('r2',None)); A2.parent=rt
    # truelle dans le repère de la main : le manche traverse la paume, la lame part côté pouce
    phi=math.radians(30); H=Vector((.004,.088,-.034)); ax=Vector((math.cos(phi),math.sin(phi),-.10)).normalized(); up=(Vector((0,0,1))-ax*ax.z).normalized(); la=ax.cross(up); T=Matrix((la,ax,up)).transposed().to_4x4(); T.translation=H; tr=lier(bpy.data.objects.new('truelle',None)); tr.parent=A2; tr.matrix_local=T
    def enf(o,s=None): o.parent=tr; return o
    pr=[(-.062,.0135),(-.058,.0158),(-.03,.0166),(0,.0150),(.035,.0162),(.055,.0140),(.060,.0112)]; nu=48; v=[(math.cos(2*math.pi*i/nu)*r,y,math.sin(2*math.pi*i/nu)*r) for y,r in pr for i in range(nu)]; f=[(j*nu+i,(j+1)*nu+i,(j+1)*nu+(i+1)%nu,j*nu+(i+1)%nu) for j in range(len(pr)-1) for i in range(nu)]+[tuple(range(nu))]; o=enf(maille('manche_t',v,f,BOIS)); o.modifiers.new('s','SUBSURF').render_levels=2
    cu=bpy.data.curves.new('col','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0042; cu.bevel_resolution=6; sp=cu.splines.new('BEZIER'); PT=[(0,.055,0),(0,.082,.001),(0,.098,-.014),(0,.112,-.0235)]; sp.bezier_points.add(3)
    for p,c in zip(sp.bezier_points,PT): p.co=c; p.handle_left_type=p.handle_right_type='AUTO'
    cu.materials.append(ACIER); enf(lier(bpy.data.objects.new('col',cu)))
    nl=60; bl=[]; LL,LW=.090,.0235
    for i in range(nl+1):
        s=i/nl; y=.094+LL*s; w=LW*(min(1,(1-((max(0,s-.80))/.20)**2.2)))**.5*(.86+.14*min(1,s*8)); bl.append((y,max(w,.0004)))
    v=[(x*w,y,-.0255-.0025*math.sin(math.pi*(y-.094)/LL)) for y,w in bl for x in(-1,-.5,0,.5,1)]; f=[(j*5+i,j*5+i+1,(j+1)*5+i+1,(j+1)*5+i) for j in range(nl) for i in range(4)]; lame=enf(maille('lame',v,f,ACIER)); so=lame.modifiers.new('e','SOLIDIFY'); so.thickness=.0011; bv=lame.modifiers.new('b','BEVEL'); bv.width=.0003; bv.segments=2
    bout=Vector((0,.094+LL,-.0255))
    import bmesh; bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=6,radius=1)
    for q_ in bm.verts: d=q_.co.normalized(); q_.co=d*(1+.42*noise.noise(d*1.3+Vector((3,1,4)))+.16*noise.noise(d*3.6)+.09*noise.noise(d*9)+.05*noise.noise(d*22))
    me=bpy.data.meshes.new('tas'); bm.to_mesh(me); bm.free(); me.materials.append(PATE); [setattr(p,'use_smooth',True) for p in me.polygons]; tas=enf(lier(bpy.data.objects.new('tas',me)))
# ---------------- lumière et caméra ----------------
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(os.path.abspath(S+'/../../../..')+'/ressources-pbr/hdri/palermo_sidewalk_2k.hdr'); bg=nt.nodes['Background']; hs=nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=.25; nt.links.new(e.outputs[0],hs.inputs['Color']); nt.links.new(hs.outputs[0],bg.inputs[0]); lp=nt.nodes.new('ShaderNodeLightPath'); mm=nt.nodes.new('ShaderNodeMath'); mm.operation='MULTIPLY_ADD'; mm.inputs[1].default_value=-.13; mm.inputs[2].default_value=.24; nt.links.new(lp.outputs['Is Glossy Ray'],mm.inputs[0]); nt.links.new(mm.outputs[0],bg.inputs[1])
MIR=-1 if os.environ.get('MIR')=='1' else 1
def aire(nom,p,cible,en,tx,ty,col=(1,1,1)): p=(p[0]*MIR,p[1],p[2]); L=bpy.data.lights.new(nom,'AREA'); L.shape='RECTANGLE'; L.size=tx; L.size_y=ty; L.energy=en; L.color=col; o=lier(bpy.data.objects.new(nom,L)); o.location=p; o.rotation_euler=(Vector(cible)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return o
aire('cle',(.52,.62,.62),(0,0,0),11,.26,.26,(1,.93,.82)); aire('appoint',(-.8,-.2,.7),(0,-.05,0),1.9,.7,.7,(.92,.96,1)); aire('reflet',(.10,.95,.55),(0,.05,0),2.6,.9,.12,(1,1,1))
ca=bpy.data.cameras.new('c'); ca.sensor_fit='HORIZONTAL'; ca.sensor_width=36; cam=lier(bpy.data.objects.new('c',ca)); sc.camera=cam; ca.clip_start=.01
def lisser(t,k):
    if t<=k[0][0]: return k[0][1]
    for (a,x),(b_,y) in zip(k,k[1:]):
        if t<=b_: return lerp(x,y,sine((t-a)/(b_-a)))
    return k[-1][1]
def cadrer(t):
    D=.82; tl=math.radians(float(os.environ.get('TILT','13'))); c=Vector((0,CY,0)); cam.location=c+Vector((0,-math.sin(tl),math.cos(tl)))*D; cam.rotation_euler=(tl,0,0); ca.lens=36*D/LARG; ca.shift_x=float(os.environ.get('SX','0')); ca.shift_y=float(os.environ.get('SY','0'))
def etat(t):
    cadrer(t); u=prog(t,0,POSE)**2.2; ha=1-u; gon=1-math.exp(-max(0,t-POSE)*14)*math.cos(max(0,t-POSE)*30) if t>POSE else 0
    enf=.0009*math.sin(clamp((t-POSE)/.24)*math.pi); POSEE.location=(.030*ha,Y0-.034*ha,.034*ha+(.0004-enf if t>=POSE else 0)); POSEE.rotation_euler=(.10*ha,.13*ha,.10*ha)
    xr=lerp(.215,-.235,sine(prog(t,R0,R1))); front=xr if t>R0 else 9
    pate.data.vertices.foreach_set('co',[c for p in f_pate(front,gon) for c in p]); pate.data.update(); pate.hide_render=SEC
    if '1' in QUOI:
        r=prog(t,POSE+.22,POSE+.60)**2; rm.scale=(-1,1,1); rm.location=(.050+.030*ha+.20*r,Y0-.082-.034*ha-.25*r,.0012+.034*ha-enf+.09*r); rm.rotation_euler=(.10*ha+.25*r,.13*ha,math.radians(36)+.10*ha-.12*r)
        lv=clamp((t-POSE-.16)/.2); Q=dict(PLAT); [Q.__setitem__(d+'1',PLAT[d+'1']-7*lv+3*math.sin(clamp((t-POSE)/.2)*math.pi)) for d in('index','majeur','annulaire','auriculaire')]; poser(A1,AX1,Q,EP); cache=r>=1
        for o in [M1]+[c for c in A1.children]: o.hide_render=cache
    if '2' in QUOI:
        act=t>R0-.12; g=prog(t,R0,R1); vib=.0006*math.sin(t*37); ent=1-prog(t,R0-.12,R0+.02)
        dirp=math.radians(61); pente=math.radians(-21); roul=math.radians(16); ty=Vector((math.cos(dirp)*math.cos(pente),math.sin(dirp)*math.cos(pente),math.sin(pente))); tz=(Vector((0,0,1))-ty*ty.z).normalized(); tz=Quaternion(ty,roul)@tz; tx=ty.cross(tz); Mt=Matrix((tx,ty,tz)).transposed().to_4x4(); cib=Vector((xr+.004,YJ+.006+vib,.0012+.05*ent)); Mt.translation=cib-Mt.to_3x3()@bout
        rt.matrix_world=Mt@T.inverted(); k=.35+.65*min(1,g*1.5); tas.location=(-.013,bout.y-.026,bout.z+.0085*k); tas.scale=(.0200*k,.0290*k,.0095*k); tas.rotation_euler=(.1*math.sin(g*9),.12*math.sin(g*7),.25*math.sin(g*5)); tas.hide_render=g<=.004
        for o in [M2,tr]+list(A2.children)+list(tr.children): 
            if o.name!='tas': o.hide_render=not act or g>=1
        if not act or g>=1: tas.hide_render=True
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=ECH; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=5; cy.diffuse_bounces=2; cy.glossy_bounces=3; cy.transmission_bounces=1; cy.caustics_reflective=False; cy.sample_clamp_indirect=4
sc.render.resolution_x,sc.render.resolution_y,sc.render.resolution_percentage=1080,1920,PCT; sc.render.threads_mode='FIXED'; sc.render.threads=FILS; sc.render.use_persistent_data=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=float(os.environ.get('EXPO','.35')); sc.render.image_settings.file_format='PNG'
import time
SPR=os.environ.get('SPRITE')
def sprite():
    # main seule sur fond transparent : « plat » (main à plat, plan 4) ou « pouce » (poing, pouce tendu, plan 5)
    for o in bpy.data.objects:
        if o.type=='MESH' and o is not M1 and o.parent is not A1: o.hide_render=True
    if SPR=='pouce':
        PP={}
        for d,(a,b_,c) in {'index':(80,92,50),'majeur':(82,90,46),'annulaire':(84,88,44),'auriculaire':(72,84,44)}.items(): PP.update({d+'1':a,d+'2':b_,d+'3':c})
        PP.update({'pouce1':0,'pouce2':-8,'pouce3':-6}); poser(A1,AX1,PP,{'pouce0':((0,0,1),float(os.environ.get('Z0','4'))),'pouce1':((0,0,1),float(os.environ.get('Z1','10')))})
        pb=A1.pose.bones['pouce3']; G=pb.matrix@pb.bone.matrix_local.inverted(); fa=M1.data.attributes['.sculpt_face_set'].data; mo=lambda k: sum((p.center*p.area for p in M1.data.polygons if fa[p.index].value==k),Vector())/sum(p.area for p in M1.data.polygons if fa[p.index].value==k)
        a=(G.to_3x3()@(pb.bone.tail_local-pb.bone.head_local)).normalized(); dd=G.to_3x3()@(mo(83)-mo(82)); dd=(dd-a*dd.dot(a)).normalized(); print('IMG axes',a,dd)
        ta=Vector((.42,.80,-.22)).normalized(); td=Vector((-.10,.10,1)); td=(td-ta*td.dot(ta)).normalized(); Q=Matrix((ta,td,ta.cross(td))).transposed()@Matrix((a,dd,a.cross(dd)))
        rm.scale=(1,1,1); rm.location=(0,0,0); rm.rotation_euler=(0,0,0); A1.rotation_euler=Q.to_euler(); A1.location=Vector((float(os.environ.get('DX','0')),float(os.environ.get('CY','0'))+.012+float(os.environ.get('DY','0')),.012))-Q@pb.tail
def reperes():
    from bpy_extras.object_utils import world_to_camera_view as V; bpy.context.view_layer.update(); k=PCT/100; f=lambda p:(lambda v:(round((1-v.x)*1080*k,1),round((1-v.y)*1920*k,1)))(V(sc,cam,Vector(p))); print('IMG centre',f((0,Y0,0)),'bords',f((-C/2,Y0,0)),f((C/2,Y0,0)),flush=True)
if SPR: sc.render.film_transparent=True; sc.render.image_settings.color_mode='RGBA'
if os.environ.get('PASSES')=='1':
    for n_,o in enumerate(sorted(bpy.data.objects,key=lambda o:o.name)): o.pass_index=int(o.get('enc') or (n_*37)%251+3)
    vl=sc.view_layers[0]; vl.use_pass_object_index=True; vl.use_pass_normal=True; sc.use_nodes=True; ct=sc.node_tree; rl=ct.nodes['Render Layers']
    fo=ct.nodes.new('CompositorNodeOutputFile'); fo.base_path=os.path.dirname(OUT); fo.format.file_format='PNG'; fo.format.color_depth='16'; fo.file_slots.clear(); fo.file_slots.new('id'); fo.file_slots.new('nor')
    dv=ct.nodes.new('CompositorNodeMath'); dv.operation='DIVIDE'; dv.inputs[1].default_value=256; ct.links.new(rl.outputs['IndexOB'],dv.inputs[0]); ct.links.new(dv.outputs[0],fo.inputs[0])
    a_=ct.nodes.new('CompositorNodeMixRGB'); a_.blend_type='ADD'; a_.inputs[0].default_value=1; a_.inputs[2].default_value=(1,1,1,1); m_=ct.nodes.new('CompositorNodeMixRGB'); m_.blend_type='MULTIPLY'; m_.inputs[0].default_value=1; m_.inputs[2].default_value=(.5,.5,.5,1); ct.links.new(rl.outputs['Normal'],a_.inputs[1]); ct.links.new(a_.outputs[0],m_.inputs[1]); ct.links.new(m_.outputs[0],fo.inputs[1])
    for q_ in fo.file_slots: q_.save_as_render=False
if os.environ.get('ZONE'):
    z0=[float(v) for v in os.environ['ZONE'].split(',')]; sc.render.use_border=True; sc.render.use_crop_to_border=False; sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=1-z0[1],1-z0[0],z0[2],z0[3]
if os.environ.get('MONTRE')=='rien': POSEE.location.z=0
if TPS.startswith('f:'):
    L=[]
    for q_ in TPS[2:].split(','):
        r_=[int(v) for v in q_.split('-')]; L+=[(i,i/30) for i in (range(r_[0],r_[1]+1,r_[2] if len(r_)>2 else 1) if len(r_)>1 else r_)]
elif '-' in TPS: a,b_,p=(TPS.split('-')+['1'])[:3]; L=[(i,i/30) for i in range(int(a),int(b_),int(p))]
else: L=[(None,float(x)) for x in TPS.split(',')]
for i,t in L:
    f=f'{OUT}_{i:04d}.png' if i is not None else f'{OUT}_{t:.2f}.png'
    if i is not None and os.path.exists(f) and (os.environ.get('PASSES')!='1' or os.path.exists(f'{OUT}nor_{i:04d}.png')): continue
    if os.environ.get('DYN') and i is not None:   # truelle : seule la zone autour de l'outil et de la main est recalculée
        tip=.5-lerp(.215,-.235,sine(prog(t,R0,R1)))/LARG; sc.render.border_min_x=max(0,1-(tip+.62)); sc.render.border_max_x=min(1,1-(tip-.08))
    q0=time.time(); etat(t); SPR and (sprite(),reperes()); FO=sc.node_tree and sc.node_tree.nodes.get('File Output'); sc.frame_set(i if i is not None else int(t*100)); 
    if FO: FO.file_slots[0].path=os.path.basename(OUT)+'id_'; FO.file_slots[1].path=os.path.basename(OUT)+'nor_'
    bpy.context.view_layer.update(); sc.render.filepath=f; bpy.ops.render.render(write_still=True); print('IMG',f.split('/')[-1],round(time.time()-q0,1),'s',flush=True)
