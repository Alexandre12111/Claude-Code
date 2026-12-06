# Piste B : le même plan test que la piste A, rendu dans Blender Cycles (lumière calculée par tracé de rayons).
# Usage : blender -b -P scene.py -- [--res 0.5] [--samples 64] [--frames 1-180] [--out dossier] [--image 30]
# Coordonnées : on garde celles de three.js (y vers le haut) grâce au groupe Y_UP (rotation de 90° autour de X).
import bpy, math, sys, os
from mathutils import Vector, Matrix, Euler

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(nom, defaut):
    return type(defaut)(ARGS[ARGS.index(nom) + 1]) if nom in ARGS else defaut
ICI = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(ICI, '..', 'film', 'assets')
FPS, DUR = 30, 6.0
T_SOLEIL, T_APPEL, T_REGARD = (2.0, 3.4), 3.7, 4.5
clamp = lambda x, a=0., b=1.: min(b, max(a, x)); seg = lambda t, a, b: clamp((t - a) / (b - a)); ss = lambda x: x * x * (3 - 2 * x)
eio = lambda x: 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
sc.render.fps = FPS; sc.frame_start, sc.frame_end = 1, int(DUR * FPS)
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920; sc.render.resolution_percentage = int(opt('--res', 1.0) * 100)
sc.cycles.samples = opt('--samples', 64); sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
sc.cycles.max_bounces = 6; sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False
sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .5
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 94

yup = bpy.data.objects.new('Y_UP', None); sc.collection.objects.link(yup); yup.rotation_euler = (math.pi / 2, 0, 0)
def lier(o, parent=yup): o.parent = parent; return o
def vide(nom, pos=(0, 0, 0), rot=(0, 0, 0), parent=yup):
    e = bpy.data.objects.new(nom, None); sc.collection.objects.link(e); e.parent = parent; e.location = pos; e.rotation_euler = rot; return e

# ── matériaux ──
def img(chemin, couleur=True):
    i = bpy.data.images.load(chemin, check_existing=True); i.colorspace_settings.name = 'sRGB' if couleur else 'Non-Color'; return i
def pbr(nom, echelle):
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (echelle, echelle, echelle); nt.links.new(tc.outputs['UV'], mp.inputs['Vector'])
    def t(f, couleur):
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = img(os.path.join(A, 'textures', nom, f), couleur); nt.links.new(mp.outputs['Vector'], n.inputs['Vector']); return n
    nt.links.new(t('diff.jpg', True).outputs['Color'], b.inputs['Base Color'])
    nt.links.new(t('rough.jpg', False).outputs['Color'], b.inputs['Roughness'])
    nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t('nor.jpg', False).outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m
def simple(nom, couleur, rugo=.5, **k):
    m = bpy.data.materials.new(nom); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*couleur, 1); b.inputs['Roughness'].default_value = rugo
    for cle, v in k.items(): b.inputs[cle].default_value = v
    return m
def boite(nom, taille, pos, mat):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = nom; o.scale = taille; bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.cube_project(cube_size=1); bpy.ops.object.mode_set(mode='OBJECT')
    o.data.materials.append(mat); lier(o); o.location = pos; return o

# ── décor : bureau en chêne, mur en plâtre avec fenêtre ──
chene, platre = pbr('oak_veneer_01', 1.2), pbr('white_plaster_02', 1.5)
boite('bureau', (2.4, .04, 1.4), (0, -.02, -.2), chene)
ZM = -.75
for n, (x, y, w, h) in enumerate([(-1.6, .9, 2.1, 2.6), (1.6, .9, 2.1, 2.6), (0, -.2, 1.1, .64), (0, 1.85, 1.1, .7)]): boite(f'mur{n}', (w, h, .12), (x, y, ZM - .06), platre)
bois = simple('bois_peint', (.86, .84, .8), .45)
for n, (x, y, w, h) in enumerate([(0, .15, 1.1, .06), (0, 1.47, 1.1, .06), (-.52, .81, .06, 1.38), (.52, .81, .06, 1.38), (0, .81, .045, 1.38), (0, .95, 1.1, .045)]): boite(f'cadre{n}', (w, h, .07), (x, y, ZM - .06), bois)
boite('appui', (1.2, .03, .2), (0, .105, ZM + .03), bois)
# vitre avec gouttes (relief de Voronoï), qui sèche quand le soleil arrive
bpy.ops.mesh.primitive_plane_add(size=1); vitre = bpy.context.object; vitre.name = 'vitre'; vitre.scale = (1.02, 1.3, 1); lier(vitre); vitre.location = (0, .81, ZM - .05)
mv = bpy.data.materials.new('vitre'); mv.use_nodes = True; nt = mv.node_tree; b = nt.nodes['Principled BSDF']
b.inputs['Transmission Weight'].default_value = 1; b.inputs['Roughness'].default_value = 0; b.inputs['IOR'].default_value = 1.45
vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 60; vo.feature = 'DISTANCE_TO_EDGE'
cr = nt.nodes.new('ShaderNodeMapRange'); cr.inputs['From Min'].default_value = 0; cr.inputs['From Max'].default_value = .18
bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = .002; nt.links.new(vo.outputs['Distance'], cr.inputs['Value']); nt.links.new(cr.outputs['Result'], bp.inputs['Height'])
nt.links.new(bp.outputs['Normal'], b.inputs['Normal']); vitre.data.materials.append(mv)
for t, s in [(0, 1.), (T_SOLEIL[0], 1.), (T_SOLEIL[1], .03)]: bp.inputs['Strength'].default_value = s; bp.inputs['Strength'].keyframe_insert('default_value', frame=t * FPS + 1)

# ── ciel : la rue grise puis la rue ensoleillée (les deux HDRI fondus) ──
w = bpy.data.worlds.new('rue'); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
out = nt.nodes.new('ShaderNodeOutputWorld'); mx = nt.nodes.new('ShaderNodeMixShader')
def fond(nom, rot, force):
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2] = rot
    e = nt.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(os.path.join(A, 'hdri', f'{nom}_2k.hdr'))
    bg = nt.nodes.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = force
    nt.links.new(tc.outputs['Generated'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], e.inputs['Vector']); nt.links.new(e.outputs['Color'], bg.inputs['Color']); return bg
nt.links.new(fond('cobblestone_parish_road', math.radians(-47), .55).outputs[0], mx.inputs[1]); nt.links.new(fond('palermo_sidewalk', math.radians(-126), .9).outputs[0], mx.inputs[2])
nt.links.new(mx.outputs[0], out.inputs['Surface'])
for t, k in [(0, 0), (T_SOLEIL[0], 0), (T_SOLEIL[1], 1)]: mx.inputs[0].default_value = k; mx.inputs[0].keyframe_insert('default_value', frame=t * FPS + 1)

# soleil : perce derrière la fenêtre et balaie le bureau
sol = bpy.data.lights.new('soleil', 'SUN'); sol.color = (1, .84, .66); sol.angle = math.radians(.8)
so = bpy.data.objects.new('soleil', sol); sc.collection.objects.link(so); lier(so)
DIRS = Vector((-.25, .62, -1)).normalized()
for f in range(1, int(DUR * FPS) + 2, 3):
    t = (f - 1) / FPS; k = ss(seg(t, *T_SOLEIL)); d = Matrix.Rotation((1 - k) * .25, 3, 'Y') @ DIRS
    so.rotation_mode = 'QUATERNION'; so.rotation_quaternion = (-d).to_track_quat('-Z', 'Y'); so.keyframe_insert('rotation_quaternion', frame=f)
    sol.energy = 14 * k; sol.keyframe_insert('energy', frame=f)
# un léger voile dans la pièce : les rayons du soleil deviennent visibles
bpy.ops.mesh.primitive_cube_add(size=1); vol = bpy.context.object; vol.name = 'air'; vol.scale = (1.4, 1.2, 1.0); lier(vol); vol.location = (0, .55, -.25)
ma = bpy.data.materials.new('air'); ma.use_nodes = True; nt = ma.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
pv = nt.nodes.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value = opt('--brume', .35); pv.inputs['Anisotropy'].default_value = .6
nt.links.new(pv.outputs[0], nt.nodes['Material Output'].inputs['Volume']); vol.data.materials.append(ma); vol.visible_shadow = False

# ── objets ──
def importer(chemin, pos, ry=0, echelle=1, nom=None, sol=True):
    avant = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=chemin); nouv = [o for o in bpy.data.objects if o not in avant]
    pivot = vide(nom or os.path.basename(chemin)); conv = vide('conv', rot=(-math.pi / 2, 0, 0), parent=pivot)
    for o in nouv:
        if o.parent is None: o.parent = conv
    bpy.context.view_layer.update()
    zmin = min((conv.matrix_world.inverted() @ o.matrix_world @ Vector(c)).z for o in nouv if o.type == 'MESH' for c in o.bound_box)
    conv.location = (0, -zmin * echelle if sol else 0, 0); conv.scale = (echelle,) * 3
    pivot.location = pos; pivot.rotation_euler = (0, ry, 0); return pivot, nouv
M = lambda n: os.path.join(A, 'modeles', n, f'{n}.gltf')
importer(M('adjustable_wrench'), (-.15, 0, .08), 2.2); importer(M('measuring_tape_01'), (.17, 0, -.13), .6)
importer(M('potted_plant_01'), (.42, 0, -.62), 0, .7); importer(M('binder_notebook'), (-.34, 0, -.36), .35)
tasse, _ = importer(os.path.join(A, 'maison', 'tasse.glb'), (-.03, 0, -.085), .4)
# téléphone : écran muet puis appel entrant (lumineux)
telP, telO = importer(os.path.join(A, 'maison', 'telephone.glb'), (0, 0, 0), sol=False)
telP.rotation_mode = 'XYZ'; TEL0 = Vector((-.025, .1496 / 2 * math.cos(.42) - .002, .035))
for o in telO:
    if o.type == 'MESH' and o.name.startswith('ECRAN'):
        me = bpy.data.materials.new('ecran'); me.use_nodes = True; nt = me.node_tree; nt.nodes.clear(); outm = nt.nodes.new('ShaderNodeOutputMaterial')
        ia, ib = [nt.nodes.new('ShaderNodeTexImage') for _ in range(2)]; ia.image = img(os.path.join(A, 'maison', 'ecran_muet_b.png')); ib.image = img(os.path.join(A, 'maison', 'ecran_appel_b.png'))
        mc = nt.nodes.new('ShaderNodeMix'); mc.data_type = 'RGBA'; nt.links.new(ia.outputs['Color'], mc.inputs[6]); nt.links.new(ib.outputs['Color'], mc.inputs[7])
        em = nt.nodes.new('ShaderNodeEmission'); nt.links.new(mc.outputs[2], em.inputs['Color'])
        gl = nt.nodes.new('ShaderNodeBsdfPrincipled'); gl.inputs['Base Color'].default_value = (0, 0, 0, 1); gl.inputs['Roughness'].default_value = .05; gl.inputs['Coat Weight'].default_value = 1
        ad = nt.nodes.new('ShaderNodeAddShader'); nt.links.new(em.outputs[0], ad.inputs[0]); nt.links.new(gl.outputs[0], ad.inputs[1]); nt.links.new(ad.outputs[0], outm.inputs['Surface'])
        o.data.materials.clear(); o.data.materials.append(me)
        for t, k, e in [(0, 0, .25), (T_APPEL, 0, .25), (T_APPEL + .25, 1, 1.6)]:
            mc.inputs[0].default_value = k; mc.inputs[0].keyframe_insert('default_value', frame=t * FPS + 1); em.inputs['Strength'].default_value = e; em.inputs['Strength'].keyframe_insert('default_value', frame=t * FPS + 1)
for f in range(1, int(DUR * FPS) + 2):
    t = (f - 1) / FPS; vib = 1 if t >= T_APPEL and ((t - T_APPEL) % .9) < .5 else 0
    telP.location = TEL0 + Vector((.0009 * math.sin(t * 190) * vib, 0, .0007 * math.cos(t * 170) * vib)); telP.rotation_euler = (-.42, .18, .012 * math.sin(t * 150) * vib)
    telP.keyframe_insert('location', frame=f); telP.keyframe_insert('rotation_euler', frame=f)
# Gaspard : velours (fourrure courte), yeux vernis ; tristounet puis ravi
def gaspard(nom):
    p, objs = importer(os.path.join(A, 'maison', f'{nom}.glb'), (.078, 0, .04), -1.1)
    for o in objs:
        for s in getattr(o, 'material_slots', []):
            b = s.material.node_tree.nodes.get('Principled BSDF') if s.material and s.material.use_nodes else None
            if not b: continue
            c = b.inputs['Base Color'].default_value; l = .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
            if l < .02 or l > .8: b.inputs['Roughness'].default_value = .15; b.inputs['Coat Weight'].default_value = 1
            else: b.inputs['Roughness'].default_value = .75; b.inputs['Sheen Weight'].default_value = 1; b.inputs['Sheen Roughness'].default_value = .5; b.inputs['Subsurface Weight'].default_value = .08
    return p, objs
g1, o1 = gaspard('gaspard_epuise'); g2, o2 = gaspard('gaspard_joie')
for objs, vis in [(o1, lambda t: t < T_APPEL), (o2, lambda t: t >= T_APPEL)]:
    for f in [1, int(T_APPEL * FPS), int(T_APPEL * FPS) + 1]:
        for o in objs: o.hide_render = not vis((f - 1) / FPS); o.keyframe_insert('hide_render', frame=f)
for f in range(1, int(DUR * FPS) + 2, 2):
    t = (f - 1) / FPS; g2.rotation_euler = (0, -1.1 + .75 * ss(seg(t, T_REGARD, T_REGARD + .5)), 0); g2.keyframe_insert('rotation_euler', frame=f)

# ── caméra : même trajectoire que la piste A, mise au point qui glisse du téléphone à Gaspard ──
cd = bpy.data.cameras.new('cam'); cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24; cd.lens = 24 / (2 * math.tan(math.radians(38) / 2))
cd.dof.use_dof = True; cd.dof.aperture_fstop = opt('--fstop', 2.0); cd.clip_start = .01
cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); lier(cam); sc.camera = cam; cam.rotation_mode = 'QUATERNION'
for f in range(1, int(DUR * FPS) + 2):
    t = (f - 1) / FPS; k = eio(seg(t, 0, DUR))
    pos = Vector((.05 - .02 * k, .125 - .01 * k, .56 - .06 * k)); cible = Vector((.012 + .018 * ss(seg(t, T_REGARD - .4, T_REGARD + .5)), .072, -.02))
    fw = (cible - pos).normalized(); rt = fw.cross(Vector((0, 1, 0))).normalized(); up = rt.cross(fw)
    cam.location = pos; cam.rotation_quaternion = Matrix((rt, up, -fw)).transposed().to_quaternion(); cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_quaternion', frame=f)
    foc = Vector((.078, .1, .04)).lerp(Vector((-.025, .07, .03)), 1 - ss(seg(t, T_REGARD - .3, T_REGARD + .3)))
    cd.dof.focus_distance = (foc - pos).dot((cible - pos).normalized()); cd.dof.keyframe_insert('focus_distance', frame=f)

# ── rendu ──
sortie = opt('--out', os.path.join(ICI, 'rendu')); os.makedirs(sortie, exist_ok=True)
if '--image' in ARGS:
    f = opt('--image', 1); sc.frame_set(f); sc.render.filepath = os.path.join(sortie, f'image_{f:04d}.jpg'); bpy.ops.render.render(write_still=True)
else:
    a, b = (opt('--frames', '1-180')).split('-'); sc.frame_start, sc.frame_end = int(a), int(b); sc.render.filepath = os.path.join(sortie, 'f_'); bpy.ops.render.render(animation=True)
