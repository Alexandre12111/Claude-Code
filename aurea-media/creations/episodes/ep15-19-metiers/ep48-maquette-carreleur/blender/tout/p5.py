# Plan 5 : un pouce appuie sur un très gros bouton vert
import os; S=os.environ['S']; os.environ['SEC']='1'; os.environ['QUOI']='1'; os.environ.update(LARG='.300',CY='-.030',TILT='13'); src=open(S+'/tout/noyau.py').read(); k_=src.index("sc.render.engine='CYCLES'"); exec(src[:k_]); exec(open(S+'/tout/outils3d.py').read()); exec(open(S+'/tout/reperes.py').read())
for o in list(bpy.data.objects):
    if o.type=='MESH' and o is not M1 and o.parent is not A1: bpy.data.objects.remove(o,do_unlink=True)
PAGE=mat('page',(.80,.81,.83),.35,coat=.3); pg=plan(-.5,.5,-.6,.6,-.004,PAGE); pg['enc']=11
import bmesh; ph=maille('photo',[(.215,.055,0),(-.215,.055,0),(-.215,.345,0),(.215,.345,0)],[(0,1,2,3)],m_image('ph',os.environ['S']+'/tout/photo_h.png',force=.62,rug=.12),False); uv_=ph.data.uv_layers.new(); [setattr(uv_.data[i],'uv',q_) for i,q_ in enumerate(((0,0),(1,0),(1,1),(0,1)))]; ph['enc']=14; ph.location.z=-.0030
bd=boite('bord',.44,.006,.004,.001,mat('trait',(.02,.02,.02),.5)); bd.location=(0,.055,-.002); bd['enc']=16
VF=mat('socle',(.006,.13,.052),.35,coat=.6); VB=mat('bouton',(.008,.40,.125),.20,coat=1,sss=.05); BLA=mat('bla',(.95,.95,.93),.22,coat=.6)
LB,HB=.260,.150; YB=-.0945; soc=boite('socle',LB+.012,HB+.012,.014,.003,VF,coin=.040); soc.location=(0,YB-.002,.003); soc['enc']=24
bt=lier(bpy.data.objects.new('bt',None)); bo=boite('bouton',LB,HB,.024,.0065,VB,seg=8,coin=.036); bo.parent=bt; bo['enc']=28; ZH=.012
tx=texte('Appeler',.0480,BLA,relief=.0016,biseau=.0006,flop=True); tx.parent=bt; tx['enc']=33
D_="-30 -38 -36 -40 -46 -30 -46 -20 -44 18 -14 46 22 47 32 46 41 37 39 30 20 17 15 15 11 20 7 24 -8 18 -18 7 -24 -7 -20 -11 -14 -15 -16 -20"; n_=[float(v) for v in D_.split()]; p0=(n_[0],n_[1]); P=[p0]; seg=[('C',2),('C',8),('C',14),('L',20),('C',22),('C',28),('C',34)]
i=2
for ty in 'CCCLCCC':
    if ty=='L': P.append((n_[i],n_[i+1])); i+=2; continue
    a,b,c=[(n_[i+2*j],n_[i+2*j+1]) for j in range(3)]; q0=P[-1]; i+=6
    for s in range(1,13): u=s/12; P.append(tuple((1-u)**3*q0[j]+3*u*(1-u)**2*a[j]+3*u*u*(1-u)*b[j]+u**3*c[j] for j in(0,1)))
cu=bpy.data.curves.new('ico','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; sp_=cu.splines.new('POLY'); sp_.points.add(len(P)-1); [setattr(a,'co',(-x*.00056,-y*.00056,0,1)) for a,(x,y) in zip(sp_.points,P)]; sp_.use_cyclic_u=True; cu.extrude=.0016; cu.bevel_depth=.0006; cu.materials.append(BLA); ic=lier(bpy.data.objects.new('ico',cu)); ic.parent=bt; ic['enc']=36
bpy.context.view_layer.update(); lt=tx.dimensions.x; ecart=.012; tot=.053+ecart+lt; xg=tot/2; ic.location=(xg-.0265,.022,ZH+.0012); tx.location=(xg-.053-ecart-lt/2,.022,ZH+.0012)
PP={}; KP=float(os.environ.get('KP','1.75'))
for d,(a,b_,c) in {'index':(80,92,50),'majeur':(82,90,46),'annulaire':(84,88,44),'auriculaire':(72,84,44)}.items(): PP.update({d+'1':a,d+'2':b_,d+'3':c})
def pouce(cible,flex):
    PP.update({'pouce1':0,'pouce2':-8-4*flex,'pouce3':-6-12*flex}); poser(A1,AX1,PP,{'pouce0':((0,0,1),4.),'pouce1':((0,0,1),10.)}); pb=A1.pose.bones['pouce3']; G_=pb.matrix@pb.bone.matrix_local.inverted(); fa=M1.data.attributes['.sculpt_face_set'].data; mo=lambda k: sum((p.center*p.area for p in M1.data.polygons if fa[p.index].value==k),Vector())/sum(p.area for p in M1.data.polygons if fa[p.index].value==k)
    if not hasattr(pouce,'d'): pouce.d=mo(83)-mo(82)
    a=(G_.to_3x3()@(pb.bone.tail_local-pb.bone.head_local)).normalized(); dd=G_.to_3x3()@pouce.d; dd=(dd-a*dd.dot(a)).normalized(); ta=Vector((.42,.80,-.22)).normalized(); td=Vector((-.10,.10,1)); td=(td-ta*td.dot(ta)).normalized(); Q=Matrix((ta,td,ta.cross(td))).transposed()@Matrix((a,dd,a.cross(dd))); rm.scale=(KP,)*3; rm.location=cible; rm.rotation_euler=(0,0,0); A1.rotation_euler=Q.to_euler(); A1.location=-(Q@pb.tail)
for l in bpy.data.objects:
    if l.type=='LIGHT': l.data.energy*={'cle':.75,'appoint':1.5,'reflet':.8}[l.name]
TA=T_['bouton']+.10
def etat(t):
    cadrer(t); ap=prog(t,TA-.09,TA)*(1-prog(t,TA+.14,TA+.32)); en=1-(1-prog(t,T_['s5']+.35,TA-.12))**3; re=prog(t,TA+.30,TA+.75)**2; f=.0085*ap; bt.location=(0,YB,.013-f); d=1-en
    pouce((-.060-.17*d-.05*re,-.113-.19*d-.10*re,.0255+.0118*KP+.035*(1-ap)+.05*d+.03*re-f),ap)
exec(src[k_:])
