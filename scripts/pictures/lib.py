"""Shared library for the TableSizer scale-model cutouts. Units: inches. x runs along the table, y goes away from the
viewer, z is up. One scene per python process:

    import sys; sys.path.insert(0, '/tmp/pics')
    from lib import *
    begin()
    top(0, 0, 72, 38, 30, 'oak')            # slab top, upper face at z=30
    for sx, sy in corners(72, 38, 4): leg(sx, sy, 28.4, 'oak')
    chair(0, 30, 180, 'olive', 'oak')       # rot = the way it faces: 0 faces +y (away), 180 faces the viewer
    render('dining2')                       # writes img/family/dining2.webp + /tmp/pics/dining2.json + preview in /tmp/pics/work

Every maker returns the object (or a Group), and Group.move(x, y, rot, z) places it. PX=6.02 px per inch, always.
"""
import bpy, bmesh, math, os, json, random, time
from math import sin, cos, pi, radians, hypot
from mathutils import Vector, Matrix
from PIL import Image
import numpy as np

SITE = '/home/user/tablesizer'; OUT = '/tmp/pics'; WORK = '/tmp/pics/work'; PX = 6.02
YAW, PITCH = radians(-32), radians(33.5)
SUN = Vector((-.42, .66, .86)).normalized()
_m = {}; _rnd = random.Random(5)


def begin(sun=3.0, sky=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear(); _rnd.seed(5)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.diffuse_bounces = 3; c.glossy_bounces = 2
    c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.caustics_reflective = c.caustics_refractive = False
    s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.exposure = 0
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    bg.inputs[0].default_value = (1, .985, .955, 1); bg.inputs[1].default_value = sky
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = sun; l.angle = radians(9); l.color = (1, .97, .92)
    o = bpy.data.objects.new('sun', l); s.collection.objects.link(o); o.rotation_euler = SUN.to_track_quat('Z', 'Y').to_euler()
    me = bpy.data.meshes.new('catch'); R = 1500; me.from_pydata([(-R, -R, 0), (R, -R, 0), (R, R, 0), (-R, R, 0)], [], [(0, 1, 2, 3)])
    g = bpy.data.objects.new('catch', me); s.collection.objects.link(g); g.is_shadow_catcher = True


# ---------- materials ----------
def _lin(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(a / 12.92 if a <= .04045 else ((a + .055) / 1.055) ** 2.4 for a in v) + (1,)

FLAT = {  # color, roughness, bump strength, bump scale (per inch)
    'cream': ('#e9e0cf', .95, .55, 3.2), 'olive': ('#646851', .95, .25, 5), 'saddle': ('#84604a', .55, .06, 6), 'charcoal': ('#45433f', .95, .25, 5),
    'white': ('#fbf6ec', .5, 0, 1), 'offwhite': ('#ece4d5', .7, 0, 1), 'paper': ('#f7f1e4', .8, 0, 1), 'black': ('#2b2a28', .42, 0, 1), 'steel': ('#83807a', .35, 0, 1),
    'screen': ('#33312f', .28, 0, 1), 'rug': ('#e0d8ca', 1, .8, 1.6), 'rugedge': ('#cfc2a9', 1, .5, 2), 'floor': ('#e9e2d5', .9, 0, 1), 'wall': ('#f1ebdf', .95, 0, 1),
    'clay': ('#86685a', .85, .1, 3), 'leaf': ('#74805a', .8, 0, 1), 'brass': ('#b08d57', .35, 0, 1), 'shade': ('#f6ecd8', .9, .15, 5), 'linen': ('#efe7d8', .95, .25, 4),
    'stone': ('#d9d1c3', .6, 0, 1), 'greendeep': ('#55603f', .9, .1, 4), 'felt': ('#6d7a55', 1, .1, 5)}

def mat(n):
    """Name from FLAT, 'oak' / 'walnut' / 'smoked' / 'flooroak' (textured), or a '#hex'."""
    if n in _m: return _m[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; _m[n] = m
    if n in ('oak', 'walnut', 'smoked', 'flooroak'):
        im = t.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(f"{SITE}/img/tex/{'floor-oak' if n == 'flooroak' else n}.webp"); im.interpolation = 'Cubic'; im.extension = 'MIRROR'
        hs = t.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value = {'oak': .87, 'walnut': 1.05}.get(n, 1); hs.inputs['Saturation'].default_value = {'oak': 1.15}.get(n, 1); hs.inputs['Hue'].default_value = .488 if n == 'oak' else .5
        t.links.new(im.outputs[0], hs.inputs['Color']); t.links.new(hs.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .58; b.inputs['Specular IOR Level'].default_value = .3; return m
    col, ro, bs, sc = FLAT.get(n, (n, .7, 0, 1))
    b.inputs['Base Color'].default_value = _lin(col); b.inputs['Roughness'].default_value = ro; b.inputs['Specular IOR Level'].default_value = .5 if ro < .6 else .15
    if n in ('steel', 'brass'): b.inputs['Metallic'].default_value = .6
    if n in ('cream', 'olive', 'charcoal', 'linen', 'rug'): b.inputs['Sheen Weight'].default_value = .15
    if bs:
        co = t.nodes.new('ShaderNodeTexCoord'); no = t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = sc; no.inputs['Detail'].default_value = 3
        bu = t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bs; bu.inputs['Distance'].default_value = .25
        t.links.new(co.outputs['Object'], no.inputs['Vector']); t.links.new(no.outputs[0], bu.inputs['Height']); t.links.new(bu.outputs[0], b.inputs['Normal'])
    return m


# ---------- plumbing ----------
class Group:
    def __init__(self, *o): self.o = []; self.add(*o)
    def add(self, *o):
        for i in o: self.o += i.o if isinstance(i, Group) else [i]
        return self
    def move(self, x=0, y=0, rot=0, z=0):
        M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(radians(rot), 4, 'Z')
        for i in self.o: i.matrix_world = M @ i.matrix_world
        bpy.context.view_layer.update(); return self

def _obj(me, m, bevel=0, seg=3, sub=0, smooth=True, grain='x'):
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(me.name, me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat(m))
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = radians(35); b.harden_normals = True
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    if m in ('oak', 'walnut', 'smoked', 'flooroak'): _uv(me, grain)
    return o

def _uv(me, grain, scale=76):
    """Box-map the wood so the grain runs along `grain`. The picture covers 76 x 38 inches."""
    uv = me.uv_layers.new(name='uv'); ox, oy = _rnd.random(), _rnd.random(); g = 'xyz'.index(grain)
    for p in me.polygons:
        n = p.normal; k = max(range(3), key=lambda i: abs(n[i])); ax = [i for i in range(3) if i != k]
        a = g if g in ax else ax[0]; b = [i for i in ax if i != a][0]
        for li in p.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co; uv.data[li].uv = (v[a] / scale + ox, v[b] / (scale / 2) + oy + (.13 * k))

def _mesh(vs, fs):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in vs], [], fs); me.validate()
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free(); me.update(); return me


# ---------- primitives (all z0 = underside) ----------
def box(x, y, z0, lx, ly, lz, m, bevel=.35, grain=None, rot=0):
    """Bevelled box. x, y = middle; z0 = underside."""
    a, b = lx / 2, ly / 2; vs = [(i, j, k) for k in (0, lz) for (i, j) in ((-a, -b), (a, -b), (a, b), (-a, b))]
    fs = [(3, 2, 1, 0), (4, 5, 6, 7)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)]
    g = grain or 'xyz'[max(range(3), key=lambda i: (lx, ly, lz)[i])]
    o = _obj(_mesh(vs, fs), m, min(bevel, min(lx, ly, lz) * .45), grain=g); o.matrix_world = Matrix.Translation((x, y, z0)) @ Matrix.Rotation(radians(rot), 4, 'Z'); return o

def prism(pts, z0, h, m, bevel=.35, grain='x', x=0, y=0):
    """Any flat outline [(x, y)...] pulled up by h: oval, boat, round, racetrack tops, rugs."""
    n = len(pts); vs = [(a, b, 0) for a, b in pts] + [(a, b, h) for a, b in pts]
    fs = [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    o = _obj(_mesh(vs, fs), m, bevel, grain=grain); o.matrix_world = Matrix.Translation((x, y, z0)); return o

def rounded(l, w, r, n=10):
    """Outline: rectangle with rounded corners. r = w/2 gives a racetrack."""
    r = min(r, l / 2 - .001, w / 2 - .001); P = []
    for cx, cy, a0 in ((l / 2 - r, w / 2 - r, 0), (-l / 2 + r, w / 2 - r, 90), (-l / 2 + r, -w / 2 + r, 180), (l / 2 - r, -w / 2 + r, 270)):
        for i in range(n + 1): a = radians(a0 + 90 * i / n); P.append((cx + r * cos(a), cy + r * sin(a)))
    return P

def ellipse(l, w, n=96, p=2.0):
    """Outline: oval. p > 2 makes a fuller super-ellipse."""
    f = lambda t: math.copysign(abs(t) ** (2 / p), t)
    return [(l / 2 * f(cos(2 * pi * i / n)), w / 2 * f(sin(2 * pi * i / n))) for i in range(n)]

def lathe(prof, m, x=0, y=0, z=0, n=48, smooth_angle=True):
    """Turned shape from a profile [(radius, z)...]. Closed at both ends when the radius there is 0."""
    vs = [(r * cos(2 * pi * i / n), r * sin(2 * pi * i / n), h) for r, h in prof for i in range(n)]
    fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]
    me = _mesh(vs, fs); b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=.0005); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
    o = _obj(me, m, grain='z'); o.matrix_world = Matrix.Translation((x, y, z)); me.set_sharp_from_angle(angle=radians(50)); return o

def cyl(x, y, z0, r, h, m, r2=None, bevel=.2, n=40):
    """Upright cylinder or cone (r at the bottom, r2 at the top) with softened rims."""
    r2 = r if r2 is None else r2; b = min(bevel, h * .4, max(r, r2) * .4)
    return lathe([(0, 0), (r - b, 0), (r - b * .3, b * .3), (r, b), (r2, h - b), (r2 - b * .3, h - b * .3), (r2 - b, h), (0, h)], m, x, y, z0, n)

def rod(p, q, r, m, r2=None, bevel=.15, n=20):
    """Round bar from point p (radius r) to point q (radius r2)."""
    p, q = Vector(p), Vector(q); o = cyl(0, 0, 0, r, (q - p).length, m, r2, bevel, n)
    o.matrix_world = Matrix.Translation(p) @ (q - p).to_track_quat('Z', 'Y').to_matrix().to_4x4(); return o

def tube(pts, r, m, closed=False, res=6):
    """Smooth bent tube through points."""
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True; s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
    for a, b in zip(s.points, pts): a.co = (*b, 1)
    s.use_cyclic_u = closed; s.use_smooth = True; o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); c.materials.append(mat(m)); return o

def cushion(x, y, z0, lx, ly, lz, m, r=1.6, puff=.8, n=14, rot=0, tilt=0):
    """Soft upholstered block: fully rounded edges and a gentle crown. tilt leans it back (degrees about its own x)."""
    r = min(r, lx / 2.01, ly / 2.01, lz / 2.01); h = Vector((lx / 2, ly / 2, lz / 2)); b = bmesh.new(); bmesh.ops.create_cube(b, size=2)
    bmesh.ops.subdivide_edges(b, edges=b.edges[:], cuts=n, use_grid_fill=True)
    for v in b.verts:
        # more points near the edges, so corners stay round
        q = Vector([math.copysign(1 - (1 - abs(c)) ** 1.9, c) for c in v.co]); p = Vector([q[i] * h[i] for i in range(3)])
        i = Vector([max(-h[k] + r, min(h[k] - r, p[k])) for k in range(3)]); d = p - i; p = i + d.normalized() * r if d.length > 1e-6 else p
        u = [max(0, 1 - (p[k] / h[k]) ** 2) for k in range(3)]; big = min(range(3), key=lambda k: h[k])
        p[big] += math.copysign(1, p[big]) * puff * math.prod(u[k] ** .6 for k in range(3) if k != big) * min(1, abs(p[big]) / (h[big] * .5))
        v.co = p
    me = bpy.data.meshes.new('c'); b.to_mesh(me); b.free(); o = _obj(me, m)
    o.matrix_world = Matrix.Translation((x, y, z0 + lz / 2)) @ Matrix.Rotation(radians(rot), 4, 'Z') @ Matrix.Rotation(radians(tilt), 4, 'X'); return o


# ---------- table parts ----------
def corners(l, w, inset=3): a, b = l / 2 - inset, w / 2 - inset; return [(-a, -b), (a, -b), (a, b), (-a, b)]

def top(x, y, l, w, h, m='oak', t=1.5, r=.8, outline=None, bevel=.3):
    """Table top with its upper face at height h. outline = rounded(...) / ellipse(...) for other shapes."""
    return prism(outline or rounded(l, w, r, 5), h - t, t, m, bevel, x=x, y=y)

def leg(x, y, h, m='oak', splay=(0, 0), r=1.35, r2=1.0):
    """Turned leg, thick at the top, tapering to the floor. splay = (dx, dy) the foot moves outward."""
    o = lathe([(0, 0), (r2 * .8, 0), (r2, .3), (r2 * 1.04, h * .2), (r * .97, h * .75), (r, h - .4), (r, h), (0, h)], m, n=28)
    f, t = Vector((x + splay[0], y + splay[1], 0)), Vector((x, y, h)); d = t - f
    o.matrix_world = Matrix.Translation(f) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Scale(d.length / h, 4, (0, 0, 1)); return o

def sledge(x, y, w, h, m='black', s=1.5):
    """Flat steel loop leg across the table (runs along y)."""
    return Group(box(x, y, 0, s, w, s, m, .2), box(x, y, h - s, s, w, s, m, .2), box(x, y - w / 2 + s / 2 + .02, s * .5, s - .04, s, h - s, m, .15), box(x, y + w / 2 - s / 2 - .02, s * .5, s - .04, s, h - s, m, .15))


# ---------- seating (built facing +y, rot turns it counterclockwise) ----------
def _shell(w, front, back, h, zb, m, th=1.6, drop=.5, lean=2.1, e=.66, nu=72):
    """Wrapped back and arms. w = half width, front/back = how far it reaches, h = height at the back, drop = share lost at the arms."""
    c = []  # center line, from the left arm tip round the back to the right one
    a = w - th / 2; k = 40
    for i in range(k + 1):
        q = pi * i / k; c.append(Vector((-a * math.copysign(abs(cos(q)) ** e, cos(q)), -(back - th / 2) * sin(q) ** e)))
    c = [Vector((-a, front * j / 5)) for j in range(5, 0, -1)] + c + [Vector((a, front * j / 5)) for j in range(1, 6)]
    L = [0]
    for p, q in zip(c, c[1:]): L.append(L[-1] + (q - p).length)
    def at(s):
        for i in range(len(L) - 1):
            if s <= L[i + 1]: return c[i].lerp(c[i + 1], (s - L[i]) / max(1e-9, L[i + 1] - L[i]))
        return c[-1]
    S = []; T = L[-1]; cap = th * .5
    for i in range(6): S.append((cap * (1 - cos(pi / 2 * i / 6)), sin(pi / 2 * (i + .35) / 6.35)))
    S += [(cap + (T - 2 * cap) * i / nu, 1) for i in range(nu + 1)]
    S += [(T - s, f) for s, f in reversed(S[:6])]
    prof = []  # (offset across, share of height)
    nr = 6
    vs = []; nprof = 0
    for s, f in S:
        p = at(s); d = (at(min(T, s + .4)) - at(max(0, s - .4))).normalized(); n = Vector((d.y, -d.x)); hh = p.y
        t = max(0, min(1, (hh + back - 2) / (back + front * .35 - 2))); t = t * t * (3 - 2 * t); H = h * (1 - drop * t); hw = th / 2 * f
        ring = [(hw, .0 + th * .5 * (1 - f)), (hw, .35), (hw, .7)]
        ring += [(hw * cos(pi * j / nr), H - hw + hw * sin(pi * j / nr)) for j in range(nr + 1)] + [(-hw, .7), (-hw, .35), (-hw, .0)]
        ring = [(o, z if z > 1 else z) for o, z in ring]; nprof = len(ring)
        for o, z in ring:
            g = z / h; q = p + n * o; x = q.x * (1 + .035 * g); y = q.y - g * lean * (1 - t); vs.append((x, y, zb + z))
    fs = []
    for i in range(len(S) - 1):
        for j in range(nprof): fs.append((i * nprof + j, i * nprof + (j + 1) % nprof, (i + 1) * nprof + (j + 1) % nprof, (i + 1) * nprof + j))
    fs += [tuple(range(nprof)), tuple(range((len(S) - 1) * nprof, len(S) * nprof))]
    return _obj(_mesh(vs, fs), m)

def _tub(cloth):
    """Seat of the family chair: wrapped back like the existing pictures, tucked underside, loose cushion."""
    s = _shell(11.8, 4.8, 12.4, 16.8, 14.4, cloth)
    pan = prism([(x, y - 1.6) for x, y in rounded(20.6, 20.4, 7)], 13.6, 2.2, cloth, .9)
    return Group(s, pan, cushion(0, .2, 15.0, 20.2, 20.6, 4.0, cloth, 1.7, .5))

def chair(x=0, y=0, rot=0, cloth='olive', legs='oak'):
    """Dining chair with the wrapped curved back and four splayed turned legs. Its middle sits at x, y."""
    g = _tub(cloth)
    for sx in (-1, 1):
        for sy in (-1, 1): g.add(leg(sx * 7.4, sy * 7.2 - 1, 14.2, legs, (sx * 2.3, sy * 2.3), .95, .62))
    return g.move(x, y, rot)

def _starbase(g, m='black', seat=13.6, turn=18):
    g.add(cyl(0, -1, 3.4, 1.05, 6, m), cyl(0, -1, 9, .7, seat - 9, m), cyl(0, -1, 2.3, 1.7, 1.7, m), cyl(0, -1, seat - 1, 4.2, 1.1, m))
    for i in range(5):
        a = radians(turn + 72 * i); d = Vector((cos(a), sin(a), 0)); c = Vector((0, -1, 0))
        g.add(rod(c + d * 1 + Vector((0, 0, 3.3)), c + d * 11.6 + Vector((0, 0, 2.55)), .8, m, .55), cyl(c.x + d.x * 11.4, c.y + d.y * 11.4, 1.2, .35, 1.5, m))
        n = Vector((-d.y, d.x, 0))
        for k in (-1, 1): p = c + d * 11.4 + Vector((0, 0, 1.15)) + n * k * .55; g.add(rod(p - n * .42, p + n * .42, 1.15, m, bevel=.25))
    return g

def officechair(x=0, y=0, rot=0, cloth='cream', legs='black', turn=18):
    """Meeting / desk chair: same seat on a five-star caster base."""
    return _starbase(_tub(cloth), legs, turn=turn).move(x, y, rot)

def stool(x=0, y=0, rot=0, cloth='saddle', legs='black', seat=26, back=True):
    """Counter stool (seat=26) or bar stool (seat=30): padded seat, low wrapped back, four legs and a foot rail."""
    g = Group(cushion(0, 0, seat - 3.2, 16.4, 15.6, 3.2, cloth, 1.5, .35), prism(rounded(14.8, 14, 5), seat - 3.9, 1.2, cloth, .4))
    if back: g.add(_shell(8.9, 1.2, 8.6, 9.6, seat - 2.6, cloth, 1.4, .42, 1.3))
    H = seat - 3.6; P = lambda sx, sy, z: Vector((sx * (6 + 2.2 * (1 - z / H)), sy * (5.6 + 2.2 * (1 - z / H)), z))
    for sx in (-1, 1):
        for sy in (-1, 1): p, q = P(sx, sy, 0), P(sx, sy, H); g.add(leg(q.x, q.y, H, legs, (p.x - q.x, p.y - q.y), .8 if legs != 'black' else .62, .55 if legs != 'black' else .5))
    z = seat - 18
    for a, b in (((-1, 1), (1, 1)), ((-1, -1), (1, -1)), ((-1, -1), (-1, 1)), ((1, -1), (1, 1))): g.add(rod(P(*a, z), P(*b, z), .45, legs))
    return g.move(x, y, rot)

def _pillow(x, y, z, s, m, rot=0, tilt=-18): return cushion(x, y, z, s, 5, s, m, 1.6, 1.5, rot=rot, tilt=tilt)

def sofa(x=0, y=0, rot=0, w=84, cloth='cream', legs='oak', seats=2, d=36, pillows=('olive',)):
    """Soft sofa facing +y: plinth, seat and back cushions, round arms, short legs."""
    g = Group(cushion(0, 0, 5, w - 3, d - 2, 7.5, cloth, 1.6, .1), cushion(0, -d / 2 + 4, 6, w - 2, 8, 23, cloth, 3, .4))
    for s in (-1, 1): g.add(cushion(s * (w / 2 - 3.6), 0, 5, 7.2, d, 18.5, cloth, 3.2, .3))
    q = (w - 15) / seats
    for i in range(seats): cx = -w / 2 + 7.5 + q * (i + .5); g.add(cushion(cx, 3.6, 11.6, q - .3, d - 9, 6.2, cloth, 2, .8), cushion(cx, -d / 2 + 11.4, 17, q - .8, 6.6, 15.5, cloth, 2.6, 1.1, tilt=10))
    for i, p in enumerate(pillows): g.add(_pillow((-1) ** i * (w / 2 - 16), -d / 2 + 18.4, 17.4, 15, p, (-1) ** i * 9, 16))
    for a, b in corners(w, d, 5): g.add(cyl(a, b, 0, .8, 5.4, legs, 1.1))
    return g.move(x, y, rot)

def lounge(x=0, y=0, rot=0, cloth='olive', legs='oak'):
    """Low tub armchair, about 30 in wide."""
    g = Group(_shell(15.2, 9, 14.6, 20, 8, cloth, 3.6, .3, 2.4), prism([(a, b - 1) for a, b in rounded(27, 26, 9)], 7, 3, cloth, 1.2), cushion(0, 1.4, 10, 24, 25.6, 6.6, cloth, 2.4, .9))
    for sx in (-1, 1):
        for sy in (-1, 1): g.add(leg(sx * 9.5, sy * 9 - 1, 7.4, legs, (sx * 1.6, sy * 1.6), 1, .65))
    return g.move(x, y, rot)


# ---------- things on tables ----------
def bowl(x, y, z, r=5.6, m='white', h=2.6):
    return lathe([(0, 0), (r * .5, 0), (r * .56, .25), (r * .86, h * .55), (r, h - .15), (r - .12, h), (r - .32, h - .1), (r * .8, h * .55), (r * .5, .6), (0, .45)], m, x, y, z)

def vase(x, y, z, h=9, r=3, m='white', stems=0):
    """Rounded vase, optionally with a few leafy twigs."""
    g = Group(lathe([(0, 0), (r * .55, 0), (r * .62, .2), (r * .95, h * .28), (r, h * .42), (r * .82, h * .66), (r * .42, h * .85), (r * .4, h * .93), (r * .5, h), (r * .42, h), (r * .32, h * .92), (0, h * .8)], m, x, y, z))
    R = random.Random(3)
    for i in range(stems):
        a = 2 * pi * i / stems + .5; sp = 3.2 + 2 * R.random(); H = h * .95 + 4 * R.random(); pts = []
        for j in range(9): t = j / 8; pts.append(Vector((x + cos(a) * sp * t ** 1.6, y + sin(a) * sp * t ** 1.6, z + h * .8 + H * t)))
        g.add(tube(pts, .11, 'greendeep', res=2))
        for j in range(2, 9):
            for s in (-1, 1):
                b = a + s * (1.1 + .5 * R.random()); d = Vector((cos(b), sin(b), .35 + .4 * R.random())).normalized(); ln = 1.7 + .6 * R.random(); o = lathe([(0, 0), (.34, .25), (.5, .55), (.3, .85), (0, 1)], 'leaf', n=10)
                o.matrix_world = Matrix.Translation(pts[j]) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((1.1, .22, ln, 1)); g.add(o)
    return g

def tasklamp(x, y, z, rot=0, m='black', h=16):
    """Slim desk lamp like the one in the desk picture: round foot, post, short arm, small cone. rot = where the head points (0 = -x)."""
    g = Group(cyl(0, 0, 0, 3.6, .7, m), tube([(0, 0, .5), (0, 0, h - .5), (-.15, 0, h - .15), (-.5, 0, h), (-6.6, 0, h - 1.1)], .28, m), lathe([(0, 3.4), (.6, 3.4), (.85, 3.1), (1.1, 2.5), (1.8, .1), (1.7, 0), (1.5, .1), (.8, 2.4), (0, 2.6)], m, -6.8, 0, h - 4.2))
    return g.move(x, y, rot, z)

def tablelamp(x, y, z, m='clay', shade='shade', h=20, r=6.6):
    """Bedside / sideboard lamp: round body and a soft drum shade."""
    b = h * .48; return Group(lathe([(0, 0), (r * .42, 0), (r * .5, .3), (r * .66, b * .35), (r * .62, b * .6), (r * .3, b * .88), (r * .16, b), (0, b)], m, x, y, z), cyl(x, y, z + b - .3, .35, h * .14, 'brass'),
        lathe([(r * .1, h - .5), (r * .78, h - .5), (r * .8, h - .1), (r * .84, h), (r * .87, h - .1), (r, h * .57), (r * .97, h * .56), (r * .8, h - .9), (r * .1, h - .9)], shade, x, y, z))

def monitor(x, y, z, rot=0, w=27, m='black'):
    """Desktop screen facing -y (toward the viewer) at rot 0."""
    hh = w * .58; return Group(box(0, 1, 0, 9, 6.6, .45, m, .2), box(0, 2, .3, 2, .9, 9, m, .3), box(0, 0, 4.6, w, 1.1, hh, m, .35), box(0, -.55, 5.1, w - 1, .12, hh - 1, 'screen', .04)).move(x, y, rot, z)

def keyboard(x, y, z, rot=0): return Group(box(0, 0, 0, 15, 5, .5, 'paper', .2)).move(x, y, rot, z)
def books(x, y, z, rot=0, ms=('greendeep', 'paper')):
    g = Group(); h = 0
    for i, m in enumerate(ms): t = 1.1 - .15 * i; g.add(box(.3 * i, 0, h, 11 - 1.4 * i, 8 - .9 * i, t, m, .15, rot=4 * i)); h += t
    return g.move(x, y, rot, z)
def cup(x, y, z, m='clay', r=1.5): return lathe([(0, 0), (r * .8, 0), (r, .4), (r, 3), (r * .9, 3), (r * .86, 1.8), (0, 1.8)], m, x, y, z, 28)
def rug(x, y, l, w, m='rug', r=1.5): return Group(prism(rounded(l, w, r, 5), 0, .55, 'rugedge', .2, x=x, y=y), prism(rounded(l - 3, w - 3, r, 5), .1, .62, m, .2, x=x, y=y))


# ---------- picture ----------
def render(id, samples=28, ss=1.5, family=True, maxpx=1100, gain=.6):
    """Frame, shoot, trim, save webp + json. family=False only writes the preview."""
    t0 = time.time(); s = bpy.context.scene; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    v = Vector((sin(YAW) * cos(PITCH), -cos(YAW) * cos(PITCH), sin(PITCH))); R = Vector((cos(YAW), sin(YAW), 0)); U = v.cross(R).normalized(); lo = [1e9, 1e9]; hi = [-1e9, -1e9]
    for o in s.objects:
        if o.type not in ('MESH', 'CURVE') or o.is_shadow_catcher: continue
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            for p in (w, w - SUN * (max(0, w.z) / SUN.z)):
                a, b = p.dot(R), p.dot(U); lo = [min(lo[0], a), min(lo[1], b)]; hi = [max(hi[0], a), max(hi[1], b)]
    mg = 16; W, H = hi[0] - lo[0] + 2 * mg, hi[1] - lo[1] + 2 * mg; k = PX * ss; rx, ry = math.ceil(W * k), math.ceil(H * k)
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(rx, ry) / k; cam.clip_end = 6000; o = bpy.data.objects.new('c', cam); s.collection.objects.link(o); s.camera = o
    o.matrix_world = Matrix.Translation(R * (lo[0] + hi[0]) / 2 + U * (lo[1] + hi[1]) / 2 + v * 2000) @ Matrix((R, U, v)).transposed().to_4x4()
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = rx, ry, 100; s.cycles.samples = samples; f = f'{WORK}/{id}_raw.png'; s.render.filepath = f; bpy.ops.render.render(write_still=True)
    # quick second pass without the ground, so object edges stay crisp while the shadow alone is lightened
    G = s.objects['catch']; G.hide_render = True; c = s.cycles; keep = (c.max_bounces, c.use_denoising); c.max_bounces = 0; c.use_denoising = False; c.samples = 16; s.render.filepath = f'{WORK}/{id}_obj.png'; bpy.ops.render.render(write_still=True)
    G.hide_render = False; c.max_bounces, c.use_denoising = keep; ob = np.asarray(Image.open(f'{WORK}/{id}_obj.png').convert('RGBA')).astype(np.float32)[..., 3] / 255
    im = Image.open(f).convert('RGBA'); a = np.asarray(im).astype(np.float32); al = a[..., 3]; pre = a[..., :3] * al[..., None] / 255; sh = np.clip((al / 255 - ob) / np.maximum(1 - ob, .02), 0, 1); sh = np.clip((sh - .08) / .92, 0, 1) * gain; a[..., 3] = 255 * (ob + (1 - ob) * sh); a[..., :3] = pre
    ch = [Image.fromarray(a[..., i]).resize((round(rx / ss), round(ry / ss)), Image.LANCZOS) for i in range(4)]; b = np.stack([np.asarray(c) for c in ch], -1); al = np.clip(b[..., 3:], 0, 255); rgb = np.where(al > .5, b[..., :3] * 255 / np.maximum(al, .5), 0)
    im = Image.fromarray(np.concatenate([np.clip(rgb, 0, 255), al], -1).round().astype('uint8'), 'RGBA'); im = im.crop(im.getchannel('A').point(lambda q: 255 if q > 2 else 0).getbbox()); inches = round(im.width / PX, 1)
    if max(im.size) > maxpx: q = maxpx / max(im.size); im = im.resize((round(im.width * q), round(im.height * q)), Image.LANCZOS)
    bg = Image.new('RGBA', im.size, '#e6e3dc'); bg.alpha_composite(im); bg.convert('RGB').save(f'{WORK}/{id}_view.png'); im.save(f'{WORK}/{id}.png')
    if family:
        q = 90
        while True:
            p = f'{SITE}/img/family/{id}.webp'; im.save(p, quality=q, method=6, alpha_quality=90)
            if os.path.getsize(p) < 118000 or q < 50: break
            q -= 5
        json.dump([inches, *im.size], open(f'{OUT}/{id}.json', 'w')); print(id, inches, im.size, os.path.getsize(p) // 1024, 'KB q', q, end=' ')
    print(f'{time.time() - t0:.0f}s', flush=True)
