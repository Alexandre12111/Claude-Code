# Plan 4 : la main pose le carreau suivant, la carte de la ville pousse sur le carrelage, le repère tombe
import os; S=os.environ['S']; os.environ['SEC']='1'; os.environ['QUOI']='1' if float(os.environ.get('SANSMAIN','0'))==0 else ''; os.environ.update(LARG='.49',TILT='21'); src=open(S+'/tout/noyau.py').read(); k_=src.index("sc.render.engine='CYCLES'"); exec(src[:k_]); exec(open(S+'/tout/outils3d.py').read()); exec(open(S+'/tout/reperes.py').read())
etat0=etat; TP=T_['s4']+.62
plan(-1.2,1.2,.58,1.4,-.0018,JOINT); plan(-1.2,-.58,-1.2,1.4,-.0018,JOINT); plan(.58,1.2,-1.2,1.4,-.0018,JOINT); plan(-1.2,1.2,-1.2,-.58,-.0018,JOINT)
BLC=mat('route',(.90,.86,.76),.22,coat=1); EAU=m_email('eau',((.010,.11,.30),(.025,.24,.52),(.08,.42,.70))); MUR_=mat('murm',(.90,.86,.78),.55); PARC=mat('parc',(.22,.58,.15),.7,bosse=(300,.6,.002)); TRONC=mat('tronc',(.22,.10,.04),.7); FEUI=mat('feui',(.16,.46,.10),.6,bosse=(120,.8,.004)); ROUGE=mat('rouge',(.86,.030,.018),.16,coat=1); BLANC=mat('blanc',(.93,.91,.87),.2,coat=1); TOITS=[mat('toit%d'%i,c,.6,bosse=(260,.7,.0012)) for i,c in enumerate(((.62,.13,.045),(.80,.30,.05),(.30,.09,.05)))]
def route(pts,l,mt,e,z=.0016,ferme=False):
    cu=bpy.data.curves.new('r','CURVE'); cu.dimensions='3D'; sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for p,c in zip(sp.bezier_points,pts): p.co=(c[0],c[1],0); p.handle_left_type=p.handle_right_type='AUTO'
    sp.resolution_u=20; pr=bpy.data.curves.new('pr','CURVE'); pr.dimensions='2D'; q_=pr.splines.new('POLY'); P=[(math.cos(a)*l/2*(1 if abs(math.cos(a))>.0 else 1),math.sin(a)*.0032) for a in [math.pi*i/14 for i in range(15)]]+[(-l/2,-.002),(l/2,-.002)]; q_.points.add(len(P)-1); [setattr(a,'co',(x,y,0,1)) for a,(x,y) in zip(q_.points,P)]; q_.use_cyclic_u=True; po=bpy.data.objects.new('pr',pr); cu.bevel_mode='OBJECT'; cu.bevel_object=po; cu.use_fill_caps=True; cu.twist_mode='Z_UP'; cu.materials.append(mt); o=lier(bpy.data.objects.new('r',cu)); o.location.z=z; o['enc']=e; COL.objects.link(po); po.hide_render=True; return o
c_=Vector((0,Y0))
ROUTES=[route([(0,Y0),(.05,.045),(.085,.12),(.075,.22),(.12,.36),(.09,.50),(.16,.70)],.022,BLC,40),route([(0,Y0),(-.06,.02),(-.13,.075),(-.20,.085),(-.34,.13),(-.55,.10)],.022,BLC,40),route([(0,Y0),(.03,-.07),(.015,-.17),(.06,-.27),(.05,-.42),(.06,-.62)],.022,BLC,40),route([(0,Y0),(.07,-.02),(.16,.005),(.24,-.03),(.36,-.02),(.55,-.05)],.022,BLC,40),route([(-.06,.02),(-.10,-.07),(-.17,-.13),(-.19,-.24),(-.30,-.34),(-.45,-.5)],.015,BLC,41),route([(.085,.12),(.02,.17),(-.06,.19),(-.10,.27),(-.09,.40),(-.14,.54),(-.10,.72)],.015,BLC,41),route([(.16,.005),(.155,-.09),(.19,-.17),(.17,-.30),(.22,-.42),(.2,-.62)],.015,BLC,41)]
EAUX=[route([(-.36,-.02),(-.25,-.035),(-.21,-.09),(-.10,-.16),(-.05,-.26),(-.08,-.42)],.040,EAU,44,z=-.0006)]
DEB=[0,0,0,0,.30,.45,.40]
rng=random.Random(7); OBJ=[]
def loin(x,y,m):
    for o in ROUTES+EAUX:
        L_=o.data.splines[0].bezier_points
        for a,b in zip(L_,L_[1:]):
            for i in range(9):
                p=a.co.lerp(b.co,i/8)
                if (p.x-x)**2+(p.y-y)**2<m*m: return False
    return True
def maison(x,y,a,k,tt):
    e_=lier(bpy.data.objects.new('m',None)); w_,d_,h_=.030*k,.024*k,.017*k; b_=boite('mur',w_,d_,h_,.0008,MUR_); b_.location.z=h_/2; b_.parent=e_; b_['enc']=100
    v=[(-w_*.58,-d_*.60,h_),(w_*.58,-d_*.60,h_),(w_*.58,d_*.60,h_),(-w_*.58,d_*.60,h_),(-w_*.58,0,h_+.014*k),(w_*.58,0,h_+.014*k)]; t_=maille('toit',v,[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5),(0,3,2,1)],tt,False); t_.parent=e_; t_['enc']=110+rng.randrange(20); ch_=boite('chem',.0045*k,.0045*k,.012*k,.0004,MUR_); ch_.location=(w_*.28,d_*.22,h_+.012*k); ch_.parent=e_; ch_['enc']=140
    e_.location=(x,y,.0005); e_.rotation_euler=(0,0,a); OBJ.append((e_,math.hypot(x,y-Y0)))
def arbre(x,y,k):
    e_=lier(bpy.data.objects.new('a',None)); import bmesh; bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=.0105*k)
    for q_ in bm.verts: q_.co*=1+.22*noise.noise(q_.co*160+Vector((x*90,y*90,0)))
    me=bpy.data.meshes.new('f'); bm.to_mesh(me); bm.free(); me.materials.append(FEUI); [setattr(p,'use_smooth',True) for p in me.polygons]; o=lier(bpy.data.objects.new('f',me)); o.location.z=.017*k; o.parent=e_; o['enc']=150+rng.randrange(30); t_=boite('t',.004*k,.004*k,.012*k,.0008,TRONC); t_.location.z=.006*k; t_.parent=e_; t_['enc']=190; e_.location=(x,y,0); OBJ.append((e_,math.hypot(x,y-Y0)))
n_=0; P_=[]
while n_<46:
    x,y=rng.uniform(-.25,.25),rng.uniform(-.34,.60)
    if math.hypot(x,y-Y0)<.062 or not loin(x,y,.031) or any((x-a)**2+(y-b)**2<.0025 for a,b in P_): 
        if rng.random()<.002: n_+=1
        continue
    P_.append((x,y)); n_+=1
    if n_%5==0: [arbre(x+.016*math.cos(a),y+.016*math.sin(a),rng.uniform(.8,1.2)) for a in (0,2.1,4.2)]
    else: maison(x,y,rng.uniform(-.5,.5)+(0 if rng.random()<.6 else 1.57),rng.uniform(.95,1.3),TOITS[rng.randrange(3)])
# repère rouge : corps de révolution penché vers la caméra, pastille blanche
pin=lier(bpy.data.objects.new('pin',None)); Rp=.036; Lp=.104; pr=[]; nu=64
for i in range(41):
    s=i/40; h=s*(Lp+Rp); 
    a0=math.asin(Rp/Lp); hc=Lp-Rp*math.sin(a0); r_=h*math.tan(a0) if h<hc else math.sqrt(max(0,Rp**2-(h-Lp)**2)); pr.append((max(r_,.0004),h))
f_=[(j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i) for j in range(40) for i in range(nu)]; pc=maille('pinc',[(math.cos(2*math.pi*i/nu)*r_,math.sin(2*math.pi*i/nu)*r_*.80,h) for r_,h in pr for i in range(nu)],f_,ROUGE); pc.parent=pin; pc['enc']=201
import bmesh; bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=48,v_segments=24,radius=1); me=bpy.data.meshes.new('pas'); bm.to_mesh(me); bm.free(); me.materials.append(BLANC); [setattr(p,'use_smooth',True) for p in me.polygons]; pa=lier(bpy.data.objects.new('pas',me)); pa.scale=(.0165,.0070,.0165); pa.location=(0,-Rp*.80+.002,Lp); pa.parent=pin; pa['enc']=207
aire('cot',(-.7,.1,.5),(0,.05,0),2.2,.2,.7,(.9,.95,1))
def ressort(u): return 0 if u<=0 else 1-math.exp(-5.5*u)*math.cos(9*u) if u<1.4 else 1
def etat(t):
    os.environ['LARG']; et=t-T_['s4']-.20; etat0(et); z_=lisser(t,[(T_['s4']-.2,0),(TP,.06),(T_['ville']+.45,1)]); L_=lerp(.345,.49,z_); cy_=lerp(.045,.0875,z_); D=.95; tl=math.radians(lerp(15,24,z_)); c=Vector((0,cy_,0)); cam.location=c+Vector((0,-math.sin(tl),math.cos(tl)))*D; cam.rotation_euler=(tl,0,0); ca.lens=36*D/L_
    w_=t-TP
    for o,d in zip(ROUTES,DEB): u=clamp((w_-.16-d)/.85); o.data.bevel_factor_end=sine(u); o.hide_render=u<=0
    u=clamp((w_-.30)/1.0); EAUX[0].data.bevel_factor_end=sine(u); EAUX[0].hide_render=u<=0
    for o,d in OBJ:
        s=ressort((w_-.26-d*1.5)/.42); o.scale=(max(.001,s),max(.001,s),max(.001,s*(1+.35*(s-1)))) if s>0 else (.001,)*3
        for q_ in o.children: q_.hide_render=s<=.01
    tb=T_['pin']+.04; w=t-tb; h=clamp((w+.24)/.24); z=lerp(.36,0,h**1.8); ec=1-.24*math.exp(-w*11)*math.cos(w*34) if w>0 else 1+.12*h; pin.location=(0,Y0-.002,.0012+z); pin.scale=(2-ec if w>0 else 1/ec**.5,2-ec if w>0 else 1,ec); pin.rotation_euler=(math.radians(-54),0,0)
    for q_ in pin.children: q_.hide_render=w<-.24
exec(src[k_:])
