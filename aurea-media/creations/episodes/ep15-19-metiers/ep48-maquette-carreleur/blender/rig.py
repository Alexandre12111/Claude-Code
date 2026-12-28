# Squelette de la main (corps masculin réaliste, Blender Studio, CC0) : repère canonique = poignet en (0,0,0), doigts vers +Y, dos vers +Z.
import bpy, numpy as np, math
from mathutils import Vector, Matrix, Quaternion
DOIGTS={'index':(76,77,78,79),'majeur':(72,73,74,75),'annulaire':(68,69,70,71),'auriculaire':(64,65,66,67),'pouce':(80,81,82,83)}; PAUME=9; AVANT=12
def charger(path):
    with bpy.data.libraries.load(path) as (a,b): b.objects=['main']
    o=b.objects[0]; bpy.context.scene.collection.objects.link(o); return o
def monter(o):
    me=o.data; fa=me.attributes['.sculpt_face_set'].data; vs={}
    for p in me.polygons: vs.setdefault(fa[p.index].value,set()).update(p.vertices)
    co=lambda s: Vector(np.mean([me.vertices[i].co for i in s],0)); com=lambda a,b: co(vs[a]&vs[b])
    J={}
    for d,(a,b,c,n) in DOIGTS.items():
        racine=com(PAUME,a) if vs[PAUME]&vs[a] else co(vs[a]); j=[racine,com(a,b),com(b,c)]; bout=co(vs[n]); ax=(j[2]-j[1]).normalized()
        dist=[me.vertices[i].co for i in vs[c]|vs[n]]; L=max((v-j[2]).dot(ax) for v in dist); tip=co(vs[c]); j.append(j[2]+(co([i for i in vs[c]|vs[n] if (me.vertices[i].co-j[2]).dot(ax)>L*.7])-j[2]).normalized()*L); J[d]=(j,bout)
    poignet=com(PAUME,AVANT); mc=J['majeur'][0][0]; y=(mc-poignet).normalized(); cote=J['auriculaire'][0][0]-J['index'][0][0]
    z=cote.cross(y).normalized(); dos=sum(((J[d][1]-J[d][0][2]) for d in('index','majeur','annulaire')),Vector()); z=-z if z.dot(dos)>0 else z; x=y.cross(z).normalized(); z=x.cross(y)
    M=Matrix((x,y,z)).to_4x4()@Matrix.Translation(-poignet); assert M.determinant()>0
    me.transform(M); me.update(); T=lambda v:M@v
    # articulation métacarpienne : un peu en arrière de la commissure
    arm=bpy.data.armatures.new('sq'); ao=bpy.data.objects.new('sq',arm); bpy.context.scene.collection.objects.link(ao); bpy.context.view_layer.objects.active=ao; ao.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
    eb=arm.edit_bones; b=eb.new('avant'); b.head=co(vs[AVANT])*2; b.tail=(0,0,0); h=eb.new('main'); h.head=(0,0,0); h.tail=T(mc)*.75; h.parent=b; AX={}
    for d,(j,bout) in J.items():
        P=[T(v) for v in j]; ong=T(bout); dirp=(P[1]-P[0]).normalized()
        if d!='pouce': P[0]=P[0]-dirp*.018
        ax=(P[3]-P[2]).normalized(); dd=(ong-P[2]); dd=(dd-ax*dd.dot(ax)).normalized(); flex=ax.cross(dd).normalized()   # rotation positive : vers la paume
        if (Quaternion(flex,.3)@ax).dot(dd)>ax.dot(dd): flex=-flex
        par=h
        if d=='pouce':
            m=eb.new('pouce0'); m.head=Vector((P[0].x*.35,P[0].y*.18,P[0].z*.4)); m.tail=P[0]; m.parent=h; par=m; AX['pouce0']=flex
        for k in range(3): b=eb.new(f'{d}{k+1}'); b.head=P[k]; b.tail=P[k+1]; b.parent=par; par=b; AX[f'{d}{k+1}']=flex
    J2={d:[T(v) for v in j] for d,(j,_) in J.items()}; bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(True); bpy.context.view_layer.objects.active=ao; mr=[m for m in o.modifiers if m.type=='MULTIRES'][0]
    bpy.ops.object.parent_set(type='ARMATURE_AUTO'); bpy.context.view_layer.objects.active=o
    while o.modifiers[0].type!='ARMATURE': bpy.ops.object.modifier_move_up(modifier=[m for m in o.modifiers if m.type=='ARMATURE'][0].name)
    # les poids suivent les phalanges : rien ne bave sur le doigt voisin
    noms={v.index:v.name for v in o.vertex_groups}; app={}
    for d,(a,b_,c,n) in DOIGTS.items():
        for s in(a,b_,c,n):
            for i in vs[s]: app.setdefault(i,set()).add(d)
    for v in me.vertices:
        if v.index in app and v.index not in vs[PAUME]:
            for g in list(v.groups):
                nm=noms[g.group].rstrip('0123456789')
                if nm in DOIGTS and nm not in app[v.index]: o.vertex_groups[g.group].remove([v.index])
    o['axes']={k:list(v) for k,v in AX.items()}; bpy.context.view_layer.update(); return ao,AX,J2,vs
def poser(ao,AX,P,ecart={}):
    for b in ao.pose.bones:
        b.rotation_mode='QUATERNION'; q=Quaternion()
        if b.name in P and b.name in AX: ax=b.bone.matrix_local.to_3x3().inverted()@AX[b.name]; q=Quaternion(ax,math.radians(P[b.name]))
        if b.name in ecart: q=Quaternion(b.bone.matrix_local.to_3x3().inverted()@Vector(ecart[b.name][0]),math.radians(ecart[b.name][1]))@q
        b.rotation_quaternion=q
    bpy.context.view_layer.update()
