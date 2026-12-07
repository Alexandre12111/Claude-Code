# Sophie V1, sculptée dans Blender (décembre 2026), cliente fictive de la série Aurea Media. Même méthode et même famille que Marc V3.
# Lancer : blender -b -P sculpter.py  →  sophie-v1.glb (objets : corps, brasG/D, jambeG/D, cheveux, chignon, botte, semelle)
# Méthode : le tronc et la tête sont des métaballes (les volumes se fondent comme de la pâte à modeler),
# les membres des tubes organiques ; tout est fusionné en un seul volume par remaillage, puis lissé.
# Proportions cartoon proches de Gaspard : grosse tête, tronc en tonneau, jambes courtes, avant-bras épais.
# Bras et jambes droits vers le bas : c'est la pose de liaison attendue par le squelette three.js (marc3d-v3.js).
# Repère d'écriture : celui de three.js (x à droite, y en haut, z vers la caméra), 1 unité = 100 px. Converti par V().
import bpy, bmesh, math, os
from mathutils import Vector

ICI = os.path.dirname(os.path.abspath(__file__))
V = lambda x, y, z: Vector((x, -z, y))
K = 1 / .575   # rayon d'influence d'une métaballe (raideur 2) pour un rayon de surface donné

bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene

def actif(o):
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = o; o.select_set(True)

def appliquer(o):
    actif(o)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)

def pate(nom, boules, res=.03):
    """Métaballes → maillage. boules : (centre, rayons de surface (rx, ry, rz)) ; les volumes proches se fondent."""
    mb = bpy.data.metaballs.new(nom); o = bpy.data.objects.new(nom, mb); scn.collection.objects.link(o)
    mb.resolution = res; mb.threshold = .6
    for c, r in boules:
        e = mb.elements.new(); e.type = 'ELLIPSOID'; e.co = V(*c); e.stiffness = 2
        m = max(r); e.radius = m * K; e.size_x, e.size_y, e.size_z = r[0] / m, r[2] / m, r[1] / m
    actif(o); bpy.ops.object.convert(target='MESH'); o = bpy.context.object; o.name = nom
    return o

def membre(nom, pts):
    """Chaîne (x, y, z, rayon) → tube organique (modificateur Peau + subdivision)."""
    me = bpy.data.meshes.new(nom); o = bpy.data.objects.new(nom, me); scn.collection.objects.link(o)
    bm = bmesh.new(); vs = [bm.verts.new(V(*p[:3])) for p in pts]
    for a, b in zip(vs, vs[1:]): bm.edges.new((a, b))
    bm.to_mesh(me); bm.free()
    sk = o.modifiers.new('peau', 'SKIN'); sk.use_smooth_shade = True
    for i, p in enumerate(pts): me.skin_vertices[0].data[i].radius = (p[3], p[3])
    me.skin_vertices[0].data[0].use_root = True
    o.modifiers.new('sub', 'SUBSURF').levels = 2
    appliquer(o)
    return o

def fusion(nom, objets, voxel=.022, lissage=(.5, 10), decimer=None):
    for o in objets: appliquer(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objets: o.select_set(True)
    bpy.context.view_layer.objects.active = objets[0]
    if len(objets) > 1: bpy.ops.object.join()
    o = bpy.context.object; o.name = nom
    r = o.modifiers.new('remaillage', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; appliquer(o)
    if lissage:
        s = o.modifiers.new('lissage', 'SMOOTH'); s.factor, s.iterations = lissage; appliquer(o)
    if decimer:
        d = o.modifiers.new('decimer', 'DECIMATE'); d.ratio = decimer; appliquer(o)
    bpy.ops.object.shade_smooth()
    return o

def couper(o, origine, normale):
    """Supprime la partie située du côté de la normale (repère three.js)."""
    actif(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.bisect(plane_co=V(*origine), plane_no=V(*normale), clear_outer=True, use_fill=False)
    bpy.ops.object.mode_set(mode='OBJECT')

def soustraire(o, outil):
    b = o.modifiers.new('creux', 'BOOLEAN'); b.operation = 'DIFFERENCE'; b.object = outil; b.solver = 'EXACT'
    appliquer(o); bpy.data.objects.remove(outil)

def sphere(nom, c, r, seg=96):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1, location=V(*c))
    o = bpy.context.object; o.name = nom; o.scale = (r[0], r[2], r[1])
    actif(o); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o

CRANE = (0, 5.95, -.05)

# ===================== CORPS : plus fin que Marc, taille marquée, même grosse tête de dessin animé =====================
tronc = pate('tronc', [
    ((0, 3.98, -.02), (.86, .62, .6)),       # poitrine
    ((0, 3.3, .04), (.7, .6, .56)),          # taille
    ((0, 2.66, 0), (.84, .52, .6)),          # bassin
    ((-.58, 4.34, -.06), (.42, .24, .34)), ((.58, 4.34, -.06), (.42, .24, .34)),   # épaules douces
    ((0, 4.78, -.04), (.36, .42, .36)),      # cou fin
    ((0, 5.08, -.32), (.44, .4, .34)),       # nuque
    # tête
    (CRANE, (.96, .98, .92)),                # crâne
    ((0, 5.5, .12), (.8, .56, .76)),         # mâchoire arrondie
    ((0, 5.24, .32), (.4, .3, .42)),         # menton fin
    ((0, 6.12, .52), (.7, .16, .3)),         # arcade douce
    ((-.42, 5.62, .56), (.28, .24, .28)), ((.42, 5.62, .56), (.28, .24, .28)),       # joues rondes
    ((0, 5.74, .94), (.15, .14, .16)),       # petit nez
    ((-.92, 5.84, -.05), (.1, .22, .16)), ((.92, 5.84, -.05), (.1, .22, .16)),   # oreilles
])
epaules = pate('epaules', [((-1.04, 4.26, -.04), (.32, .27, .32)), ((1.04, 4.26, -.04), (.32, .27, .32))])
corps = fusion('corps', [tronc, epaules], voxel=.02, lissage=(.5, 8), decimer=.25)
# Pose de liaison : épaule en (±1.18, 4.35), coude 3.4, poignet 2.55 ; hanche (±.4, 2.45), genou 1.4, cheville .5.
for nom, s_ in (('G', -1), ('D', 1)):
    b_ = membre('bras', [(s_ * 1.16, 4.12, -.03, .21), (s_ * 1.18, 3.9, -.02, .23), (s_ * 1.18, 3.4, 0, .2),
                         (s_ * 1.18, 2.98, .02, .22), (s_ * 1.18, 2.55, .02, .16), (s_ * 1.18, 2.38, .02, .15)])
    fusion('bras' + nom, [b_], voxel=.016, lissage=(.5, 6), decimer=.3)
    j_ = membre('jambe', [(s_ * .4, 2.75, 0, .38), (s_ * .4, 2.1, 0, .35), (s_ * .4, 1.4, .02, .29),
                          (s_ * .4, .64, 0, .26), (s_ * .4, .46, 0, .27)])
    fusion('jambe' + nom, [j_], voxel=.018, lissage=(.5, 6), decimer=.3)

# ===================== CHEVEUX : calotte qui dégage le front, mèche sur le côté, chignon =====================
cal = sphere('calotte', (0, 5.98, -.1), (1.04, 1.06, 1.02))
couper(cal, (0, 5.95, 0), (0, -1, .62))            # garde le dessus : bas derrière, haut devant (front dégagé)
actif(cal); s = cal.modifiers.new('ep', 'SOLIDIFY'); s.thickness = .08; s.offset = -1; appliquer(cal)
meche = pate('meche', [((-.34, 6.6, .66), (.42, .16, .2)), ((.16, 6.66, .62), (.36, .14, .2)), ((-.78, 6.25, .5), (.2, .34, .22)),
                       ((.82, 6.2, .36), (.18, .4, .26)), ((-.9, 5.85, .2), (.14, .4, .28)), ((.92, 5.8, .1), (.13, .42, .3)),
                       ((0, 5.55, -.62), (.86, .62, .46)), ((-.62, 5.4, -.42), (.36, .5, .4)), ((.62, 5.4, -.42), (.36, .5, .4)), ((0, 5.2, -.5), (.5, .3, .3))], res=.02)   # arrière de la tête jusqu'à la nuque
cheveux = fusion('cheveux', [cal, meche], voxel=.014, lissage=(.4, 4), decimer=.1)
for v in cheveux.data.vertices:                    # stries de mèches (ondulation douce autour de l'axe vertical)
    p = v.co; ang = math.atan2(p.x, -p.y); c = V(*CRANE); d = p - c; k = 1 + .012 * math.cos(ang * 22)
    v.co = c + Vector((d.x * k, d.y * k, d.z))
chignon = pate('chignon', [((0, 6.98, -.42), (.44, .4, .42)), ((0, 6.76, -.3), (.3, .2, .3))], res=.02)
chignon = fusion('chignon', [chignon], voxel=.014, lissage=(.4, 4), decimer=.3)
for v in chignon.data.vertices:                    # torsade : sillons en spirale
    p = v.co; c = V(0, 6.98, -.42); d = p - c; ang = math.atan2(d.x, -d.y) + d.z * 5; k = 1 + .045 * math.cos(ang * 3)
    v.co = c + d * k

# ===================== BASKETS =====================
botte = pate('botte', [((0, -.12, -.02), (.34, .3, .36)), ((0, -.2, .3), (.34, .24, .36)), ((0, -.26, .58), (.36, .2, .3)), ((0, -.28, -.18), (.3, .2, .28))], res=.02)
botte = fusion('botte', [botte], voxel=.016, lissage=(.5, 6), decimer=.4)
couper(botte, (0, -.42, 0), (0, -1, 0))
bpy.ops.mesh.primitive_cube_add(size=1, location=V(0, -.47, .2)); sem = bpy.context.object; sem.name = 'semelle'
sem.scale = (.78, 1.12, .12)
bv = sem.modifiers.new('arrondi', 'BEVEL'); bv.width = .05; bv.segments = 5; appliquer(sem)
actif(sem); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.shade_smooth()

# ===================== export =====================
GARDE = ('corps', 'brasG', 'brasD', 'jambeG', 'jambeD', 'cheveux', 'chignon', 'botte', 'semelle')
for o in bpy.data.objects: o.select_set(o.name in GARDE)
bpy.ops.export_scene.gltf(filepath=os.path.join(ICI, 'sophie-v1.glb'), use_selection=True, export_apply=True, export_yup=True,
                          export_normals=True, export_materials='NONE', export_draco_mesh_compression_enable=False)
for o in bpy.data.objects:
    if o.name in GARDE: print('OBJET', o.name, len(o.data.polygons))
