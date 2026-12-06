# Marc V3, sculpté de zéro dans Blender (décembre 2026). Personnage fictif de la série Aurea Media.
# Lancer : blender -b -P sculpter.py  →  marc-v3.glb (objets : corps, brasG/D, jambeG/D, barbe, bonnet, botte, semelle)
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

# ===================== CORPS =====================
tronc = pate('tronc', [
    ((0, 4.02, -.02), (1.08, .72, .7)),      # poitrine large
    ((0, 3.28, .1), (1.02, .78, .8)),        # ventre en tonneau
    ((0, 2.58, 0), (.9, .5, .64)),           # bassin
    ((-.72, 4.46, -.06), (.56, .3, .42)), ((.72, 4.46, -.06), (.56, .3, .42)),   # trapèzes
    ((0, 4.9, -.06), (.62, .5, .56)),        # cou épais
    ((0, 5.1, -.42), (.6, .5, .42)),         # nuque
    # tête
    (CRANE, (1.0, 1.0, .95)),                # crâne
    ((0, 5.45, .1), (.92, .62, .86)),        # mâchoire large
    ((0, 5.22, .34), (.52, .34, .5)),        # menton
    ((0, 6.12, .55), (.78, .2, .35)),        # arcade
    ((-.44, 5.6, .58), (.28, .24, .28)), ((.44, 5.6, .58), (.28, .24, .28)),       # joues
    ((0, 5.74, 1.0), (.27, .24, .26)),       # gros nez rond
    ((-.98, 5.86, -.05), (.13, .27, .2)), ((.98, 5.86, -.05), (.13, .27, .2)),   # oreilles
])
# les épaules rondes font partie du tronc : elles cachent l'attache des bras
epaules = pate('epaules', [((-1.22, 4.45, -.04), (.42, .38, .4)), ((1.22, 4.45, -.04), (.42, .38, .4))])
corps = fusion('corps', [tronc, epaules], voxel=.02, lissage=(.5, 8), decimer=.25)
# Bras et jambes : volumes séparés (articulés par le squelette), dont la racine plonge dans l'épaule ou le bassin.
# Pose de liaison : axes verticaux, épaule en (±1.38, 4.45), coude 3.45, poignet 2.55 ; hanche (±.47, 2.45), genou 1.4, cheville .5.
for nom, s_ in (('G', -1), ('D', 1)):
    b_ = membre('bras', [(s_ * 1.38, 4.5, -.02, .31), (s_ * 1.38, 3.95, -.02, .3), (s_ * 1.38, 3.45, 0, .26),
                         (s_ * 1.38, 3.02, .02, .32), (s_ * 1.38, 2.55, .02, .21), (s_ * 1.38, 2.36, .02, .19)])
    fusion('bras' + nom, [b_], voxel=.018, lissage=(.5, 6), decimer=.3)
    j_ = membre('jambe', [(s_ * .47, 2.75, 0, .44), (s_ * .47, 2.1, 0, .43), (s_ * .47, 1.4, .02, .37),
                          (s_ * .47, .64, 0, .36), (s_ * .47, .46, 0, .39)])
    fusion('jambe' + nom, [j_], voxel=.02, lissage=(.5, 6), decimer=.3)

# ===================== BARBE courte : suit la mâchoire, dégage la bouche =====================
barbe = pate('barbe', [((0, 5.45, .1), (.98, .68, .93)), ((0, 5.2, .36), (.6, .42, .58)),
                       ((-.84, 5.78, .1), (.22, .46, .42)), ((.84, 5.78, .1), (.22, .46, .42))], res=.025)
barbe = fusion('barbe', [barbe], voxel=.015, lissage=(.5, 3))   # volume fermé propre avant les découpes
couper(barbe, (0, 6.15, 0), (0, 1, 0))           # les favoris montent sous le bonnet
couper(barbe, (0, 0, -.34), (0, 0, -1))          # rien derrière la mâchoire
soustraire(barbe, sphere('haut_visage', (0, 6.04, .9), (.6, .4, .6), seg=48))   # dégage le haut des joues et le nez
soustraire(barbe, sphere('bouche', (0, 5.36, 1.0), (.3, .12, .42), seg=48))          # dégage la bouche
actif(barbe); d = barbe.modifiers.new('dec', 'DECIMATE'); d.ratio = .18; appliquer(barbe)
actif(barbe); s = barbe.modifiers.new('ep', 'SOLIDIFY'); s.thickness = .03; s.offset = 1; appliquer(barbe)
# moustache épaisse en deux mèches sous le nez
mou = pate('moustache', [((-.18, 5.47, 1.0), (.28, .12, .17)), ((.18, 5.47, 1.0), (.28, .12, .17))], res=.02)
mou = fusion('moustache', [mou], voxel=.012, lissage=(.5, 3), decimer=.4)
actif(barbe); mou.select_set(True); bpy.ops.object.join(); barbe = bpy.context.object; barbe.name = 'barbe'

# ===================== BONNET de docker : calotte côtelée + revers qui épouse le crâne =====================
INCL = (0, 1, -.3)                                 # bord incliné : plus bas derrière
def plan_haut(y): return (0, y, 0)
dome = sphere('dome', CRANE, (1.06, 1.08, 1.03))
couper(dome, plan_haut(6.3), tuple(-v for v in INCL))   # garde le dessus
for v in dome.data.vertices:                       # côtes verticales
    p = v.co; ang = math.atan2(p.x, -p.y); k = 1 + .016 * math.cos(ang * 32)
    c = V(*CRANE); d = p - c; v.co = c + Vector((d.x * k, d.y * k, d.z))
actif(dome); s = dome.modifiers.new('ep', 'SOLIDIFY'); s.thickness = .05; s.offset = -1; appliquer(dome)
rev = sphere('revers', CRANE, (1.12, 1.12, 1.09))
couper(rev, plan_haut(6.6), INCL)                 # bande entre deux plans inclinés
couper(rev, plan_haut(6.14), tuple(-v for v in INCL))
actif(rev); s = rev.modifiers.new('ep', 'SOLIDIFY'); s.thickness = .12; s.offset = -1; appliquer(rev)
bonnet = fusion('bonnet', [dome, rev], voxel=.014, lissage=(.4, 3), decimer=.15)

# ===================== CHAUSSURE de chantier (repère de la cheville : cheville en 0,0,0) =====================
botte = pate('botte', [((0, -.1, -.02), (.42, .4, .44)), ((0, -.18, .32), (.42, .3, .42)),
                       ((0, -.24, .66), (.46, .28, .4)), ((0, -.28, -.2), (.38, .24, .34))], res=.02)
botte = fusion('botte', [botte], voxel=.018, lissage=(.5, 6), decimer=.4)
couper(botte, (0, -.44, 0), (0, -1, 0))
bpy.ops.mesh.primitive_cube_add(size=1, location=V(0, -.5, .22)); sem = bpy.context.object; sem.name = 'semelle'
sem.scale = (.98, 1.36, .16)
bv = sem.modifiers.new('arrondi', 'BEVEL'); bv.width = .07; bv.segments = 5; appliquer(sem)
actif(sem); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.shade_smooth()

# ===================== export =====================
GARDE = ('corps', 'brasG', 'brasD', 'jambeG', 'jambeD', 'barbe', 'bonnet', 'botte', 'semelle')
for o in bpy.data.objects: o.select_set(o.name in GARDE)
bpy.ops.export_scene.gltf(filepath=os.path.join(ICI, 'marc-v3.glb'), use_selection=True, export_apply=True, export_yup=True,
                          export_normals=True, export_materials='NONE', export_draco_mesh_compression_enable=False)
for o in bpy.data.objects:
    if o.name in GARDE: print('OBJET', o.name, len(o.data.polygons))
