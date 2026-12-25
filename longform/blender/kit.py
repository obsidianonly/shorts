"""Procedural 3D kit for path-traced (Blender Cycles) long-form films: materials, geometry, plants, people, type.
Everything is built in code - no downloaded models or textures. Units: 1 = about 1 m in a toy-like world."""
import math
import random
from pathlib import Path

import bpy
import bmesh
from mathutils import Euler, Matrix, Vector, noise

FONTS = Path(__file__).resolve().parents[2] / "assets" / "fonts"
TAU = math.tau


# ---------- colour / materials ----------
def lin(c):
    if isinstance(c, str):
        c = c.lstrip("#")
        c = [int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]
        c = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]
    return (*c[:3], 1.0)


_mats = {}


def mat(name, col="#cccccc", rough=.6, metal=0., sss=0., bump=0., bscale=8., vary=0., attr=False, trans=0., emit=0.,
        coat=0., alpha=1., ecol=None, stretch=(1, 1, 1), noise_col=None, nscale=3.):
    """Principled material. vary: per-object value jitter; attr: multiply by the mesh colour attribute "col";
    trans: translucent mix (leaves, petals); bump: noise bump strength; noise_col: second colour mixed by a soft noise."""
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    p = next(n for n in N if n.type == "BSDF_PRINCIPLED")
    out = next(n for n in N if n.type == "OUTPUT_MATERIAL")
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Base Color"].default_value = lin(col)
    if sss:
        p.inputs["Subsurface Weight"].default_value = sss
        p.inputs["Subsurface Radius"].default_value = (.12, .06, .04)
        p.inputs["Subsurface Scale"].default_value = 1.
    if coat:
        p.inputs["Coat Weight"].default_value = coat
        p.inputs["Coat Roughness"].default_value = .12
    if emit:
        p.inputs["Emission Color"].default_value = lin(ecol or col)
        p.inputs["Emission Strength"].default_value = emit
    if alpha < 1:
        p.inputs["Alpha"].default_value = alpha
    src = None
    if noise_col or bump:
        tc = N.new("ShaderNodeTexCoord")
        mp = N.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = stretch
        L.new(tc.outputs["Object"], mp.inputs["Vector"])
    if noise_col:
        nz = N.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = nscale
        nz.inputs["Detail"].default_value = 3
        L.new(mp.outputs[0], nz.inputs["Vector"])
        r = N.new("ShaderNodeValToRGB")
        r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .35, .65
        r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = lin(col), lin(noise_col)
        L.new(nz.outputs[0], r.inputs[0])
        src = r.outputs[0]
    if attr:
        a = N.new("ShaderNodeAttribute")
        a.attribute_name = "col"
        src = a.outputs["Color"]
    if vary:
        oi = N.new("ShaderNodeObjectInfo")
        mr = N.new("ShaderNodeMapRange")
        mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = 1 - vary, 1 + vary
        L.new(oi.outputs["Random"], mr.inputs["Value"])
        hs = N.new("ShaderNodeHueSaturation")
        L.new(mr.outputs[0], hs.inputs["Value"])
        if src:
            L.new(src, hs.inputs["Color"])
        else:
            hs.inputs["Color"].default_value = lin(col)
        src = hs.outputs[0]
    if src:
        L.new(src, p.inputs["Base Color"])
    if bump:
        n2 = N.new("ShaderNodeTexNoise")
        n2.inputs["Scale"].default_value = bscale
        n2.inputs["Detail"].default_value = 4
        L.new(mp.outputs[0], n2.inputs["Vector"])
        b = N.new("ShaderNodeBump")
        b.inputs["Strength"].default_value = bump
        b.inputs["Distance"].default_value = .05
        L.new(n2.outputs[0], b.inputs["Height"])
        L.new(b.outputs[0], p.inputs["Normal"])
    if trans:
        t = N.new("ShaderNodeBsdfTranslucent")
        t.inputs["Color"].default_value = lin(col)
        if src:
            L.new(src, t.inputs["Color"])
        mx = N.new("ShaderNodeMixShader")
        mx.inputs[0].default_value = trans
        L.new(p.outputs[0], mx.inputs[1])
        L.new(t.outputs[0], mx.inputs[2])
        L.new(mx.outputs[0], out.inputs["Surface"])
    _mats[name] = m
    return m


def checks(name, a, b, scale=9.):
    """Woven check cloth (pakama): two crossing stripe sets in object space."""
    if name in _mats:
        return _mats[name]
    m = mat(name, a, rough=.85)
    N, L = m.node_tree.nodes, m.node_tree.links
    p = next(n for n in N if n.type == "BSDF_PRINCIPLED")
    tc = N.new("ShaderNodeTexCoord")
    ck = N.new("ShaderNodeTexChecker")
    ck.inputs["Scale"].default_value = scale
    ck.inputs["Color1"].default_value, ck.inputs["Color2"].default_value = lin(a), lin(b)
    L.new(tc.outputs["UV"], ck.inputs["Vector"])
    L.new(ck.outputs["Color"], p.inputs["Base Color"])
    return m


# ---------- objects ----------
def link(ob, parent=None, loc=None, rot=None, scale=None):
    bpy.context.scene.collection.objects.link(ob)
    if parent:
        ob.parent = parent
    if loc is not None:
        ob.location = loc
    if rot is not None:
        ob.rotation_euler = rot
    if scale is not None:
        ob.scale = (scale,) * 3 if isinstance(scale, (int, float)) else scale
    return ob


def empty(parent=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=1):
    return link(bpy.data.objects.new("e", None), parent, loc, rot, scale)


def obj(me, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=1, m=None):
    """A new object sharing mesh `me` (Cycles instances shared meshes); m overrides the material on this object."""
    ob = bpy.data.objects.new(me.name, me)
    link(ob, parent, loc, rot, scale)
    if m:
        ob.material_slots[0].link = "OBJECT"
        ob.material_slots[0].material = m
    return ob


def mesh(name, verts, faces, m, smooth=True, cols=None, normals=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    if m:
        me.materials.append(m)
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if cols:
        at = me.color_attributes.new("col", "FLOAT_COLOR", "POINT")
        at.data.foreach_set("color", [x for c in cols for x in c])
    me.update()
    if normals:
        me.normals_split_custom_set_from_vertices(normals)
    return me


def from_bm(name, bm, m, smooth=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if m:
        me.materials.append(m)
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    return me


def lathe(name, prof, m, seg=48, cap=True):
    """Surface of revolution around z. prof: [(r, z), ...] bottom to top."""
    v, f = [], []
    for r, z in prof:
        for i in range(seg):
            a = TAU * i / seg
            v.append((r * math.cos(a), r * math.sin(a), z))
    for j in range(len(prof) - 1):
        for i in range(seg):
            k = (i + 1) % seg
            f.append((j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i))
    if cap:
        if prof[0][0] > 1e-4:
            f.append(tuple(reversed(range(seg))))
        if prof[-1][0] > 1e-4:
            f.append(tuple(range((len(prof) - 1) * seg, len(prof) * seg)))
    me = mesh(name, v, f, m)
    uv = me.uv_layers.new(name="UVMap")
    n = len(prof) - 1
    for p in me.polygons:
        for li in p.loop_indices:
            vi = me.loops[li].vertex_index
            u = (vi % seg) / seg
            if u == 0 and any(me.loops[x].vertex_index % seg == seg - 1 for x in p.loop_indices):
                u = 1.
            uv.data[li].uv = (u, (vi // seg) / max(1, n))
    me.set_sharp_from_angle(angle=math.radians(40))
    return me


def rbox(name, size, m, bevel=.04, seg=3, warp=0., seed=0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    if warp:
        r = random.Random(seed)
        for v in bm.verts:
            v.co += Vector([r.uniform(-warp, warp) for _ in range(3)])
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=seg, profile=.5, affect="EDGES")
    me = from_bm(name, bm, m)
    me.set_sharp_from_angle(angle=math.radians(50))
    return me


def ball(name, r, m, sub=4, squash=(1, 1, 1), disp=0., freq=1.5, seed=0):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    off = Vector((seed * 7.1, seed * 3.3, seed * 1.7))
    for v in bm.verts:
        d = 1 + (disp * noise.fractal(v.co * freq + off, 1., 2., 3) if disp else 0)
        v.co = Vector((v.co.x * r * squash[0] * d, v.co.y * r * squash[1] * d, v.co.z * r * squash[2] * d))
    return from_bm(name, bm, m)


def tube(name, pts, radii, m, seg=14, smooth_n=0):
    """Swept tube mesh through pts with a radius at each point (parallel transport frame). smooth_n: Catmull-Rom subdivisions."""
    P = [Vector(p) for p in pts]
    R = list(radii) if hasattr(radii, "__len__") else [radii] * len(P)
    if smooth_n:
        Q, S = [], []
        for i in range(len(P) - 1):
            p0, p1, p2, p3 = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
            for k in range(smooth_n):
                t = k / smooth_n
                Q.append(.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
                S.append(R[i] + (R[i + 1] - R[i]) * t)
        P, R = Q + [P[-1]], S + [R[-1]]
    v, f = [], []
    T = [(P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized() for i in range(len(P))]
    n = T[0].orthogonal().normalized()
    for i, p in enumerate(P):
        n = (n - T[i] * n.dot(T[i])).normalized()
        b = T[i].cross(n)
        for k in range(seg):
            a = TAU * k / seg
            v.append(p + (n * math.cos(a) + b * math.sin(a)) * R[i])
    for i in range(len(P) - 1):
        for k in range(seg):
            j = (k + 1) % seg
            f.append((i * seg + k, i * seg + j, (i + 1) * seg + j, (i + 1) * seg + k))
    f.append(tuple(reversed(range(seg))))
    f.append(tuple(range((len(P) - 1) * seg, len(P) * seg)))
    return mesh(name, v, f, m)


def join(name, parts):
    """Join [(mesh, Matrix)] into one mesh, keeping materials."""
    bm = bmesh.new()
    mats, me_out = [], bpy.data.meshes.new(name)
    for me, mx in parts:
        base = len(bm.verts)
        nf = len(bm.faces)
        bm.from_mesh(me)
        bm.verts.ensure_lookup_table()
        bm.faces.ensure_lookup_table()
        for v in bm.verts[base:]:
            v.co = mx @ v.co
        remap = []
        for mm in me.materials:
            if mm not in mats:
                mats.append(mm)
            remap.append(mats.index(mm))
        for fc in bm.faces[nf:]:
            fc.material_index = remap[fc.material_index] if remap else 0
    bm.to_mesh(me_out)
    bm.free()
    for mm in mats:
        me_out.materials.append(mm)
    return me_out


def T(x=0, y=0, z=0, rx=0, ry=0, rz=0, s=1):
    S = Matrix.Diagonal((*((s,) * 3 if isinstance(s, (int, float)) else s), 1))
    return Matrix.Translation((x, y, z)) @ Euler((rx, ry, rz)).to_matrix().to_4x4() @ S


# ---------- type (Thai shaped with HarfBuzz, extruded) ----------
_fonts, _glyphs = {}, {}


def _font(name):
    import uharfbuzz as hb
    from fontTools.ttLib import TTFont
    if name not in _fonts:
        path = FONTS / f"{name}.ttf"
        _fonts[name] = (hb.Font(hb.Face(hb.Blob.from_file_path(str(path)))), TTFont(path))
    return _fonts[name]


def _contours(name, gname):
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    key = (name, gname)
    if key in _glyphs:
        return _glyphs[key]
    gs = _font(name)[1].getGlyphSet()
    pen = DecomposingRecordingPen(gs)
    gs[gname].draw(pen)
    cons, cur = [], []
    for op, a in pen.value:
        if op == "moveTo":
            cur = [("p", a[0])]
        elif op == "lineTo":
            cur.append(("l", a[0]))
        elif op == "qCurveTo":
            pts = list(a)
            for i in range(len(pts) - 1):
                end = pts[i + 1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
                cur.append(("q", pts[i], end))
        elif op == "curveTo":
            cur.append(("c", *a))
        elif op in ("closePath", "endPath") and cur:
            cons.append(cur)
            cur = []
    _glyphs[key] = cons
    return cons


def text(s, size, m, font="Kanit-Black", depth=.12, bevel=.02, align="c", parent=None, loc=(0, 0, 0), rot=(math.pi / 2, 0, 0), rim=0.):
    """Extruded 3D type standing up (reads from -y). size = cap-ish height in world units. Returns the object; .wid = width."""
    import uharfbuzz as hb
    hf, tt = _font(font)
    k = size / 700.
    order = tt.getGlyphOrder()
    cu = bpy.data.curves.new("txt", "CURVE")
    cu.dimensions, cu.fill_mode = "2D", "BOTH"
    cu.extrude, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u = depth * size / 2, bevel * size, 2, 5
    if rim:            # rounded tube along every contour: the thick sticker edge behind the letters
        cu.dimensions, cu.fill_mode = "3D", "FULL"
        cu.extrude, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u = 0, rim * size, 2, 4
    lines = s.split("\n")
    W = 0
    for li, line in enumerate(lines):
        buf = hb.Buffer()
        buf.add_str(line)
        buf.guess_segment_properties()
        hb.shape(hf, buf)
        w = sum(p.x_advance for p in buf.glyph_positions) * k
        W = max(W, w)
        x = {"c": -w / 2, "l": 0, "r": -w}[align]
        y = -li * size * 1.45
        for gi, gp in zip(buf.glyph_infos, buf.glyph_positions):
            ox, oy = x + gp.x_offset * k, y + gp.y_offset * k
            for con in _contours(font, order[gi.codepoint]):
                pts = [con[0][1]]
                segs = []
                for op in con[1:]:
                    p0 = pts[-1]
                    if op[0] == "l":
                        c1 = c2 = None
                        e = op[1]
                    elif op[0] == "q":
                        q, e = op[1], op[2]
                        c1 = (p0[0] + 2 / 3 * (q[0] - p0[0]), p0[1] + 2 / 3 * (q[1] - p0[1]))
                        c2 = (e[0] + 2 / 3 * (q[0] - e[0]), e[1] + 2 / 3 * (q[1] - e[1]))
                    else:
                        c1, c2, e = op[1], op[2], op[3]
                    if math.dist(p0, e) < .5 and c1 is None:
                        continue
                    segs.append((c1, c2))
                    pts.append(e)
                if math.dist(pts[0], pts[-1]) < 1:
                    pts.pop()
                else:
                    segs.append((None, None))
                n = len(pts)
                if n < 2:
                    continue
                sp = cu.splines.new("BEZIER")
                sp.bezier_points.add(n - 1)
                sp.use_cyclic_u = True
                for i, bp_ in enumerate(sp.bezier_points):
                    P = pts[i]
                    into, outo = segs[i - 1][1], segs[i][0]
                    f = lambda q: (ox + q[0] * k, oy + q[1] * k, 0)  # noqa: E731
                    bp_.co = f(P)
                    bp_.handle_left_type = bp_.handle_right_type = "FREE"
                    prv, nxt = pts[i - 1], pts[(i + 1) % n]
                    bp_.handle_left = f(into or (P[0] + (prv[0] - P[0]) / 3, P[1] + (prv[1] - P[1]) / 3))
                    bp_.handle_right = f(outo or (P[0] + (nxt[0] - P[0]) / 3, P[1] + (nxt[1] - P[1]) / 3))
            x += gp.x_advance * k
    cu.materials.append(m)
    ob = bpy.data.objects.new("txt", cu)
    link(ob, parent, loc, rot)
    ob["wid"] = W
    ob["txt"] = s if not rim else ""
    return ob
