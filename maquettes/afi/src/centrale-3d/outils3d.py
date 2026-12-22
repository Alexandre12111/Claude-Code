"""Petite boîte à outils : volumes chanfreinés, tournage, tubes coudés, visserie, décalcomanies, matières."""
import bpy, bmesh, math
from mathutils import Vector, Matrix
D=bpy.data
V=lambda *a: Vector(a if len(a)==3 else a[0])

def pose(nom,bm,m,angle=34,pond=True):
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); me=D.meshes.new(nom); bm.to_mesh(me); bm.free()
    o=D.objects.new(nom,me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(angle))
    if pond: w=o.modifiers.new('n','WEIGHTED_NORMAL'); w.keep_sharp=True; w.weight=90
    return o
def boite(a,b,m,ch=.003,seg=3,nom='boite',mat=None):
    a,b=V(a),V(b); lo=Vector(map(min,a,b)); hi=Vector(map(max,a,b)); s=hi-lo
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.transform(bm,matrix=Matrix.Translation((lo+hi)/2)@Matrix.Diagonal((*s,1)),verts=bm.verts)
    if ch: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(ch,min(s)*.46),segments=seg,profile=.5,affect='EDGES',clamp_overlap=True)
    if mat: bmesh.ops.transform(bm,matrix=mat,verts=bm.verts)
    return pose(nom,bm,m)
def repere(p,d):
    d=V(d).normalized(); return Matrix.Translation(V(p))@Vector((0,0,1)).rotation_difference(d).to_matrix().to_4x4()
def conge(prof,r=.002,n=4):
    """arrondit les angles d'un profil (r,z)"""
    P=[Vector(p) for p in prof]; out=[P[0]]
    for a,b,c in zip(P,P[1:],P[2:]):
        u,v=a-b,c-b; lu,lv=u.length,v.length
        if lu<1e-7 or lv<1e-7 or abs(u.normalized().dot(v.normalized()))>.995: out.append(b); continue
        t=min(r,lu*.45,lv*.45); p,q=b+u.normalized()*t,b+v.normalized()*t
        for i in range(n+1): k=i/n; out.append(p*(1-k)**2+b*2*k*(1-k)+q*k*k)
    return out+[P[-1]]
def tour(p,d,prof,m,seg=96,r=.0,n=4,nom='tour',angle=34,arc=None):
    """profil (rayon, hauteur) tourné autour de l'axe p,d"""
    if r: prof=conge(prof,r,n)
    bm=bmesh.new(); M=repere(p,d); rg=[]
    for ra,z in prof: rg.append([bm.verts.new(M@Vector((0,0,z)))] if ra<1e-6 else [bm.verts.new(M@Vector((ra*math.cos(2*math.pi*i/seg),ra*math.sin(2*math.pi*i/seg),z))) for i in range(seg)])
    for a,b in zip(rg,rg[1:]):
        if len(a)==1 and len(b)==1: continue
        for i in range(seg):
            j=(i+1)%seg
            f=(a[0],b[j],b[i]) if len(a)==1 else (a[i],a[j],b[0]) if len(b)==1 else (a[i],a[j],b[j],b[i])
            bm.faces.new(f)
    return pose(nom,bm,m,angle)
def cyl(p,q,r,m,ch=.0015,seg=64,nom='cyl',r2=None):
    p,q=V(p),V(q); L=(q-p).length; r2=r if r2 is None else r2
    return tour(p,q-p,[(0,0),(r,0),(r2,L),(0,L)],m,seg,ch,3,nom)
def chemin(pts,rb,n=10):
    P=[V(p) for p in pts]; out=[P[0]]
    for i in range(1,len(P)-1):
        a,b,c=P[i-1],P[i],P[i+1]; u,v=(a-b).normalized(),(c-b).normalized(); co=max(-1,min(1,u.dot(v)))
        if co<-.9999: continue
        th=math.acos(co); r=rb[i-1] if isinstance(rb,(list,tuple)) else rb; t=min(r/math.tan(th/2),(a-b).length*.49 if i>1 else (a-b).length*.98,(c-b).length*.49 if i<len(P)-2 else (c-b).length*.98); r=t*math.tan(th/2)
        ce=b+(u+v).normalized()*(r/math.sin(th/2)); s,e=b+u*t-ce,b+v*t-ce; ax=s.cross(e).normalized(); al=s.angle(e)
        for k in range(n+1): out.append(ce+Matrix.Rotation(al*k/n,3,ax)@s)
    return out+[P[-1]]
def lisse(pts,n=14):
    """courbe souple (Catmull Rom) pour les flexibles"""
    P=[V(p) for p in pts]; P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; out=[]
    for a,b,c,d in zip(P,P[1:],P[2:],P[3:]):
        for i in range(n): t=i/n; out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return out+[P[-2]]
def tube(pts,r,m,rb=.05,seg=48,n=12,nom='tube',brut=False,bout=True):
    C=[V(p) for p in pts] if brut else chemin(pts,rb,n); T=[]
    for i in range(len(C)): T.append((C[min(i+1,len(C)-1)]-C[max(i-1,0)]).normalized())
    u=T[0].orthogonal().normalized(); bm=bmesh.new(); uv=bm.loops.layers.uv.new('uv'); rg=[]; lg=[0]
    for i,(c,t) in enumerate(zip(C,T)):
        if i: u=T[i-1].rotation_difference(t)@u; lg.append(lg[-1]+(c-C[i-1]).length)
        v=t.cross(u); rg.append([bm.verts.new(c+(u*math.cos(2*math.pi*k/seg)+v*math.sin(2*math.pi*k/seg))*r) for k in range(seg)])
    for i in range(len(rg)-1):
        for k in range(seg):
            j=(k+1)%seg; f=bm.faces.new((rg[i][k],rg[i][j],rg[i+1][j],rg[i+1][k]))
            for l,(a,b) in zip(f.loops,((k,i),(k+1,i),(k+1,i+1),(k,i+1))): l[uv].uv=(a/seg,lg[b])
    if bout: bm.faces.new(rg[0][::-1]); bm.faces.new(rg[-1])
    return pose(nom,bm,m)
def prisme(p,d,r,h,m,n=6,ch=.12,tourne=0,nom='hexa'):
    """écrou ou tête six pans, bords abattus"""
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r,depth=h); bmesh.ops.transform(bm,matrix=repere(p,d)@Matrix.Rotation(tourne,4,'Z')@Matrix.Translation((0,0,h/2)),verts=bm.verts)
    bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(r,h)*ch,segments=2,profile=.5,affect='EDGES',clamp_overlap=True)
    return pose(nom,bm,m,28)
def boulon(p,d,k,m,tige=True,t=.3):
    """rondelle, écrou et bout de tige filetée ; k : diamètre nominal"""
    d=V(d).normalized(); p=V(p); cyl(p,p+d*k*.18,k*1.12,m,k*.05,32); prisme(p+d*k*.18,d,k*.98,k*.78,m,tourne=t)
    if tige: cyl(p+d*k*.9,p+d*k*1.42,k*.5,m,k*.08,24)
def raccord(p,d,r,m,k=1.,s=1):
    """raccord union : collet, écrou six pans, collet"""
    p=V(p); d=V(d).normalized()
    tour(p,d,[(0,0),(r*1.2,0),(r*1.2,.012*k),(r*1.12,.014*k),(r*1.12,.02*k),(0,.02*k)],m,64,.0015); prisme(p+d*.018*k,d,r*1.56,.03*k,m,n=8 if s>1 else 6,ch=.1,tourne=.35)
    tour(p+d*.046*k,d,[(0,0),(r*1.26,0),(r*1.3,.004*k),(r*1.3,.018*k),(r*1.2,.022*k),(0,.022*k)],m,64,.0015); return p+d*.068*k
def colle(img,c,u,v,l,h,m,e=.0006,nom='decal'):
    """décalcomanie plane, centrée en c, posée à e de la surface"""
    c,u,v=V(c),V(u).normalized(),V(v).normalized(); n=u.cross(v); bm=bmesh.new(); L=bm.loops.layers.uv.new('uv')
    f=bm.faces.new([bm.verts.new(c+n*e+u*a*l/2+v*b*h/2) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))])
    for lo,w in zip(f.loops,((0,0),(1,0),(1,1),(0,1))): lo[L].uv=w
    me=D.meshes.new(nom); bm.to_mesh(me); bm.free(); o=D.objects.new(nom,me); bpy.context.scene.collection.objects.link(o); me.materials.append(m); return o
def colle_cyl(c,R,phi,z,l,h,m,e=.0008,n=48,nom='decal_cyl'):
    """décalcomanie posée sur une virole verticale d'axe c ; phi mesuré depuis la face avant (vers la droite)"""
    bm=bmesh.new(); L=bm.loops.layers.uv.new('uv'); R+=e; g=[]
    for i in range(n+1):
        a=phi+(i/n-.5)*l/R; g.append([bm.verts.new((c[0]+R*math.sin(a),c[1]-R*math.cos(a),z+s*h/2)) for s in (-1,1)])
    for i in range(n):
        f=bm.faces.new((g[i][0],g[i+1][0],g[i+1][1],g[i][1])); f.smooth=True
        for lo,w in zip(f.loops,((i/n,0),((i+1)/n,0),((i+1)/n,1),(i/n,1))): lo[L].uv=w
    me=D.meshes.new(nom); bm.to_mesh(me); bm.free(); o=D.objects.new(nom,me); bpy.context.scene.collection.objects.link(o); me.materials.append(m); return o

# ---------- matières ----------
class N:
    """raccourci pour écrire un graphe de nœuds"""
    def __init__(s,nom):
        s.m=D.materials.new(nom); s.m.use_nodes=True; s.t=s.m.node_tree; s.t.nodes.clear(); s.out=s.n('ShaderNodeOutputMaterial')
    def n(s,t,**k):
        x=s.t.nodes.new(t)
        for a,b in k.items(): setattr(x,a,b)
        return x
    def l(s,a,b): s.t.links.new(a,b)
    def pos(s): return s.n('ShaderNodeNewGeometry').outputs['Position']
    def bruit(s,vec,ech,det=4,rug=.5,**k):
        x=s.n('ShaderNodeTexNoise'); x.inputs['Scale'].default_value=ech; x.inputs['Detail'].default_value=det; x.inputs['Roughness'].default_value=rug; s.l(vec,x.inputs['Vector'])
        return x.outputs['Fac'] if 'Fac' in x.outputs else x.outputs[0]
    def borne(s,f,a,b,c,d):
        x=s.n('ShaderNodeMapRange'); x.clamp=True
        for i,v in enumerate((a,b,c,d)): x.inputs[i+1].default_value=v
        s.l(f,x.inputs[0]); return x.outputs[0]
    def rampe(s,f,*pts):
        x=s.n('ShaderNodeValToRGB'); e=x.color_ramp.elements
        while len(e)<len(pts): e.new(.5)
        for el,(p,c) in zip(e,pts): el.position=p; el.color=(*c,1)
        s.l(f,x.inputs[0]); return x.outputs[0]
    def math(s,op,a,b=None):
        x=s.n('ShaderNodeMath',operation=op)
        for i,v in enumerate((a,b)):
            if v is None: continue
            if isinstance(v,(int,float)): x.inputs[i].default_value=v
            else: s.l(v,x.inputs[i])
        return x.outputs[0]
    def mel(s,f,a,b,mode='MIX'):
        x=s.n('ShaderNodeMix',data_type='RGBA',blend_type=mode)
        i={k.identifier:k for k in x.inputs}; F,A,B=i['Factor_Float'],i['A_Color'],i['B_Color']
        for so,v in ((F,f),(A,a),(B,b)):
            if isinstance(v,(int,float)): so.default_value=v
            elif isinstance(v,tuple): so.default_value=(*v,1)
            else: s.l(v,so)
        return {k.identifier:k for k in x.outputs}['Result_Color']
    def bsdf(s,**k):
        b=s.n('ShaderNodeBsdfPrincipled'); s.l(b.outputs[0],s.out.inputs[0])
        for a,v in k.items():
            i=b.inputs[a.replace('_',' ')]
            if isinstance(v,tuple): i.default_value=(*v,1)
            elif isinstance(v,(int,float)): i.default_value=v
            else: s.l(v,i)
        return b
    def relief(s,b,h,force,dist,norm=None):
        x=s.n('ShaderNodeBump'); x.inputs['Strength'].default_value=force; x.inputs['Distance'].default_value=dist; s.l(h,x.inputs['Height'])
        if norm is not None: s.l(norm,x.inputs['Normal'])
        s.l(x.outputs[0],b.inputs['Normal']); return x.outputs[0]
def laque(nom,c,rug=.36,peau=.035,poussiere=.0,vernis=0,var=.07,ech=900):
    """tôle laquée au four : léger relief peau d'orange, brillance irrégulière, voile de poussière sur les dessus"""
    k=N(nom); p=k.pos(); r=k.borne(k.bruit(p,3.2,5,.6),.3,.7,rug-var,rug+var); col=c
    if poussiere:
        z=k.n('ShaderNodeSeparateXYZ'); k.l(k.n('ShaderNodeNewGeometry').outputs['Normal'],z.inputs[0]); f=k.math('MULTIPLY',k.borne(z.outputs[2],.55,1,0,1),k.borne(k.bruit(p,7,6,.65),.25,.75,.25,1))
        f=k.math('MULTIPLY',f,poussiere); col=k.mel(f,c,(.30,.28,.255)); r=k.math('ADD',r,k.math('MULTIPLY',f,.5))
    b=k.bsdf(Base_Color=col,Roughness=r,Coat_Weight=vernis,Coat_Roughness=.12); k.relief(b,k.bruit(p,ech,2,.5),peau,.001); return k.m
def metal(nom,c,rug=.24,var=.08,ech=40,relief=0):
    k=N(nom); p=k.pos(); b=k.bsdf(Base_Color=c,Metallic=1.,Roughness=k.borne(k.bruit(p,ech,5,.6),.3,.7,max(.03,rug-var),rug+var))
    if relief: k.relief(b,k.bruit(p,ech*9,3,.6),relief,.001)
    return k.m
def plastique(nom,c,rug=.42,relief=.03,ech=1400,**k2):
    k=N(nom); b=k.bsdf(Base_Color=c,Roughness=rug,**k2)
    if relief: k.relief(b,k.bruit(k.pos(),ech,2,.5),relief,.001)
    return k.m
def imprime(nom,fic,rug=.35,emis=0,mask=True):
    """image posée en décalcomanie (transparence de l'image)"""
    k=N(nom); t=k.n('ShaderNodeTexImage'); t.image=D.images.load(fic,check_existing=True); t.extension='CLIP'; t.interpolation='Cubic'
    b=k.bsdf(Base_Color=t.outputs[0],Roughness=rug)
    if mask: k.l(t.outputs[1],b.inputs['Alpha'])
    if emis: k.l(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=emis
    return k.m
