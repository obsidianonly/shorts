"""The garden world: ground, grass, sky, trees with coin fruit, the gardener, props. Built on kit.py."""
import math
import random

import bpy
from mathutils import Euler, Matrix, Vector, noise

import kit as K
from kit import T, TAU, ball, checks, empty, join, lathe, lin, link, mat, mesh, obj, rbox, tube

PAL = {
    "green": ("#4fa03c", "#8fd048", "#dcf07a"),
    "deep": ("#2f8a5a", "#5cb868", "#b2e07c"),
    "olive": ("#7a9c34", "#b4c84a", "#f0e680"),
    "blossom": ("#d9668b", "#f09db4", "#ffd9dd"),
    "autumn": ("#c2571f", "#ec8f2e", "#ffd05a"),
    "poison": ("#6b36a0", "#a95fd6", "#eaa0f2"),
    "sick": ("#6d6a3c", "#a39a57", "#cfc48a"),
    "snow": ("#8fb3cf", "#dcebf7", "#ffffff"),
    "red": ("#a8322a", "#e2553f", "#ff9d74"),
}


def M(k):
    """Shared materials by name."""
    d = {
        "bark": dict(col="#7a4d31", rough=.85, bump=.7, bscale=5, stretch=(3, 3, .6), noise_col="#9a6a45", nscale=2.5),
        "barkold": dict(col="#5f4030", rough=.9, bump=1., bscale=4, stretch=(3, 3, .5), noise_col="#8c6549", nscale=2.),
        "barkpoison": dict(col="#3a2a45", rough=.8, bump=.9, bscale=5, stretch=(3, 3, .6), noise_col="#5b3f66"),
        "gold": dict(col="#ffc534", rough=.2, metal=.78, emit=.09, ecol="#ffae1e"),
        "goldr": dict(col="#ffbe38", rough=.34, metal=1., emit=.05),
        "goldtxt": dict(col="#ffb720", rough=.26, metal=.85, coat=.4),
        "cream": dict(col="#fff6e2", rough=.45, coat=.25),
        "white": dict(col="#ffffff", rough=.5),
        "ink": dict(col="#1f2a37", rough=.5, coat=.2),
        "red": dict(col="#e2382e", rough=.35, coat=.5),
        "redtxt": dict(col="#f0402f", rough=.35, coat=.4),
        "greentxt": dict(col="#2f9e44", rough=.35, coat=.4),
        "wood": dict(col="#b9824f", rough=.7, bump=.35, bscale=4, stretch=(1, 9, 9), noise_col="#cf9d68", nscale=2.),
        "woodd": dict(col="#80532f", rough=.75, bump=.4, bscale=4, stretch=(1, 9, 9), noise_col="#9a6a40", nscale=2.),
        "straw": dict(col="#e9c37a", rough=.8, bump=.5, bscale=30, stretch=(1, 1, 3), noise_col="#d5a855", nscale=9.),
        "skin": dict(col="#f7bd95", rough=.5, sss=.2, emit=.16, ecol="#f2a679"),
        "blush": dict(col="#f08a72", rough=.6),
        "indigo": dict(col="#2c4f8f", rough=.85, bump=.25, bscale=40),
        "denim": dict(col="#1e3557", rough=.85, bump=.25, bscale=40),
        "hair": dict(col="#2a1c16", rough=.5),
        "eye": dict(col="#17120f", rough=.15, coat=1.),
        "stone": dict(col="#b7b3a8", rough=.85, bump=.5, bscale=6, noise_col="#9a968c", vary=.12),
        "soil": dict(col="#6b4429", rough=.95, bump=1., bscale=9, noise_col="#835636", nscale=6.),
        "path": dict(col="#e0c08c", rough=.95, bump=.5, bscale=12, noise_col="#d1ab74", nscale=2.),
        "cloud": dict(col="#b9c6da", rough=1., emit=.72, ecol="#f3f7ff"),
        "storm": dict(col="#59637a", rough=1., emit=.16, ecol="#8a97b0"),
        "steel": dict(col="#c9d0d6", rough=.28, metal=1.),
        "teal": dict(col="#1fa39a", rough=.35, coat=.4),
        "blue": dict(col="#3b82d6", rough=.35, coat=.4),
        "orange": dict(col="#f58a1f", rough=.35, coat=.4),
        "pink": dict(col="#f58fb0", rough=.4, coat=.3),
        "sprout": dict(col="#8ed14b", rough=.5, trans=.25),
        "water": dict(col="#6cc3e8", rough=.08, coat=1.),
        "rain": dict(col="#dff1ff", rough=.1, emit=.35),
        "paper": dict(col="#fffaf0", rough=.7),
        "shadow": dict(col="#3a3f36", rough=1.),
        "screen": dict(col="#0f2a3a", rough=.2, coat=1.),
    }[k]
    return mat(k, **d)


# ---------- coin ----------
_coin = {}


def coin_mesh(kind="gold"):
    """Toy gold coin, radius 1, thickness .24, rim + raised leaf emblem on both faces."""
    if kind in _coin:
        return _coin[kind]
    m = M(kind)
    prof = [(.0, -.125), (.3, -.121), (.55, -.108), (.80, -.082), (.83, -.12), (.95, -.12), (1., -.08), (1., .08), (.95, .12), (.83, .12), (.80, .082), (.55, .108), (.3, .121), (0., .125)]
    body = lathe("coin", prof, m, seg=56)
    v, f = [], []
    n = 14
    for side in (1, -1):
        b = len(v)
        for i in range(n + 1):
            t = i / n
            w = .30 * math.sin(math.pi * t ** .8) + .004
            y = -.52 + 1.04 * t
            for x, z in ((-w, .100), (-w * .55, .158), (0, .135), (w * .55, .158), (w, .100)):
                v.append((x, y, z * side))
        for i in range(n):
            for k in range(4):
                a, c = b + i * 5 + k, b + (i + 1) * 5 + k
                q = (a, a + 1, c + 1, c)
                f.append(q if side > 0 else tuple(reversed(q)))
    leaf = mesh("leafemb", v, f, m)
    me = join("coin_" + kind, [(body, Matrix()), (leaf, T(rz=.5))])
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.set_sharp_from_angle(angle=math.radians(40))
    _coin[kind] = me
    return me


def coin(parent=None, loc=(0, 0, 0), rot=(0, 0, 0), r=.2, kind="gold"):
    return obj(coin_mesh(kind), parent, loc, rot, r)


def pile(n, r=.2, spread=1.2, seed=1, loc=(0, 0, 0), parent=None):
    """A loose heap: coins sit on a cone-like surface, tilted; returns objects ordered bottom to top."""
    rd = random.Random(seed)
    out = []
    for i in range(n):
        u = (i + .5) / n
        rad = spread * (1 - u) ** .5 * rd.uniform(.55, 1.)
        a = i * 2.399963 + rd.uniform(-.3, .3)
        h = r * .12 + (spread - rad) * .62 * min(1, n / 60) + rd.uniform(0, r * .2)
        out.append(coin(parent, (loc[0] + rad * math.cos(a), loc[1] + rad * math.sin(a), loc[2] + h),
                        (rd.uniform(-.45, .45), rd.uniform(-.45, .45), rd.uniform(0, 6)), r))
    return out


def stack(n, r=.2, loc=(0, 0, 0), seed=1, parent=None):
    rd = random.Random(seed)
    return [coin(parent, (loc[0] + rd.uniform(-.06, .06) * r, loc[1] + rd.uniform(-.06, .06) * r, loc[2] + r * (.12 + .24 * i)),
                 (0, 0, rd.uniform(0, 6)), r) for i in range(n)]


# ---------- leaves / trees ----------
def mix(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3)) + (1.,)


def leaf_cloud(name, blobs, pal, n=2600, size=.07, seed=0):
    """Fluffy crown: leaves scattered on blobs [(centre, r)], shaded with outward normals; colour lighter toward the top."""
    rd = random.Random(seed)
    lo, mid, hi = (lin(c) for c in PAL[pal])
    V, F, C, Nn = [], [], [], []
    zs = [c[2] + s * r for c, r in blobs for s in (-1, 1)]
    z0, z1 = min(zs), max(zs)
    area = sum(r * r for _, r in blobs)
    for c, r in blobs:
        c = Vector(c)
        for _ in range(int(n * r * r / area)):
            d = Vector((rd.gauss(0, 1), rd.gauss(0, 1), rd.gauss(0, 1))).normalized()
            p = c + d * r * (1 + rd.gauss(0, .045))
            if any((p - Vector(c2)).length < r2 * .86 for c2, r2 in blobs if (Vector(c2) - c).length > 1e-6):
                continue
            t = max(0., min(1., (p.z - z0) / (z1 - z0) + rd.uniform(-.18, .18) + .12 * d.z))
            col = mix(lo, mid, t * 2) if t < .5 else mix(mid, hi, t * 2 - 1)
            s = size * rd.uniform(.7, 1.25)
            nrm = (d + Vector((rd.gauss(0, .55), rd.gauss(0, .55), rd.gauss(0, .55) + .25))).normalized()
            u = nrm.cross(Vector((rd.gauss(0, 1), rd.gauss(0, 1), rd.gauss(0, 1)))).normalized()
            w = nrm.cross(u)
            b = len(V)
            V += [p - u * s, p + w * s * .5 - nrm * s * .12, p + u * s, p - w * s * .5 - nrm * s * .12]
            F += [(b, b + 2, b + 1), (b, b + 3, b + 2)]
            C += [col] * 4
            sn = (d + nrm * .22 + Vector((0, 0, .15))).normalized()
            Nn += [sn] * 4
    return mesh(name, V, F, mat("leaf_" + pal, attr=True, rough=.6, trans=.38), smooth=True, cols=C, normals=Nn)


_tree = {}


def tree_mesh(kind="round", pal="green", seed=1, leaves=12000):
    """(trunk mesh, crown mesh, core mesh, fruit points). A tree is ~3.2 high with a ~1.35 crown radius at scale 1."""
    key = (kind, pal, seed, leaves)
    if key in _tree:
        return _tree[key]
    rd = random.Random(seed)
    bark = M("barkpoison" if pal == "poison" else "barkold" if kind == "old" else "bark")
    if kind == "old":      # wide ancient tree, 5.4 high
        base, H, R = .62, 2.5, 2.3
        blobs = [((0, 0, 4.3), 1.65)]
        for i in range(9):
            a = TAU * i / 9 + rd.uniform(-.2, .2)
            q = rd.uniform(1.5, 2.15)
            blobs.append(((q * math.cos(a), q * math.sin(a), rd.uniform(3.2, 4.2)), rd.uniform(.85, 1.2)))
        leaves, size = int(leaves * 2.4), .10
    elif kind == "twisted":
        base, H, R = .3, 1.7, 1.2
        blobs = [((.25, 0, 2.55), .95), ((-.65, .1, 2.2), .62), ((1.0, -.1, 2.15), .6), ((.1, .5, 3.1), .6), ((.45, -.55, 2.1), .55)]
        size = .072
    elif kind == "sapling":
        base, H, R = .07, .7, .4
        blobs = [((0, 0, 1.0), .34), ((.17, .05, .82), .22), ((-.17, -.03, .86), .22)]
        leaves, size = 900, .055
    else:
        base, H, R = .24, 1.35, 1.2
        blobs = [((0, 0, 2.35), 1.02)]
        for i in range(6):
            a = TAU * i / 6 + rd.uniform(-.3, .3)
            q = rd.uniform(.6, .85)
            blobs.append(((q * math.cos(a), q * math.sin(a), rd.uniform(1.85, 2.4)), rd.uniform(.5, .72)))
        blobs.append(((rd.uniform(-.2, .2), rd.uniform(-.2, .2), 3.05), .62))
        size = .072
    parts = []
    bend = .55 if kind == "twisted" else .1
    trunk = [(0, 0, -.25), (0, 0, .05), (bend * .5, 0, H * .35), (-bend * .45, bend * .3, H * .75), (blobs[0][0][0] * .5, 0, H * 1.25)]
    parts.append((tube("tr", trunk, [base * 1.7, base * 1.15, base * .85, base * .7, base * .45], bark, seg=16, smooth_n=6), Matrix()))
    if kind != "sapling":
        for i in range(6 if kind == "old" else 5):        # flared roots
            a = TAU * i / (6 if kind == "old" else 5) + rd.uniform(-.25, .25)
            L = base * rd.uniform(2.3, 3.2)
            c, s = math.cos(a), math.sin(a)
            parts.append((tube("rt", [(c * base * .5, s * base * .5, base * 1.3), (c * base * 1.2, s * base * 1.2, base * .35), (c * L, s * L, -.12)],
                               [base * .5, base * .36, base * .1], bark, seg=10, smooth_n=5), Matrix()))
        for c, r in blobs[1:]:                            # branches into each leaf mass
            z = H * rd.uniform(.7, 1.0)
            parts.append((tube("br", [(0, 0, z), (c[0] * .45, c[1] * .45, z + (c[2] - z) * .4), (c[0] * .9, c[1] * .9, c[2] - r * .2)],
                               [base * .5, base * .3, base * .13], bark, seg=9, smooth_n=5), Matrix()))
    tr = join("trunk", parts)
    tr.polygons.foreach_set("use_smooth", [True] * len(tr.polygons))
    cr = leaf_cloud("crown", blobs, pal, leaves, size, seed)
    cm = mat("core_" + pal, PAL[pal][0], rough=1.)
    core = join("core", [(ball("b", r * .86, cm, sub=3, disp=.12, seed=i), T(*c)) for i, (c, r) in enumerate(blobs)])
    core.polygons.foreach_set("use_smooth", [True] * len(core.polygons))
    fruit = []
    k = 0
    while len(fruit) < 90 and k < 4000:                   # hang points on the visible outside of the crown
        k += 1
        c, r = blobs[rd.randrange(len(blobs))]
        d = Vector((rd.gauss(0, 1), rd.gauss(0, 1) - .55, rd.gauss(0, .7) - .1)).normalized()
        p = Vector(c) + d * (r * 1.04 + .10)
        if any((p - Vector(c2)).length < r2 for c2, r2 in blobs if c2 != c):
            continue
        if any((p - q).length < (.34 if kind != "old" else .42) for q, _ in fruit):
            continue
        fruit.append((p, math.atan2(d.y, d.x) + math.pi / 2))
    _tree[key] = (tr, cr, core, fruit)
    return _tree[key]


class Tree:
    """root (empty) > sway (empty, bends around the base) > trunk + crown + fruit. fruit coins grow with grow(i, s)."""

    def __init__(self, loc=(0, 0, 0), s=1., kind="round", pal="green", seed=1, fruit=0, r=.17, yaw=0., parent=None, leaves=12000, fkind="gold"):
        self.root = empty(parent, loc, (0, 0, yaw), s)
        self.sway = empty(self.root)
        tr, cr, core, pts = tree_mesh(kind, pal, seed, leaves)
        self.trunk = obj(tr, self.sway)
        self.crown = empty(self.sway)
        self.leaves = obj(cr, self.crown)
        self.core = obj(core, self.crown)
        self.pts, self.r, self.yaw = pts, r, yaw
        self.fruit = []
        for i in range(min(fruit, len(pts))):
            p, a = pts[i]
            self.fruit.append(coin(self.sway, p, (math.pi / 2, 0, a), r, fkind))
        self.fr0 = [f.matrix_basis.copy() for f in self.fruit]
        self.phase = seed * 1.7

    def grow(self, i, s):
        self.fruit[i].scale = (max(1e-4, self.r * s),) * 3

    def breathe(self, t, amp=.012, lean=(0, 0)):
        """Gentle wind: bend around the root and swing each coin a little."""
        a = math.sin(t * 1.3 + self.phase)
        b = math.sin(t * 1.9 + self.phase * 2)
        self.sway.rotation_euler = (lean[0] + amp * b, lean[1] + amp * a, 0)
        for i, f in enumerate(self.fruit):
            f.rotation_euler = (math.pi / 2, amp * 12 * math.sin(t * 2.3 + i * 1.3 + self.phase), self.pts[i][1] + amp * 9 * math.sin(t * 1.1 + i))


# ---------- ground / sky ----------
def height(x, y, amp=1.):
    return amp * (.55 * noise.noise(Vector((x * .07, y * .07, 1.3))) + .16 * noise.noise(Vector((x * .19, y * .19, 7.7))))


class Ground:
    """Rolling meadow. flat: radius around the origin kept level. path: [(x, y), ...] a sand path of half width pw."""

    def __init__(self, size=60, amp=2.4, flat=5., path=None, pw=.55, col=("#79b347", "#a9cf5d"), grass=2600, near=(0, -2), seed=3, grass_r=15,
                 flowers=140, res=150, keep=None, far=1.):
        self.amp, self.flat, self.path, self.pw, self.far = amp, flat, path or [], pw, far
        V, F, C = [], [], []
        a, b = lin(col[0]), lin(col[1])
        p1, p2 = lin("#dcb983"), lin("#cda46a")
        for j in range(res + 1):
            for i in range(res + 1):
                u, v = i / res * 2 - 1, j / res * 2 - 1
                x, y = size * u * abs(u) ** .6, size * v * abs(v) ** .6     # denser near the middle
                V.append((x, y, self.z(x, y)))
                g = mix(a, b, .5 + .5 * noise.noise(Vector((x * .35, y * .35, 4))))
                d = self.dpath(x, y) + .10 * noise.noise(Vector((x * 2, y * 2, 0)))
                if d < pw + .12:
                    g = mix(mix(p1, p2, .5 + .5 * noise.noise(Vector((x * 3, y * 3, 9)))), g, max(0., min(1., (d - pw + .08) / .2)))
                C.append(g)
        for j in range(res):
            for i in range(res):
                q = j * (res + 1) + i
                F.append((q, q + 1, q + res + 2, q + res + 1))
        self.ob = obj(mesh("ground", V, F, mat("ground", attr=True, rough=.95, bump=.35, bscale=7), cols=C))
        rd = random.Random(seed)
        tufts = [self._tuft(random.Random(100 + i), col) for i in range(5)]
        V, F, C, n = [], [], [], 0
        while n < grass:
            r, an = grass_r * rd.random() ** .62, rd.uniform(0, TAU)
            x, y = near[0] + r * math.cos(an), near[1] + r * math.sin(an)
            n += 1
            if self.dpath(x, y) < pw + .1 or (keep and not keep(x, y)):
                continue
            tv, tf, tc = tufts[rd.randrange(5)]
            mx = T(x, y, self.z(x, y) - .02, rd.uniform(-.1, .1), rd.uniform(-.1, .1), rd.uniform(0, 6), rd.uniform(.7, 1.35))
            q = len(V)
            V += [mx @ Vector(v) for v in tv]
            F += [tuple(i + q for i in f) for f in tf]
            C += tc
        if V:
            obj(mesh("grass", V, F, mat("grass", attr=True, rough=.6, trans=.3), cols=C, normals=[(0, 0, 1)] * len(V)))
        fl = [flower_mesh(c) for c in ("#ffffff", "#ffd84a", "#ff8fa8", "#b58cf0")]
        for _ in range(flowers):
            r, an = grass_r * .8 * rd.random() ** .6, rd.uniform(0, TAU)
            x, y = near[0] + r * math.cos(an), near[1] + r * math.sin(an)
            if self.dpath(x, y) < pw + .15 or (keep and not keep(x, y)):
                continue
            obj(fl[rd.randrange(4)], None, (x, y, self.z(x, y)), (rd.uniform(-.2, .2), rd.uniform(-.2, .2), rd.uniform(0, 6)), rd.uniform(.7, 1.2))

    def z(self, x, y):
        d = math.hypot(x, y)
        k = max(0., min(1., (d - self.flat) / 9))
        k = k * k * (3 - 2 * k)
        return height(x, y, self.amp) * k + .10 * max(0, d - 16) * self.far * (.6 + noise.noise(Vector((x * .045, y * .045, 3))))

    def dpath(self, x, y):
        best = 9e9
        for (ax, ay), (bx, by) in zip(self.path, self.path[1:]):
            dx, dy = bx - ax, by - ay
            t = max(0., min(1., ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
            best = min(best, math.hypot(x - ax - t * dx, y - ay - t * dy))
        return best

    @staticmethod
    def _tuft(rd, col):
        V, F, C = [], [], []
        a, b = lin(col[0]), lin(col[1])
        for _ in range(26):
            r, an = .17 * rd.random() ** .5, rd.uniform(0, TAU)
            x, y = r * math.cos(an), r * math.sin(an)
            h, w = rd.uniform(.09, .21), rd.uniform(.010, .017)
            lx, ly = rd.gauss(0, .05) + x * .35, rd.gauss(0, .05) + y * .35
            f = rd.uniform(0, TAU)
            cx, cy = w * math.cos(f), w * math.sin(f)
            q = len(V)
            V += [(x - cx, y - cy, 0), (x + cx, y + cy, 0), (x + lx * .4 + cx * .7, y + ly * .4 + cy * .7, h * .6),
                  (x + lx * .4 - cx * .7, y + ly * .4 - cy * .7, h * .6), (x + lx, y + ly, h)]
            F += [(q, q + 1, q + 2, q + 3), (q + 3, q + 2, q + 4)]
            c0, c1 = mix(a, b, rd.random() * .5), mix(b, lin("#e6ee8a"), rd.random() * .55)
            C += [c0, c0, mix(c0, c1, .6), mix(c0, c1, .6), c1]
        return V, F, C


_fl = {}


def flower_mesh(col):
    if col in _fl:
        return _fl[col]
    pet, st, ce = mat("petal" + col, col, rough=.6, trans=.3), M("sprout"), mat("fcentre", "#ffb52e", rough=.7)
    parts = [(tube("s", [(0, 0, 0), (.01, 0, .13), (0, .01, .24)], .008, st, seg=6), Matrix())]
    for i in range(6):
        parts.append((ball("p", .038, pet, sub=2, squash=(1, .62, .25)), T(z=.245, rz=TAU * i / 6) @ T(x=.042, ry=-.25)))
    parts.append((ball("c", .024, ce, sub=2), T(z=.252)))
    _fl[col] = join("flower", parts)
    _fl[col].polygons.foreach_set("use_smooth", [True] * len(_fl[col].polygons))
    return _fl[col]


_cl = {}


def cloud(loc, s=1., seed=1, storm=False):
    key = (seed % 4, storm)
    if key not in _cl:
        rd = random.Random(seed % 4 + 50)
        m = M("storm" if storm else "cloud")
        ps = [(ball("c", 1., m, sub=4, squash=(1, .8, .78), disp=.10, freq=1.8, seed=1), Matrix())]
        for i in range(8):
            sgn = 1 if i % 2 else -1
            x = sgn * (.55 + .42 * (i // 2)) + rd.uniform(-.12, .12)
            r = max(.32, .85 - .13 * (i // 2) + rd.uniform(-.1, .1))
            ps.append((ball("c", r, m, sub=4, squash=(1, .85, .8), disp=.12, freq=1.8, seed=i + 2),
                       T(x, rd.uniform(-.35, .35), -.35 + r * .45 + rd.uniform(-.05, .05))))
        _cl[key] = join("cloud", ps)
        _cl[key].polygons.foreach_set("use_smooth", [True] * len(_cl[key].polygons))
    return obj(_cl[key], None, loc, (0, 0, 0), s)


SKIES = {   # zenith, horizon, below, world strength, sun colour, sun strength, elevation, azimuth
    "day": ("#3fa4ea", "#d8f1fb", "#dfeef0", 1.0, "#fff0d2", 4.6, 44, -38),
    "gold": ("#5fb0ea", "#ffe2b0", "#f3e3c4", 1.0, "#ffd79a", 5.2, 32, -42),
    "dawn": ("#9fb7e6", "#ffd6c4", "#e8c0a8", .8, "#ffc79a", 4.2, 18, 55),
    "storm": ("#5d6d8a", "#b9c4d2", "#9aa69f", 1.3, "#dbe6f7", 2.4, 52, -30),
    "eerie": ("#6a58ad", "#f3bfd2", "#b79ab8", 1.15, "#ffd3dc", 4.0, 34, -50),
}


def sky(kind="day", el=None, az=None):
    zen, hor, low, ws, sc, ss, e, a = SKIES[kind]
    e, a = el if el is not None else e, az if az is not None else a
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    N, L = w.node_tree.nodes, w.node_tree.links
    bg = next(n for n in N if n.type == "BACKGROUND")
    tc = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Generated"], sep.inputs[0])
    r = N.new("ShaderNodeValToRGB")
    mr = N.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = -1, 1
    L.new(sep.outputs["Z"], mr.inputs["Value"])
    L.new(mr.outputs[0], r.inputs[0])
    el_ = r.color_ramp.elements
    el_[0].position, el_[0].color = .47, lin(low)
    el_[1].position, el_[1].color = .635, lin(zen)
    m = el_.new(.505)
    m.color = lin(hor)
    L.new(r.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = ws
    s = bpy.data.lights.new("sun", "SUN")
    s.energy, s.angle, s.color = ss, math.radians(5), lin(sc)[:3]
    so = link(bpy.data.objects.new("sun", s))
    so.rotation_euler = (math.radians(90 - e), 0, math.radians(a))
    return so


def light(loc, target, size=3., power=300., col="#fff2dd"):
    d = bpy.data.lights.new("a", "AREA")
    d.size, d.energy, d.color = size, power, lin(col)[:3]
    o = link(bpy.data.objects.new("a", d), loc=loc)
    o.visible_glossy = False         # fills never show up as white patches on the coins
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


# ---------- the gardener ----------
class Gardener:
    """Toy figure, 1.55 high at scale 1: straw ngob hat, indigo mor-hom shirt, red pakama sash. Faces -y at yaw 0."""

    def __init__(self, loc=(0, 0, 0), yaw=0., s=1., parent=None, hat=True, shirt="#2c4f8f", hair="#2a1c16", sash="#d2322d", brow=None):
        self.root = empty(parent, loc, (0, 0, yaw), s)
        self.hip = empty(self.root, (0, 0, .42))
        sk, sh, pt, ey = M("skin"), mat("shirt" + shirt, shirt, rough=.85, bump=.25, bscale=40), M("denim"), M("eye")
        HR = mat("hair" + hair, hair, rough=.55)
        body = lathe("body", [(.0, -.06), (.17, -.05), (.235, .03), (.245, .14), (.225, .30), (.17, .42), (.09, .47), (0, .48)], sh)
        obj(body, self.hip)
        band = lathe("sash", [(.235, .02), (.262, .03), (.268, .07), (.262, .12), (.24, .13)], checks("pakama" + sash, sash, "#fff1e0", 16.), cap=False)
        obj(band, self.hip)
        obj(rbox("tail", (.09, .03, .2), checks("pakb" + sash, sash, "#fff1e0", 5.), .012), self.hip, (.15, -.22, -.03), (.12, .1, .2))
        for x in (-.05, .02, .09):                      # shirt ties
            pass
        obj(tube("plk", [(0, -.236, .14), (0, -.226, .30), (0, -.165, .425)], .012, mat("plk", "#dfe8f5", rough=.8), seg=8), self.hip)
        self.head = empty(self.hip, (0, 0, .50))
        obj(ball("head", .245, sk, sub=4, squash=(1, .95, .95)), self.head, (0, 0, .2))
        obj(ball("ear", .05, sk, sub=2), self.head, (.235, .0, .18))
        obj(ball("ear", .05, sk, sub=2), self.head, (-.235, .0, .18))
        obj(ball("hair", .252, HR, sub=4, squash=(1, .95, .95)), self.head, (0, .035, .235))
        self.eyes = [obj(ball("eye", .031, ey, sub=3, squash=(.85, .55, 1.25)), self.head, (x, -.222, .19)) for x in (-.085, .085)]
        gl = mat("glint", "#ffffff", rough=.2, emit=1.2)
        for e in self.eyes:
            obj(ball("gl", .009, gl, sub=2), e, (.010, -.016, .016))
        for x in (-.135, .135):
            obj(ball("bl", .038, M("blush"), sub=3, squash=(1, .3, .62)), self.head, (x, -.196, .115), (0, 0, x * 2.4))
        obj(ball("nose", .02, sk, sub=2), self.head, (0, -.240, .135))
        mo = mat("mouth", "#7a2b22", rough=.6)
        arc = lambda k: [(.055 * math.cos(a), -.004 * abs(math.cos(a)), .04 * k * math.sin(a)) for a in [math.pi + math.pi * i / 10 for i in range(11)]]  # noqa: E731
        self.smile = obj(tube("sm", arc(1), .008, mo, seg=8), self.head, (0, -.228, .10))
        self.frown = obj(tube("fr", arc(-1), .008, mo, seg=8), self.head, (0, -.224, .062))
        self.oh = obj(ball("oh", .026, mo, sub=3, squash=(.8, .4, 1.1)), self.head, (0, -.226, .075))
        br = HR
        self.brows = [obj(tube("brow", [(-.032, 0, 0), (0, -.006, .008), (.032, 0, 0)], .008, br, seg=6), self.head, (x, -.226, .262)) for x in (-.085, .085)]
        if hat:
            h = lathe("ngob", [(.435, .0), (.44, .012), (.36, .085), (.25, .175), (.155, .235), (.13, .27), (.10, .285), (0, .29),
                               ], M("straw"), cap=False, seg=64)
            self.hat = obj(h, self.head, (0, .01, .275), (-.10, 0, 0))
            rings = [obj(tube("rg", [(R * math.cos(TAU * i / 40), R * math.sin(TAU * i / 40), z) for i in range(41)], .009, mat("strawd", "#b98a3e", rough=.8), seg=6), self.hat)
                     for R, z in ((.436, .006), (.31, .132), (.20, .212))]
            del rings
        self.legs = []
        for x in (-.105, .105):
            lg = empty(self.root, (x, 0, .42))
            obj(lathe("leg", [(.075, -.30), (.085, -.24), (.105, -.05), (.10, .03), (0, .06)], pt), lg)
            obj(ball("boot", .098, mat("boot", "#e8a92f", rough=.35, coat=.5), sub=3, squash=(.82, 1.35, .72)), lg, (0, -.04, -.352))
            self.legs.append(lg)
        self.arms = []
        for sx in (-1, 1):
            c = bpy.data.curves.new("arm", "CURVE")
            c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = "3D", .062, 4, True
            sp = c.splines.new("BEZIER")
            sp.bezier_points.add(2)
            for b in sp.bezier_points:
                b.handle_left_type = b.handle_right_type = "AUTO"
            sp.bezier_points[0].radius, sp.bezier_points[1].radius, sp.bezier_points[2].radius = 1.1, .95, .85
            c.materials.append(sh)
            o = link(bpy.data.objects.new("arm", c), self.hip)
            hand = obj(ball("hand", .064, sk, sub=3), self.hip)
            self.arms.append((sx, o, hand))
        self.pose()

    def pose(self, L=(-.34, -.05, .02), R=(.34, -.05, .02), lean=0., tilt=(0, 0, 0), look=0., bob=0., walk=None, mood="happy", blink=0., brow=0.):
        """L/R: hand targets in body space (hip origin; -y is forward). walk: phase in cycles."""
        lp = 0.
        if walk is not None:
            a = math.sin(walk * TAU)
            self.legs[0].rotation_euler, self.legs[1].rotation_euler = (a * .6, 0, 0), (-a * .6, 0, 0)
            lp = abs(math.cos(walk * TAU)) * .045
            tilt = (tilt[0], tilt[1] + .05 * a, tilt[2])
        else:
            for lg in self.legs:
                lg.rotation_euler = (0, 0, 0)
        self.hip.location = (0, 0, .42 + bob + lp)
        self.hip.rotation_euler = (lean, 0, 0)
        self.head.rotation_euler = (tilt[0], tilt[1], tilt[2] + look)
        for (sx, o, hand), tg in zip(self.arms, (L, R)):
            s0, tg = Vector((sx * .185, 0, .375)), Vector(tg)
            d = tg - s0
            if d.length > .50:
                tg = s0 + d.normalized() * .50
                d = tg - s0
            sag = math.sqrt(max(0., .25 ** 2 - (d.length / 2) ** 2)) if d.length < .5 else 0
            mid = (s0 + tg) / 2 + Vector((sx * .75, .25, -.6)).normalized() * sag
            for b, p in zip(o.data.splines[0].bezier_points, (s0, mid, tg)):
                b.co = p
            hand.location = tg
        self.smile.hide_render = mood != "happy"
        self.frown.hide_render = mood != "sad"
        self.oh.hide_render = mood != "oh"
        for e in self.eyes:
            e.scale = (1, 1, max(.12, 1 - blink))
        for i, b in enumerate(self.brows):
            k = (1 if i else -1) * (-.35 if mood == "sad" else 0)
            b.rotation_euler = (0, -k, 0)
            b.location.z = .262 + brow + (.02 if mood == "oh" else 0)


def blink_at(t, seed=0):
    """0..1 eyelid close: a quick blink every ~3 s."""
    p = (t + seed * 1.37) % 3.1
    return max(0., 1 - abs(p - .12) / .1) if p < .24 else 0.


# ---------- props ----------
def basket(parent=None, loc=(0, 0, 0), s=1., n=0, seed=1):
    """Woven basket, .42 radius; n coins heaped inside. Returns (root, coins)."""
    root = empty(parent, loc, (0, 0, 0), s)
    st, dk = M("straw"), mat("strawd", "#b98a3e", rough=.8)
    obj(lathe("bk", [(.0, .02), (.28, .02), (.31, .05), (.39, .30), (.42, .36), (.40, .37), (.36, .30), (.28, .07), (0, .06)], st, cap=False), root)
    for z, r in ((.06, .325), (.14, .35), (.22, .375), (.30, .40), (.36, .425)):
        obj(tube("hoop", [(r * math.cos(TAU * i / 48), r * math.sin(TAU * i / 48), z + .006 * math.sin(i * math.pi)) for i in range(49)], .018, dk, seg=8), root)
    for i in range(20):
        a = TAU * i / 20
        obj(tube("rib", [(.315 * math.cos(a), .315 * math.sin(a), .03), (.415 * math.cos(a), .415 * math.sin(a), .35)], .013, st, seg=6), root)
    rd = random.Random(seed)
    cs = []
    for i in range(n):
        u = i / max(1, n)
        rad = .30 * rd.random() ** .5 * (1 - .5 * u)
        a = i * 2.4
        cs.append(coin(root, (rad * math.cos(a), rad * math.sin(a), .16 + .34 * u * min(1, n / 30)), (rd.uniform(-.5, .5), rd.uniform(-.5, .5), rd.uniform(0, 6)), .115))
    return root, cs


def sign(txt, loc=(0, 0, 0), yaw=0., w=2.2, h=.8, size=.3, post=.9, parent=None, m="ink", sub=None, font="Kanit-Bold"):
    """Wooden board on two posts; the lettering is real 3D type."""
    root = empty(parent, loc, (0, 0, yaw))
    wd, dk = M("wood"), M("woodd")
    n = max(2, round(h / .34))
    for i in range(n):
        obj(rbox("plank", (w, .09, h / n - .02), wd, .025, warp=.012, seed=i), root, (0, 0, post + h * (i + .5) / n), (0, 0, 0))
    for x in (-w * .36, w * .36):
        obj(rbox("post", (.11, .11, post + h + .16), dk, .025), root, (x, .09, (post + h + .16) / 2 - .1))
    z = post + h / 2 - size * .33
    if sub:
        K.text(sub, size * .52, M(m), "Kanit-Medium", depth=.1, bevel=.012, parent=root, loc=(0, -.06, post + h * .16))
        z = post + h * .47
    t = K.text(txt, size, M(m), font, depth=.05, bevel=.010, parent=root, loc=(0, -.052, z))
    if t["wid"] > w * .9:
        t.scale = (w * .9 / t["wid"],) * 3
    return root


def fence(p0, p1, g, h=.62, gap=.55, parent=None):
    """White picket fence from p0 to p1 on ground g."""
    a, b = Vector(p0), Vector(p1)
    n = max(1, round((b - a).length / .2))
    wm = mat("fence", "#fffaf0", rough=.6, vary=.04)
    me = _tree.get("picket")
    if me is None:
        bm_v = [(-.06, -.018, 0), (.06, -.018, 0), (.06, -.018, h - .08), (0, -.018, h), (-.06, -.018, h - .08)]
        V = bm_v + [(x, .018, z) for x, _, z in bm_v]
        F = [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(i, i + 5, (i + 1) % 5 + 5, (i + 1) % 5) for i in range(5)]
        me = _tree["picket"] = mesh("picket", V, F, wm, smooth=False)
    yaw = math.atan2(b.y - a.y, b.x - a.x)
    for i in range(n + 1):
        p = a.lerp(b, i / n)
        obj(me, parent, (p.x, p.y, g.z(p.x, p.y) - .03 if g else 0), (0, 0, yaw), 1)
    m_ = (a + b) / 2
    for z in (.2, .43):
        obj(rbox("rail", ((b - a).length + .1, .03, .07), wm, .008), parent, (m_.x, m_.y, (g.z(m_.x, m_.y) if g else 0) + z), (0, 0, yaw)).location += Vector((-math.sin(yaw), math.cos(yaw), 0)) * .03


def stones(n, r0, r1, g, seed=5, s=(.05, .22), centre=(0, 0), avoid=None):
    rd = random.Random(seed)
    ms = [ball("st", 1, M("stone"), sub=3, squash=(1, .85, .6), disp=.35, freq=1.1, seed=i) for i in range(4)]
    for _ in range(n):
        r, a = rd.uniform(r0, r1), rd.uniform(0, TAU)
        x, y = centre[0] + r * math.cos(a), centre[1] + r * math.sin(a)
        if avoid and avoid(x, y):
            continue
        q = rd.uniform(*s)
        obj(ms[rd.randrange(4)], None, (x, y, g.z(x, y) + q * .2), (rd.uniform(-.2, .2), rd.uniform(-.2, .2), rd.uniform(0, 6)), q)


def house(loc=(0, 0, 0), yaw=0., s=1.):
    """Little farmhouse with a red roof."""
    root = empty(None, loc, (0, 0, yaw), s)
    wall, roof, dk = mat("wall", "#fff3dc", rough=.8), mat("roof", "#d9573f", rough=.7, vary=.08), M("woodd")
    obj(rbox("w", (2.4, 1.9, 1.5), wall, .05), root, (0, 0, .75))
    V = [(-1.2, -.95, 1.5), (1.2, -.95, 1.5), (0, -.95, 2.45), (-1.2, .95, 1.5), (1.2, .95, 1.5), (0, .95, 2.45)]
    obj(mesh("gab", V, [(0, 1, 2), (4, 3, 5), (0, 2, 5, 3), (1, 4, 5, 2)], wall, smooth=False), root)
    sl = math.atan2(.95, 1.2)
    for sx in (-1, 1):
        for r in range(6):
            for c in range(9):
                d = .13 + r * .285
                obj(rbox("tile", (.34, .27, .05), roof, .02), root,
                    (sx * (1.42 - d * math.cos(sl)), -1.12 + c * .28, 1.36 + d * math.sin(sl) + .06), (0, sx * sl, 0))
    obj(rbox("door", (.5, .08, .9), mat("door", "#2f8f86", rough=.5), .03), root, (.45, -.96, .47))
    obj(ball("knob", .035, M("gold"), sub=2), root, (.6, -1.02, .47))
    win = mat("win", "#ffe9a8", rough=.2, emit=.8)
    obj(rbox("wn", (.55, .06, .5), win, .02), root, (-.5, -.96, .85))
    for q in ((0, 0, .55, .05), (0, .26, .62, .06), (0, -.26, .62, .06)):
        obj(rbox("fr", (q[2], .1, q[3]), M("white"), .01), root, (-.5 + q[0], -.97, .85 + q[1]))
    for x in (-.3, 0, .3):
        obj(rbox("fv", (.05, .1, .55), M("white"), .01), root, (-.5 + x, -.97, .85))
    obj(rbox("ch", (.3, .3, .8), mat("brick", "#c98a6a", rough=.9), .03), root, (-.65, .3, 2.35))
    return root


def watering_can(parent=None, loc=(0, 0, 0), rot=(0, 0, 0), s=1.):
    root = empty(parent, loc, rot, s)
    m = mat("can", "#2aa198", rough=.3, coat=.6)
    obj(lathe("cn", [(0, 0), (.15, 0), (.165, .02), (.15, .26), (.14, .28), (.12, .27), (.12, .2)], m), root)
    obj(tube("sp", [(0, -.12, .06), (0, -.26, .14), (0, -.38, .32)], [.045, .032, .026], m, seg=12, smooth_n=5), root)
    obj(lathe("rose", [(.03, 0), (.07, .05), (.07, .06), (0, .065)], m), root, (0, -.37, .305), (.75, 0, 0))
    obj(tube("hd", [(0, .13, .05), (0, .27, .14), (0, .2, .34), (0, .0, .38), (0, -.1, .27)], .017, m, seg=10, smooth_n=6), root)
    return root


# ---------- camera / render ----------
def camera(lens=50):
    c = bpy.data.cameras.new("cam")
    c.lens, c.sensor_width, c.clip_end = lens * .82, 36, 400
    o = link(bpy.data.objects.new("cam", c))
    bpy.context.scene.camera = o
    return o


def aim(cam, pos, tgt, focus=None, f=None, roll=0.):
    pos, tgt = Vector(pos), Vector(tgt)
    cam.location = pos
    q = (tgt - pos).to_track_quat("-Z", "Y").to_euler()
    q.rotate_axis("Z", roll)
    cam.rotation_euler = q
    cam.data.shift_y = -.045     # keeps the picture clear of the subtitle band
    cam.data.dof.use_dof = f is not None
    if f is not None:
        cam.data.dof.focus_distance = (Vector(focus if focus is not None else tgt) - pos).length
        cam.data.dof.aperture_fstop = f


def reset():
    """Empty file, fresh caches: call before each scene."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for d in (K._mats, _coin, _tree, _fl, _cl):
        d.clear()


def setup(w=1920, h=1080, spp=16, look="None", exposure=0.1, view="Khronos PBR Neutral"):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    cy = sc.cycles
    cy.device, cy.samples, cy.use_denoising, cy.denoiser = "CPU", spp, True, "OPENIMAGEDENOISE"
    cy.use_adaptive_sampling, cy.adaptive_threshold = True, .05
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces, cy.transparent_max_bounces = 4, 2, 2, 2, 4
    cy.use_light_tree = False
    cy.caustics_reflective = cy.caustics_refractive = False
    cy.sample_clamp_indirect = 4
    cy.seed = 7
    r = sc.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    r.use_persistent_data = True
    r.image_settings.file_format = "JPEG"
    r.image_settings.quality = 94
    vs = sc.view_settings
    vs.view_transform = view
    try:
        vs.look = look
    except TypeError:
        pass
    vs.exposure = exposure
    return sc
