# Plan 6 : le castor saute, cale le dernier carreau du mur, MAQUETTE
import os; S=os.environ['S']; os.environ.setdefault('SEC','1'); os.environ.setdefault('QUOI',''); os.environ.update(MIR='1',LARG='.64',CY='-.088',TILT='-7'); src=open(S+'/tout/noyau.py').read(); k_=src.index("sc.render.engine='CYCLES'"); exec(src[:k_]); exec(open(S+'/tout/outils3d.py').read())
YF=-.500; ECHC=.0585; LX=3*C+2*Jt; vider('c-10','c00','c10','c*-3'); trou(-LX/2-.0004,LX/2+.0004,Y0-C/2-.0004,Y0+C/2+.0004)
JAUNE=m_email('jaune',((.62,.25,.004),(.86,.42,.010),(.98,.62,.06))); BLANC=mat('blanc',(.90,.88,.83),.22,coat=1,sss=.1); NOIR=mat('noir',(.010,.009,.008),.3,coat=.6)
tm=lier(bpy.data.objects.new('tm',None)); car=boite('maq',LX,C,.0105,.0016,JAUNE,coin=.004); car.parent=tm; car.location.z=-.0052
t2=texte('MAQUETTE',.150,NOIR,F_BAN,relief=.0010,biseau=.0004,dilate=.0042); t1=texte('MAQUETTE',.150,BLANC,F_BAN,relief=.0032,biseau=.0012)
bpy.context.view_layer.update(); fx=(LX-.030)/t1.dimensions.x
for o,z in((t2,.0008),(t1,.0032)): o.parent=tm; o.scale=(fx,fx*1.02,1); o.location=(0,-.001,z); o.rotation_euler=(0,0,0)
# étiquette « Commente »
et=lier(bpy.data.objects.new('et',None)); pl=boite('etiq',.150,.047,.006,.0012,BLANC,coin=.010); pl.parent=et; tc_=texte('Commente',.030,NOIR,relief=.0008,biseau=.0002); tc_.parent=et; tc_['enc']=pl['enc']=99; tc_.location=(0,-.001,.0036)
# sol : béton ciré clair, poussière de chantier
SOL=m_mortier('sol',(.42,.39,.34),(.56,.52,.45),.55,90,.0006); sol=plan(-1.5,1.5,-.02,.9,0,SOL); sol.rotation_euler=(math.radians(90),0,0); sol.location=(0,YF,0); sol.scale=(1,1,1)
plinthe=boite('plinthe',3,.050,.014,.0015,m_email('vertp',((.002,.030,.012),(.004,.07,.026),(.012,.13,.05))),coin=.002); plinthe.location=(0,YF+.025,.007)
G=Castor(ECHC,S+'/tout/castor',poils=int(os.environ.get('POILS','60000'))); G.racine.location=(0,YF,.135)
aire('face',(.25,.05,1.2),(0,-.2,.1),3.2,.5,.5,(1,.96,.9)); aire('contre',(-.75,.35,.10),(0,-.15,.12),4.0,.12,.6,(1,.93,.78))
for l in bpy.data.objects:
    if l.type=='LIGHT' and l.name=='cle': l.data.energy=15; l.location.z=.95
    if l.type=='LIGHT' and l.name in('cle','face'): l.visible_glossy=False
TRISTE=os.environ.get('TRISTE')=='1'
BASE=Y0; HC=6.05*ECHC   # sommet du casque
def etat(t):
    if TRISTE:   # castor seul, fond transparent, pour la vignette
        cadrer(t); sc.render.film_transparent=True; sc.render.image_settings.color_mode='RGBA'; G.pose(999); [setattr(o,'hide_render',True) for o in bpy.data.objects if o.type in('MESH','FONT') and o.parent is not G.racine]; G.racine.location=(0,-.27,.135); return
    cadrer(t); pate.hide_render=True; i=int(round(t*30)); i=min(981,max(840,i))
    if t>32.7: i=936+(i-936)%45
    G.pose(i); A=G.lire(i); o,k,n,_=[q for q,m in zip(G.O,G.meta) if m['nom']=='casque_arete'][0]; som=A[k:k+n,1].max()*ECHC+YF   # haut du casque
    u=prog(t,28.44,28.60); v=u*u*(3-2*u)
    y0=som+C/2+.002; r=.010*math.sin(t*23)*(1-u)
    if t<28.60: tm.location=(0,lerp(y0,Y0,v) if t>28.44 else y0,lerp(.150,.012,v)); tm.rotation_euler=(lerp(.10,.02,v),0,lerp(.045*math.sin(t*9+1),0,v))
    else: w=clamp((t-28.60)/.07); reb=math.exp(-max(0,t-28.67)*22)*math.cos(max(0,t-28.67)*60)*.0010 if t>28.67 else 0; tm.location=(0,Y0,lerp(.012,.0008,w)+reb); tm.rotation_euler=(lerp(.02,0,w),0,0)
    p=prog(t,29.76,29.92); q=clamp(p*1.0); q=q*(1+.25*math.sin(q*math.pi)); et.scale=(max(.001,q),)*3; et.location=(-.140,Y0+C/2+.012,.016); et.rotation_euler=(0,0,.07)
    for o in et.children: o.hide_render=q<=.01
exec(src[k_:])
