"""Shared stage pieces for this episode: sticker type, price tags, meadow set-ups, product props."""
import math
import random

import bpy
from mathutils import Matrix, Vector

import garden as G
import kit as K
from film import arc, clamp, drop, ease, mixv, out, pop, scale  # noqa: F401
from garden import (Gardener, Ground, M, Tree, aim, ball, basket, blink_at, camera, checks, cloud, coin, empty, fence, house, join, lathe,  # noqa: F401
                    light, mat, mesh, obj, pile, rbox, sign, sky, stack, stones, T, TAU, tube, watering_can)

COL = {"gold": "#ffcb1f", "red": "#ee3b2c", "green": "#2ba84a", "ink": "#23303f", "white": "#ffffff", "purple": "#8a3fb0", "blue": "#2f7fd8", "cream": "#fff4dc"}


def big(txt, size=.5, col="gold", loc=(0, 0, 0), yaw=0., parent=None, back=None, font="Kanit-Bold", maxw=6.2, rim=.085):
    """Sticker lettering: coloured face on a thick rounded edge. Baseline centre at loc; shrinks to maxw. Animate with scale(big, pop(...))."""
    root = empty(parent, loc, (0, 0, yaw))
    back = back or ("#ffffff" if col not in ("white", "cream", "gold") else "#6b3d12" if col == "gold" else "#27405a")
    fm = mat("tx" + col, COL.get(col, col), rough=.35, coat=.5, emit={"gold": .22, "white": .5, "cream": .5}.get(col, .2), ecol={"gold": "#ffc400"}.get(col))
    bm = mat("tb" + back, back, rough=.5, emit=.25 if back == "#ffffff" else 0)
    probe = K.text(txt, size, fm, font, depth=.16, bevel=.012, parent=root, loc=(0, -.10 * size, 0))
    k = min(1., maxw / max(.01, probe["wid"]))
    K.text(txt, size, bm, font, depth=.12, bevel=.012, parent=root, loc=(0, .02 * size, 0))
    K.text(txt, size, bm, font, parent=root, loc=(0, .03 * size, 0), rim=rim)
    if k < 1:
        for o in root.children:
            o.scale = (k,) * 3
    root["wid"] = probe["wid"] * k
    return root


def tag(txt, loc, size=.26, yaw=0., col="ink", bg="#fffaf0", parent=None):
    """Swing price tag: a rounded card with type on it."""
    root = empty(parent, loc, (0, 0, yaw))
    t = K.text(txt, size, mat("tg" + col, COL.get(col, col), rough=.5), "Kanit-Bold", depth=.05, bevel=.008, parent=root, loc=(0, -.05, -size * .34))
    w = t["wid"] + size * .9
    obj(rbox("card", (w, .05, size * 1.75), mat("card" + bg, bg, rough=.6, emit=.08), .024, 4), root)
    obj(tube("str", [(0, 0, size * .85), (0, 0, size * 1.6)], .012, M("woodd"), seg=6), root)
    root["wid"] = w
    return root


def meadow(kind="gold", path=None, trees=True, clouds=True, hs=None, seed=3, flat=6., grass=2600, el=None, az=None, near=(0, -2), avoid=2.6, fruit=12, col=None,
           pals=("green", "deep", "olive", "green"), far=1., flowers=140, keep=None, back=6.):
    g = Ground(path=path, flat=flat, seed=seed, grass=grass, near=near, flowers=flowers, far=far, keep=keep, **({"col": col} if col else {}))
    s = sky(kind, el, az)
    light((-5, -11, 6.5), (0, 0, 1.2), 7., 420, "#fff3e2")
    if trees:
        rd = random.Random(seed * 11)
        spots = [(-7.5, back + .5), (-4.6, back + 4.5), (-1.6, back + 7), (2.4, back + 6), (5.6, back + 3), (8.8, back), (-11, back + 5), (12, back + 5), (-9.5, back + 10), (0.5, back + 12), (8, back + 10), (-15, back + 9), (16, back + 9)]
        for i, (x, y) in enumerate(spots):
            x, y = x + rd.uniform(-.6, .6), y + rd.uniform(-.6, .6)
            Tree((x, y, g.z(x, y) - .05), rd.uniform(1., 1.4), seed=3 + i % 3, pal=pals[i % len(pals)], fruit=fruit, r=.16, yaw=rd.uniform(0, 6))
    if clouds:
        for x, y, z, q, k in ((-13, 32, 11, 2.1, 1), (4, 38, 14.5, 2.7, 2), (17, 32, 10, 1.9, 3), (-25, 40, 15, 2.8, 4)):
            cloud((x, y, z), q, k, storm=kind == "storm")
    if hs:
        house((hs[0], hs[1], g.z(hs[0], hs[1]) - .05), hs[2], 1.15)
    stones(26, 2.5, 10, g, seed=seed, avoid=lambda x, y: g.dpath(x, y) < .8 or math.hypot(x, y + 1) < avoid)
    return g, s


def slate(w=16, d=9, col="#8fc95a", sky_kind="day", **kw):
    """A calm stage for counting shots: short lawn, few distractions, trees far back."""
    return meadow(sky_kind, grass=kw.pop("grass", 1500), flowers=kw.pop("flowers", 60), back=kw.pop("back", 9.), **kw)


class Rain:
    """Coins that keep falling from a crown: n coins on staggered loops."""

    def __init__(self, n, area, z0, z1=.06, r=.2, seed=1, period=2.6, kind="gold", centre=(0, 0)):
        rd = random.Random(seed)
        self.c = []
        for i in range(n):
            a, q = rd.uniform(0, TAU), rd.random() ** .5
            self.c.append((coin(None, (0, 0, -9), (0, 0, 0), r, kind), centre[0] + area[0] * q * math.cos(a), centre[1] + area[1] * q * math.sin(a),
                           z0 + rd.uniform(-.8, .8), rd.uniform(0, period), rd.uniform(-5, 5), rd.uniform(-5, 5)))
        self.z1, self.p, self.r = z1, period, r

    def at(self, t, on=0., off=1e9):
        for o, x, y, z0, ph, w1, w2 in self.c:
            u = (t + ph) % self.p
            b = t - u
            if b < on or b > off:
                o.location = (x, y, -9)
                continue
            z = drop(u, 0, z0, self.z1)
            fl = z <= self.z1 + .002
            o.location = (x, y, z)
            o.rotation_euler = (0, 0, w1) if fl else (w1 * u, w2 * u, w1)
            k = clamp((self.p - u) / .25)
            scale(o, self.r * k)


def flown(cs, t, t0, gap, d, src, dst, h=1.2, seed=1, spin=6., keep=True):
    """Coins cs fly one after another from src(i) to dst(i)."""
    for i, c in enumerate(cs):
        a = t0 + i * gap
        if t < a and not keep:
            c.location = (0, 0, -9)
            continue
        x = clamp((t - a) / d)
        c.location = arc(t, a, d, src(i), dst(i), h)
        c.rotation_euler = (spin * x * (1 - x) * 2, spin * .7 * x * (1 - x) * 2, i * 1.3)


# ---------- props (generic, no logos) ----------
def pill_bottle(loc, s=1., yaw=0., parent=None):
    r = empty(parent, loc, (0, 0, yaw), s)
    obj(lathe("pb", [(.0, 0), (.3, 0), (.33, .03), (.33, .72), (.27, .82), (.27, .86)], mat("amber", "#f08a24", rough=.15, coat=.8, sss=.2)), r)
    obj(lathe("pc", [(.31, .84), (.33, .86), (.33, 1.06), (.31, 1.09), (0, 1.09)], M("white")), r)
    obj(lathe("pl", [(.336, .16), (.336, .6)], M("paper"), cap=False), r)
    obj(rbox("x1", (.2, .03, .07), M("red"), .015), r, (0, -.335, .38))
    obj(rbox("x2", (.07, .03, .2), M("red"), .015), r, (0, -.335, .38))
    return r


def cola(loc, s=1., yaw=0., parent=None):
    r = empty(parent, loc, (0, 0, yaw), s)
    obj(lathe("cb", [(0, 0), (.17, 0), (.2, .03), (.2, .18), (.165, .34), (.2, .52), (.19, .66), (.1, .86), (.075, .98), (.075, 1.04)],
              mat("cola", "#4a1a10", rough=.06, coat=1.)), r)
    obj(lathe("cl", [(.178, .36), (.196, .44), (.2035, .52), (.2, .58)], M("red"), cap=False), r)
    obj(lathe("cc", [(.088, 1.03), (.092, 1.05), (.086, 1.1), (0, 1.105)], M("red")), r)
    return r


def detergent(loc, s=1., yaw=0., parent=None):
    r = empty(parent, loc, (0, 0, yaw), s)
    m = mat("dtg", "#ff7a2f", rough=.3, coat=.6)
    obj(rbox("db", (.62, .34, .78), m, .12, 5), r, (0, 0, .39))
    obj(tube("dh", [(.2, 0, .74), (.36, 0, .66), (.38, 0, .42), (.27, 0, .3)], .05, m, smooth_n=5), r)
    obj(lathe("dc", [(.13, .0), (.14, .02), (.13, .2), (0, .2)], M("blue")), r, (-.1, 0, .76))
    obj(ball("dl", .2, mat("yl", "#ffe14a", rough=.4), squash=(1, .12, .8)), r, (-.04, -.17, .4))
    return r


def diapers(loc, s=1., yaw=0., parent=None):
    r = empty(parent, loc, (0, 0, yaw), s)
    obj(rbox("dp", (.95, .42, .62), mat("dpk", "#33b8b0", rough=.35, coat=.4), .1, 5), r, (0, 0, .31))
    w = M("white")
    obj(rbox("dd", (.44, .06, .3), w, .1, 5), r, (0, -.21, .33))
    for x in (-.1, .1):
        obj(ball("dy", .025, M("ink"), sub=2), r, (x * .8, -.25, .36))
    obj(tube("sm", [(-.05, -.25, .29), (0, -.25, .265), (.05, -.25, .29)], .01, M("ink"), smooth_n=4), r)
    return r


def razor(loc, s=1., yaw=0., parent=None):
    r = empty(parent, loc, (.0, .28, yaw), s)
    obj(tube("rh", [(0, 0, 0), (.02, 0, .35), (-.02, -.04, .75)], [.06, .05, .035], M("blue"), smooth_n=5), r)
    obj(rbox("rb", (.36, .09, .14), M("steel"), .03), r, (-.02, -.07, .82))
    for i in range(3):
        obj(rbox("bl", (.31, .02, .015), M("white"), .004), r, (-.02, -.12, .78 + i * .035))
    return r


def toothbrush(loc, s=1., yaw=0., parent=None, rot=None):
    r = empty(parent, loc, rot or (0, .2, yaw), s)
    obj(tube("tb", [(0, 0, 0), (0, 0, .4), (.02, 0, .7), (0, 0, 1.0)], [.05, .045, .028, .05], M("teal"), smooth_n=5), r)
    for i in range(5):
        obj(rbox("br", (.07, .1, .035), M("white") if i % 2 else M("blue"), .01), r, (0, -.07, .84 + i * .042))
    return r


def armchair(loc, s=1., yaw=0., parent=None):
    r = empty(parent, loc, (0, 0, yaw), s)
    m, w = mat("leather", "#a8452f", rough=.45, coat=.3, bump=.15, bscale=20), M("woodd")
    obj(rbox("se", (.9, .8, .26), m, .1, 5), r, (0, 0, .42))
    obj(rbox("bk", (.95, .24, .95), m, .11, 5), r, (0, .38, .8), (-.14, 0, 0))
    for x in (-.52, .52):
        obj(rbox("ar", (.22, .85, .5), m, .1, 5), r, (x, 0, .52))
        for y in (-.32, .32):
            obj(lathe("lg", [(.03, 0), (.05, .22), (.05, .26)], w), r, (x * .9, y, 0))
    for i in range(6):
        obj(ball("st", .022, M("gold"), sub=2), r, (-.3 + i * .12, .235, 1.1))
    return r


def crown(loc, s=1., parent=None):
    r = empty(parent, loc, (0, 0, 0), s)
    n = 60
    V, F = [], []
    for j, rr in ((0, .5), (1, .54)):
        for i in range(n):
            a = TAU * i / n
            zt = .2 + .26 * abs(math.sin(a * 3)) ** 1.6
            V.append((rr * math.cos(a), rr * math.sin(a), 0 if j == 0 else zt))
    for i in range(n):
        F.append((i, (i + 1) % n, n + (i + 1) % n, n + i))
    o = obj(mesh("crw", V, F, M("gold")), r)
    md = o.modifiers.new("s", "SOLIDIFY")
    md.thickness = .06
    for i in range(6):
        a = TAU * (i + .5) / 6
        obj(ball("cj", .065, (M("red"), M("blue"))[i % 2], sub=3), r, (.56 * math.cos(a), .56 * math.sin(a), .5))
        obj(ball("cj2", .05, M("teal"), sub=3), r, (.56 * math.cos(a + .52), .56 * math.sin(a + .52), .1))
    return r


def gate(loc=(0, 0, 0), w=2.6, h=2.5, title=None, parent=None, size=.36):
    """Garden gate with an arch board; returns (root, left leaf, right leaf): rotate leaves around z to open."""
    r = empty(parent, loc)
    wd, dk, wh = M("wood"), M("woodd"), mat("fence", "#fffaf0", rough=.6, vary=.04)
    for x in (-w / 2, w / 2):
        obj(rbox("gp", (.26, .26, h), dk, .05), r, (x, 0, h / 2))
        if not title:
            obj(ball("gb", .19, M("gold"), sub=3), r, (x, 0, h + .13))
    if title:
        t = K.text(title, size, mat("txcream", COL["cream"], rough=.4, emit=.2), "Kanit-Black", depth=.14, bevel=.016, parent=r, loc=(0, -.12, h - .02 + .31 - size * .34))
        W = max(w + .7, t["wid"] + .5)
        obj(rbox("gs", (W, .14, .72), mat("board", "#7c3f1d", rough=.6, coat=.2, bump=.3, bscale=4, stretch=(1, 9, 9)), .06), r, (0, 0, h + .29))
        obj(rbox("gs2", (W + .12, .1, .84), wd, .07), r, (0, .05, h + .29))
    lv = []
    for sx in (-1, 1):
        p = empty(r, (sx * (w / 2 - .14), 0, 0))
        n, L = 6, w / 2 - .17
        for i in range(n):
            hh = 1.0 + .28 * math.sin(math.pi * .5 * (i + 1) / n)
            obj(rbox("gk", (L / n - .035, .06, hh), wh, .02), p, (-sx * L * (i + .5) / n, 0, hh / 2 + .08))
        for z in (.3, .85):
            obj(rbox("gr", (L, .05, .1), wh, .015), p, (-sx * L / 2, .05, z))
        lv.append(p)
    return r, lv[0], lv[1]


def umbrella(parent=None, loc=(0, 0, 0), s=1., col="#e2382e"):
    r = empty(parent, loc, (0, 0, 0), s)
    n, V, F = 48, [], []
    prof = [(0., .34), (.25, .315), (.5, .24), (.72, .12), (.86, -.02)]
    for q, z in prof:
        for i in range(n):
            a = TAU * i / n
            d = 1 - .07 * (q / .86) ** 2 * (1 - abs(math.sin(a * 4)))
            V.append((q * d * math.cos(a), q * d * math.sin(a), z + .05 * (q / .86) ** 2 * (1 - abs(math.sin(a * 4)))))
    for j in range(len(prof) - 1):
        for i in range(n):
            F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    me = mesh("umb", V, F, mat("um" + col, col, rough=.5, trans=.2))
    me.materials.append(M("paper"))
    for i, p in enumerate(me.polygons):
        p.material_index = (i % n) * 8 // n % 2
    obj(me, r, (0, 0, .9))
    obj(tube("us", [(0, 0, -.12), (0, 0, 1.3)], .02, M("woodd")), r)
    return r


def raindrops(n=420, area=(9, 7), top=7., seed=3, centre=(0, 1)):
    rd = random.Random(seed)
    me = tube("drop", [(0, 0, 0), (0, 0, .34)], [.006, .011], M("rain"), seg=5)
    ds = [(obj(me, None, (0, 0, -9), (0, .12, 0)), centre[0] + rd.uniform(-area[0], area[0]), centre[1] + rd.uniform(-area[1], area[1]), rd.uniform(0, top)) for _ in range(n)]

    def at(t, on=1.):
        for i, (o, x, y, z0) in enumerate(ds):
            if i / n > on:
                o.location = (0, 0, -9)
                continue
            z = (z0 - t * 11.) % top
            o.location = (x - z * .12, y, z)
    return at


def face(tree, s=1., z=.95, y=-.36, x=.04):
    """Sly jack-o'-lantern face on a trunk; returns eyes + mouth empties to scale open."""
    gl = mat("evil", "#ffe14d", rough=.4, emit=5.)
    out_ = []
    for sx in (-1, 1):
        e = empty(tree.sway, (x + sx * .13 * s, y, z))
        V = [(-.075, 0, .0), (0, -.02, -.045), (.08, 0, -.02), (.085 * 1, 0, .055 if sx < 0 else -.005), (-.08, 0, .055 if sx > 0 else -.005)]
        V = [(a * s, b * s, c * s) for a, b, c in V]
        obj(mesh("ey", V, [(0, 1, 2, 3, 4)], gl, smooth=False), e, (0, 0, 0))
        out_.append(e)
    m = empty(tree.sway, (x, y - .02, z - .2 * s))
    top = [(-.2 + .4 * i / 8, 0, (.05 if i % 2 else 0) + .10 * abs(i / 4 - 1) ** 2) for i in range(9)]
    bot = [(-.2 + .4 * i / 8, 0, -.075 + (.03 if i % 2 else 0) + .17 * abs(i / 4 - 1) ** 2) for i in range(9)]
    V = [(a * s, b * s, c * s) for a, b, c in top + bot]
    obj(mesh("mo", V, [(i, i + 1, i + 10, i + 9) for i in range(8)], gl, smooth=False), m)
    return out_ + [m]


def mushrooms(spots, g, s=1., glow=True):
    st = mat("mst", "#efe3d2", rough=.7)
    cp = mat("mcap", "#b03ad0", rough=.35, coat=.6, emit=.35 if glow else 0)
    sp = mat("mdot", "#ffe9ff", rough=.5, emit=.6)
    for i, (x, y, q) in enumerate(spots):
        r = empty(None, (x, y, g.z(x, y)), (0, 0, i * 1.1), q * s)
        obj(lathe("ms", [(.07, -.05), (.06, .1), (.05, .26)], st), r)
        obj(lathe("mc", [(.05, .22), (.2, .2), (.215, .235), (.17, .34), (.09, .40), (0, .42)], cp), r)
        for k in range(6):
            a = k * 1.05 + i
            obj(ball("md", .024, sp, sub=2), r, (.145 * math.cos(a), .145 * math.sin(a), .355))


def ticket(parent, loc, txt="หุ้น", rot=(0, 0, 0), s=1., col="#2ba84a"):
    r = empty(parent, loc, rot, s)
    obj(rbox("tk", (.5, .03, .32), M("paper"), .02), r)
    obj(rbox("tk2", (.5, .034, .07), mat("tkc" + col, col, rough=.5), .01), r, (0, 0, .13))
    K.text(txt, .15, M("ink"), "Kanit-Bold", depth=.05, bevel=.004, parent=r, loc=(0, -.022, -.1))
    return r


def pedestal(loc, r=.8, h=.5, m="white"):
    return obj(lathe("pd", [(r * 1.08, 0), (r * 1.08, h * .15), (r, h * .22), (r, h * .8), (r * 1.08, h * .88), (r * 1.08, h), (0, h)], mat("ped" + m, {"white": "#f7f1e4", "red": "#d8392f", "gold": "#f2b233"}[m], rough=.45, coat=.3)), None, loc)


def arrow(loc, s=1., col="red", down=True, parent=None):
    r = empty(parent, loc, (0, 0 if down else math.pi, 0), s)
    V = [(-.22, 1.0), (.22, 1.0), (.22, .2), (.52, .2), (0, -.5), (-.52, .2), (-.22, .2)]
    n = len(V)
    vs = [(x, y, z) for y in (-.13, .13) for x, z in V]
    F = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    o = obj(mesh("arw", vs, F, mat("tx" + col, COL[col], rough=.3, coat=.6, emit=.16), smooth=False), r)
    b = o.modifiers.new("b", "BEVEL")
    b.width, b.segments = .05, 3
    return r


def tray(n, loc, cols=10, r=.17, gap=.38, m="wood", parent=None):
    """n coins laid out flat on a wooden board, tilted to the camera; returns (root, coins)."""
    root = empty(parent, loc)
    rows = math.ceil(n / cols)
    W, D = cols * gap, rows * gap
    obj(rbox("trb", (W + .3, D + .3, .12), M("woodd"), .05), root, (0, 0, -.07))
    obj(rbox("trf", (W + .12, D + .12, .06), mat("felt", "#2d6e63", rough=.95), .03), root, (0, 0, -.0))
    cs = [coin(root, ((i % cols - (cols - 1) / 2) * gap, (rows - 1) / 2 * gap - (i // cols) * gap, .035 + r * .12), (0, 0, i * .7), r) for i in range(n)]
    return root, cs


def simple_cam(pos, tgt, lens=45, f=.5, focus=None):
    c = camera(lens)
    aim(c, pos, tgt, focus, f)
    return c
