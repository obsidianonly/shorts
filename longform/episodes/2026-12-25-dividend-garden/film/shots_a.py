"""Opening, chapter cards, chapters 1-2."""
import math
import random

from film import shot
from stagekit import *  # noqa: F401,F403

SEC_KO = "ที่มา: จดหมายผู้ถือหุ้น Berkshire Hathaway ปี 2025"
SEC_JNJ = "ที่มา: Johnson & Johnson, รายงานต่อ SEC เม.ย. 2026"
HF = "ที่มา: Hartford Funds, The Power of Dividends (2026)"


# ================= opening =================
@shot("opening", "หุ้นตัวหนึ่ง", fps=24, push=(1, 1), src=SEC_KO)
def op_giant(c):
    g, _ = meadow("gold", flat=8, seed=5, grass=2400)
    tr = Tree((.6, 3.2, 0), 1.12, kind="old", pal="green", seed=4, fruit=80, r=.24)
    heap = pile(130, .24, 2.7, 3, (.6, 2.6, 0))
    r = Rain(46, (3.1, 1.9), 4.6, .5, .24, 2, 2.2, centre=(.6, 1.9))
    armchair((3.35, .9, 0), .95, -.45)
    cola((4.15, .55, 0), .62, .2)
    n1 = big("816 ล้านดอลลาร์", .62, "gold", (-.1, -1.5, .62), maxw=5.6)
    n1b = big("ปันผลปีเดียว", .32, "white", (-.1, -1.45, 1.42))
    n2 = big("ลงเงินไป 1,300 ล้าน", .38, "red", (-.1, -1.95, .42))
    a1, a2 = c.at("816"), c.at("ทั้งที่เขาลงเงิน")
    cam = camera(38)

    def anim(t):
        k = ease(t, -1.6, 7.6)
        aim(cam, mixv((-2.6, -3.0, 1.0), (.2, -10.0, 2.5), k), mixv((.5, 2.5, 2.5), (.3, 0, 2.45), k), (.2, 0, 1.2), .8)
        tr.breathe(t)
        r.at(t + 3)
        for i, h in enumerate(heap):
            scale(h, .24 if i < 60 else .24 * pop(t, .2 + (i - 60) * .09, .3))
        up = .55 * ease(t, a2 - .1, .4)
        scale(n1, pop(t, a1 - .1))
        n1.location.z = .62 + up
        scale(n1b, pop(t, a1 + .25))
        n1b.location.z = 1.54 + up
        scale(n2, pop(t, a2 + .35))
    return anim


@shot("opening", "มันเหมือนปลูกต้นไม้", push=(1, 1.05), at=(.45, .5))
def op_grow(c):
    g, sun = meadow("day", seed=8, hs=(8.5, 9, -.5))
    a, b, w = c.t0, c.at("แล้วได้เก็บผล"), c.at("เรียกว่า เงินปันผล")
    sap = Tree((-1.5, .6, 0), 1., kind="sapling", seed=2)
    tr = Tree((-1.5, .6, 0), 1.15, seed=2, fruit=34, r=.19, pal="green")
    f = Gardener((.55, -.5, 0), -1.05, 1.)
    can = watering_can(f.hip, (0, -.46, .16), (0, 0, 0), .95)
    drops = [obj(ball("wd", .022, M("water"), sub=2), None) for _ in range(16)]
    bk, coins = basket(None, (1.6, -.95, 0), 1.1, 26)
    txt = big("เงินปันผล", .62, "gold", (2.0, -.2, 2.05), maxw=3.0)
    simple_cam((.35, -8.1, 1.95), (.35, 0, 1.75), 43, .6, (0, -.3, 1))
    soil = obj(ball("soil", .55, M("soil"), sub=4, squash=(1, 1, .22), disp=.15), None, (-1.5, .6, 0))

    def anim(t):
        u = t - a
        s1 = out(t, a - .4, 1.4)
        big_ = ease(t, a + 1.0, 1.7)
        scale(sap.root, 1.25 * s1 * (1 - ease(t, a + 1.0, .4)))
        scale(tr.root, 1.15 * (.18 + .82 * out(t, a + 1.0, 1.9)) if big_ > 0 else 0)
        tr.breathe(t, .014)
        for i in range(34):
            tr.grow(i, pop(t, b - .4 + i * .13 if i < 18 else b + 2 + (i - 18) * .12, .35))
        sun.rotation_euler.z = -.9 + .55 * math.sin(u * .8)
        pour = ease(t, a, .3) * (1 - ease(t, a + 2.2, .4))
        f.pose(L=(-.13, -.42, .30 + .05 * pour), R=(.13, -.42, .30 + .05 * pour), lean=.12 * pour, look=-.1 * (1 - pour), blink=blink_at(t), mood="happy",
               bob=.03 * abs(math.sin(t * 5)) * ease(t, b, .5), tilt=(-.18 * ease(t, a + 1.2, .8), 0, 0))
        can.rotation_euler = (.75 * pour, 0, 0)
        for i, d in enumerate(drops):
            q = (u * 1.7 + i / 16) % 1
            d.location = (.55 - .80 - .34 * q + .05 * math.sin(i * 9), -.5 + .5 + .30 * q + .05 * math.cos(i * 7), .72 - .7 * q * q) if pour > .6 else (0, 0, -9)
        for i, k in enumerate(coins):
            scale(k, .115 * pop(t, b + .3 + i * .1, .25))
        scale(txt, pop(t, w))
    return anim


@shot("opening", "วันนี้เราจะพา", fps=24, push=(1, 1))
def op_gate(c):
    path = [(0, -14), (0, -4), (.5, 0), (-.8, 5), (1.5, 10), (0, 18)]
    g, _ = meadow("gold", path=path, trees=False, seed=6, grass=3600, near=(0, -1), flat=9, flowers=260, hs=(-7.5, 13, .5))
    gt, l, r = gate((0, -3.4, 0), 2.7, 2.5, "สวนปันผลอเมริกา", size=.40)
    fence((-9, -3.4), (-1.5, -3.4), g)
    fence((1.5, -3.4), (9, -3.4), g)
    ts = []
    for i, (x, y, q, p) in enumerate([(-3.1, -.2, 1., "green"), (3.3, .3, 1.05, "olive"), (-3.7, 3.8, 1.15, "deep"), (3.6, 4.4, 1.2, "green"), (-4.2, 8.2, 1.25, "olive"),
                                      (5, 9, 1.3, "deep"), (-1.6, 13, 1.3, "green"), (3, 14.5, 1.4, "olive"), (-6.5, 1.8, 1.1, "deep"), (7, 2.5, 1.15, "green"), (9, 7, 1.3, "olive"), (-10, 6, 1.3, "green")]):
        ts.append(Tree((x, y, g.z(x, y)), q, seed=2 + i % 4, pal=p, fruit=24, r=.18, yaw=i))
    f = Gardener((.2, -1.6, 0), 0, 1.)
    light((.3, -4.6, 2.0), (.2, -1.6, .9), 1.0, 45, "#fff0dc")
    cam = camera(34)
    a = c.t0

    def anim(t):
        u = t - a
        k = ease(t, a - .6, c.dur + 1.2)
        aim(cam, mixv((.25, -9.6, 1.75), (.1, -4.3, 1.85), k), mixv((0, -3, 2.0), (0, 3, 1.7), k), (0, -1.8, 1), 1.1)
        o = out(t, a + .5, 1.5)
        l.rotation_euler.z, r.rotation_euler.z = 1.75 * o, -1.75 * o
        for x in ts:
            x.breathe(t)
        wv = ease(t, a + 1.2, .4)
        f.pose(L=(-.32, -.08, .05), R=(.36, -.1, .05 + .62 * wv + .06 * math.sin(t * 9) * wv), tilt=(0, .08 * math.sin(t * 4.5), 0), blink=blink_at(t), bob=.02 * abs(math.sin(t * 4.5)))
        del u
    return anim


@shot("opening", "แต่ระวังนะ", push=(1, 1.09), at=(.42, .5))
def op_poison(c):
    g, _ = meadow("eerie", seed=9, pals=("poison", "deep", "poison", "sick"), fruit=6, col=("#7fae7a", "#b3cf8c"), clouds=True)
    tr = Tree((-1.0, 1.0, 0), 1.35, kind="twisted", pal="poison", seed=5, fruit=60, r=.2)
    fc = face(tr, 1.35, 1.0, -.42)
    mushrooms([(-2.3, -.6, 1.2), (-2.7, -.2, .8), (.5, .3, .9), (-.1, -1.0, .6), (2.9, .4, 1.1), (-3.6, .7, 1.3), (3.4, -.4, .7)], g)
    light((-1.0, -1.2, .5), (-1, 1, 2.5), 1.6, 70, "#d06bff")
    f = Gardener((2.7, -.9, 0), -1.15, 1.)
    simple_cam((.35, -7.6, 1.55), (.2, 0, 1.75), 42, .55, (-.6, 0, 1.2))
    ev, w2 = c.at("ต้นไม้พิษ"), c.at("รอมือใหม่")

    def anim(t):
        tr.breathe(t, .02)
        k = ease(t, c.t0, 3.2)
        x = 2.9 - 1.3 * k
        f.root.location = (x, -.9, 0)
        sc = ease(t, w2, .35)
        f.root.location.x += .35 * sc
        moving = k < 1 and t > c.t0
        f.pose(L=(-.2, -.46, .34 + .12 * sc), R=(.2, -.46, .34 + .12 * sc), walk=(t * 1.4 if moving else None), mood="oh" if sc > .3 else "happy", blink=blink_at(t), lean=-.12 * sc + .08 * k * (1 - sc), tilt=(-.15, 0, 0))
        for i, e in enumerate(fc):
            e.scale = (1, 1, max(1e-4, pop(t, ev + .35 + .1 * (i == 2), .3)))
    return anim


# ================= chapter cards =================
CARDS = {
    1: ("ต้นไม้ที่ออกผลเป็นเงิน", "day", "round", "green"), 2: ("ต้นไม้อายุ 70 ปี", "gold", "old", "olive"), 3: ("เอาผลไปปลูกต่อ", "day", "sapling", "green"),
    4: ("วันที่พายุเข้าสวน", "storm", "round", "deep"), 5: ("ต้นไม้พิษที่ผลดกล่อตา", "eerie", "twisted", "poison"), 6: ("ปลูกต้นแรกของเรา", "dawn", "sapling", "green"),
}


def card(n):
    def build(c):
        title, sk, kind, pal = CARDS[n]
        kw = dict(col=("#7fae7a", "#b3cf8c"), pals=("poison", "deep", "sick", "deep")) if sk == "eerie" else {}
        g, _ = meadow(sk, seed=10 + n, flowers=220 if sk not in ("eerie", "storm") else 40, **kw)
        s = sign(title, (0, -.1, 0), 0, 5.3, 1.75, .50, .62, sub=f"บทที่ {n}")
        q = {"old": .72, "sapling": 1.6, "twisted": 1.05}.get(kind, 1.05)
        nf, rf = (6, .085) if kind == "sapling" else (22, .2)
        tr = Tree((3.7, 1.3, 0), q, kind=kind, pal=pal, seed=4, fruit=nf, r=rf)
        t2 = Tree((-3.9, 1.7, 0), q * .92, kind=kind, pal=pal, seed=3, fruit=nf, r=rf)
        f = Gardener((-2.15, .75, 0), .12, 1.12)
        mood = {4: "oh", 5: "oh"}.get(n, "happy")
        rain = raindrops(380) if sk == "storm" else None
        if sk == "eerie":
            mushrooms([(-3, -1.1, .9), (2.9, -.9, 1.1), (3.3, -.6, .7)], g)
        simple_cam((0, -8.1, 1.65), (0, 0, 1.62), 43, .7, (0, -.1, 1.4))

        def anim(t):
            d = pop(t, .05, .55)
            s.rotation_euler = (-1.35 * (1 - d), 0, 0)
            k = out(t, .7, .5)
            f.root.location.z = -.4 + 1.98 * k
            f.pose(L=(-.24, -.3, .52), R=(.24, -.3, .52 + .16 * k * (1 + math.sin(t * 9)) * .6), mood=mood, blink=blink_at(t), tilt=(0, .09 * math.sin(t * 4.5), 0))
            w = .05 if sk == "storm" else .015
            tr.breathe(t, w, (0, .1 if sk == "storm" else 0))
            t2.breathe(t, w, (0, .1 if sk == "storm" else 0))
            if rain:
                rain(t)
        return anim
    build.__name__ = f"card{n}"
    return build


for _n in range(1, 7):
    shot(f"interlude{_n}", "บทที่", push=(1, 1.05))(card(_n))


# ================= chapter 1 =================
@shot("ch1", "ลองนึกว่า", push=(1, 1.05))
def c1_company(c):
    g, _ = meadow("day", seed=21)
    tr = Tree((0, 1.6, 0), 1.35, seed=2, fruit=26, r=.18)
    sg = sign("บริษัท", (0, -.35, 0), 0, 1.75, .62, .30, .34)
    folks = [Gardener((x, y, 0), yw, .92, shirt=sh, sash=sa) for x, y, yw, sh, sa in
             ((-2.85, -.35, .35, "#2c4f8f", "#d2322d"), (-1.65, -.75, .15, "#d9822b", "#2f8f5b"), (1.65, -.75, -.15, "#2f9a6a", "#d2322d"), (2.85, -.35, -.35, "#c24d7c", "#2c4f8f"))]
    tk = [ticket(f.hip, (0, -.42, .42), "หุ้น", (0, 0, 0), 1.1) for f in folks]
    a, b = c.at("คือต้นไม้"), c.at("ซื้อหุ้น")
    simple_cam((0, -8.2, 1.8), (0, 0, 1.72), 42, .7, (0, -.5, 1))

    def anim(t):
        tr.breathe(t)
        scale(sg, pop(t, a - .4))
        for i, f in enumerate(folks):
            k = pop(t, b + i * .35, .45)
            scale(f.root, .92 * k)
            j = abs(math.sin(t * 5 + i)) * ease(t, b + 2.2, .5)
            f.pose(L=(-.24, -.4, .24 + .16 * j), R=(.24, -.4, .24 + .16 * j), bob=.06 * j, blink=blink_at(t, i), tilt=(-.05, .06 * math.sin(t * 4 + i), 0))
            tk[i].location = (0, -.44, .27 + .16 * j)
    return anim


@shot("ch1", "พอบริษัทมีกำไร", push=(1, 1.05))
def c1_split(c):
    g, _ = meadow("day", seed=22)
    tr = Tree((0, 2.8, 0), 1.25, seed=3, fruit=22, r=.18)
    heap = pile(60, .2, 1.0, 4, (0, -.1, .0))
    lab = big("กำไร", .55, "gold", (0, -.5, 1.55))
    s1 = sign("เก็บไว้ขยายธุรกิจ", (-3.0, .75, 0), .12, 2.6, .6, .29, 2.0)
    s2 = sign("เงินปันผล", (3.0, .75, 0), -.12, 2.2, .6, .36, 2.0)
    obj(rbox("bed", (1.7, 1.0, .3), M("woodd"), .05), None, (-3.0, -.3, .15))
    obj(ball("sl", .72, M("soil"), sub=4, squash=(1.08, .6, .3), disp=.15), None, (-3.0, -.3, .24))
    sap = Tree((-3.0, -.3, .3), .6, kind="sapling", seed=3)
    bk, _x = basket(None, (2.55, -.65, 0), 1.25, 0)
    f = Gardener((3.55, -.45, 0), -.35, .95)
    p0 = [Vector(h.location) for h in heap]
    A, B, C2 = c.at("เก็บไว้"), c.at("หรือแบ่ง"), c.at("คือเงินปันผล")
    simple_cam((0, -8.4, 2.0), (0, 0, 1.5), 42, .75, (0, -.4, .7))
    order = list(range(60))[::-1]
    L_, R_ = order[2:24], order[24:52]

    def anim(t):
        tr.breathe(t)
        scale(lab, pop(t, c.t0 + .6) * (1 - ease(t, B + 1.2, .4)))
        for i, h in enumerate(heap):
            scale(h, .2 * pop(t, c.t0 - .3 + i * .012, .3))
            h.location = p0[i]
        for j, i in enumerate(L_):
            q = A + .1 + j * .06
            if t > q:
                heap[i].location = arc(t, q, .65, p0[i], (-3.0 + .3 * math.sin(j * 2.4), -.35 + .2 * math.cos(j * 2.4), .38), 1.5)
                heap[i].rotation_euler = (t * 7 % 6, t * 5 % 6, 0)
                scale(heap[i], .2 * (1 - ease(t, q + .62, .22)))
        for j, i in enumerate(R_):
            q = B + .1 + j * .07
            if t > q:
                r = .33 * ((j * .618) % 1) ** .5
                heap[i].location = arc(t, q, .7, p0[i], (2.55 + r * math.cos(j * 2.4), -.65 + r * math.sin(j * 2.4), .30 + .010 * j), 1.6)
                sp = clamp((t - q) / .7)
                heap[i].rotation_euler = (9 * sp * (1 - sp) + .4 * math.sin(j), 8 * sp * (1 - sp) + .4 * math.cos(j), j)
        scale(sap.root, .6 + .5 * out(t, A + 1.2, 2.2))
        scale(s1, pop(t, A - .1))
        scale(s2, pop(t, B - .1))
        jy = ease(t, C2, .4)
        f.pose(L=(-.3, -.25, .2 + .45 * jy), R=(.3, -.25, .2 + .45 * jy), bob=.08 * jy * abs(math.sin(t * 6)), blink=blink_at(t), tilt=(-.08, 0, 0))
    return anim


@shot("ch1", "บริษัทใหญ่ในอเมริกาหลายแห่ง", push=(1, 1.04))
def c1_seasons(c):
    g, _ = meadow("day", seed=23, back=8.)
    xs = (-4.05, -1.35, 1.35, 4.05)
    ts = [Tree((x, .9, 0), .98, seed=2 + i, pal=p, fruit=16, r=.2) for i, (x, p) in enumerate(zip(xs, ("blossom", "green", "autumn", "snow")))]
    sg = [sign(f"ไตรมาส {i + 1}", (x, -.55, 0), 0, 1.75, .52, .31, .28) for i, x in enumerate(xs)]
    dr = [[coin(None, (0, 0, -9), (0, 0, i), .2) for i in range(7)] for _ in xs]
    a = c.at("ออกผลปีละ")
    simple_cam((0, -10.3, 1.95), (0, 0, 1.66), 40, .9, (0, .2, 1))

    def anim(t):
        for i, tr in enumerate(ts):
            q = a - .2 + i * .55
            tr.breathe(t)
            tr.root.scale = (.98 * (1 + .06 * math.sin(clamp((t - q) / .4) * math.pi)),) * 3
            scale(sg[i], pop(t, c.t0 + .1 + i * .18))
            for j, o in enumerate(dr[i]):
                u = q + j * .09
                x, y = xs[i] + (-.95 + .32 * j) + .05 * math.sin(j * 5), -.1 - .32 * abs(math.sin(j * 2.1)) - .25
                o.location = (x, y, drop(t, u, 2.3, .05)) if t > u else (0, 0, -9)
                o.rotation_euler = (3 * clamp((u + .6 - t)), 2 * clamp((u + .6 - t)), j)
    return anim


@shot("ch1", "ดูของจริงกัน", push=(1, 1.05), src=SEC_JNJ)
def c1_jnj(c):
    g, _ = meadow("gold", seed=24)
    tr = Tree((-2.5, 1.2, 0), 1.2, seed=4, fruit=26, r=.19, pal="deep")
    sg = sign("Johnson & Johnson", (-2.35, -.4, 0), .08, 2.5, .6, .27, .3)
    pill_bottle((-.75, -.55, 0), .95, .15)
    f = Gardener((.35, .15, 0), -.25, 1.)
    q = [big("1.34", .44, "gold", (1.45 + (i % 2) * 1.5, -.3, 1.95 - (i // 2) * .85)) for i in range(4)]
    un = big("ดอลลาร์ต่อหุ้น ทุกไตรมาส", .27, "white", (2.15, -.35, .52), maxw=3.0)
    tot = big("5.36", 1.05, "gold", (2.3, -.45, 1.25))
    un2 = big("ดอลลาร์ต่อหุ้น ต่อปี", .30, "white", (2.3, -.5, .62), maxw=3.0)
    a, b = c.at("จ่ายไตรมาสละ"), c.at("รวมทั้งปี")
    rn = Rain(14, (2.2, .9), 3.4, .06, .19, 9, 2.4, centre=(-2.0, .1))
    simple_cam((0, -8.1, 1.75), (0, 0, 1.62), 43, .7, (0, -.4, 1))

    def anim(t):
        tr.breathe(t)
        rn.at(t, c.t0 + .3)
        scale(sg, pop(t, c.t0 + .5))
        m = ease(t, b, .4)
        for i, x in enumerate(q):
            scale(x, pop(t, a + .1 + i * .28) * (1 - m))
        scale(un, pop(t, a + 1.3) * (1 - m))
        scale(tot, pop(t, b + .3))
        scale(un2, pop(t, b + .6))
        h = ease(t, a, .4)
        f.pose(L=(-.33, -.05, .02), R=(.42, -.18, .05 + .42 * h), look=.25 * h, blink=blink_at(t), bob=.02 * abs(math.sin(t * 3)), tilt=(-.05, 0, 0))
    return anim


@shot("ch1", "ถ้าเรามี 100 หุ้น", push=(1, 1.05), src=SEC_JNJ)
def c1_hundred(c):
    g, _ = meadow("day", seed=25, grass=900, flowers=20, near=(4, -1), back=10.)
    ts, cs = [], []
    for i in range(100):
        x, y = -5.0 + (i % 10) * .62, -1.6 + (i // 10) * .62
        ts.append(Tree((x, y, 0), .62, kind="sapling", seed=1 + i % 3, pal=("green", "deep", "olive")[i % 3]))
        cs.append(coin(None, (x, y, .85), (math.pi / 2, 0, .2), .11))
    f = Gardener((4.6, .6, 0), -.45, 1.15)
    bk, _x = basket(None, (3.1, -.5, 0), 1.6, 0)
    n1 = big("100 หุ้น", .62, "green", (-2.2, 4.7, 1.62))
    n2 = big("536 ดอลลาร์", .58, "gold", (3.35, 3.2, 1.75), maxw=3.6)
    n3 = big("ต่อปี โดยไม่ต้องขายหุ้นเลย", .27, "white", (3.35, 3.1, 1.25), maxw=3.4)
    a, b, d = c.at("ก็เก็บผลได้"), c.at("536"), c.at("โดยไม่ต้อง")
    simple_cam((.4, -9.2, 5.2), (.2, .5, .85), 41, 1.2, (0, 0, .6))

    def anim(t):
        for i, x in enumerate(ts):
            scale(x.root, .62 * pop(t, c.t0 - .1 + (i % 10 + i // 10) * .06, .4))
        for i, o in enumerate(cs):
            q = a + (i * 37 % 100) * .022
            x, y = -5.0 + (i % 10) * .62, -1.6 + (i // 10) * .62
            r = .56 * (1 - (i * 37 % 100) / 130) * ((i * .618) % 1) ** .5
            o.location = arc(t, q, .8, (x, y, .85), (3.1 + r * math.cos(i * 2.4), -.5 + r * math.sin(i * 2.4), .48 + .0042 * (i * 37 % 100)), 1.8)
            u = clamp((t - q) / .8)
            o.rotation_euler = (math.pi / 2 * (1 - u) + 6 * u * (1 - u) + .5 * u * math.sin(i * 5), 5 * u * (1 - u) + .5 * u * math.cos(i * 3), i)
            scale(o, .11 * pop(t, c.t0 + .7 + (i % 10) * .05, .3) * (1 + .15 * u))
        scale(n1, pop(t, c.at("100 หุ้น")))
        scale(n2, pop(t, b))
        scale(n3, pop(t, d))
        j = ease(t, b, .3)
        f.pose(L=(-.3, -.25, .15 + .5 * j), R=(.3, -.25, .15 + .5 * j), bob=.09 * j * abs(math.sin(t * 6)), blink=blink_at(t))
    return anim


@shot("ch1", "แต่มีกติกาหนึ่งข้อ", push=(1, 1.05))
def c1_xd(c):
    path = [(0, -12), (0, -1), (.4, 4), (0, 12)]
    g, _ = meadow("gold", path=path, seed=26, avoid=3., flat=7, back=8.)
    gt, l, r = gate((0, .2, 0), 2.5, 2.35, "วัน XD", size=.44)
    fence((-8, .2), (-1.4, .2), g)
    fence((1.4, .2), (8, .2), g)
    tr = Tree((-3.0, 2.6, 0), 1.25, seed=2, fruit=26, r=.19)
    t2 = Tree((3.2, 3.2, 0), 1.2, seed=3, fruit=20, r=.19, pal="olive")
    f = Gardener((-.2, -3.5, 0), 0, 1.)
    o = Gardener((3.6, -3.2, 0), 1.0, 1., shirt="#d9822b", sash="#2f8f5b")
    sg = [coin(None, (0, 0, -9), (0, 0, i), .16) for i in range(10)]
    a, s, x, w = c.at("ต้องเข้าสวน"), c.at("ก่อนประตูปิด"), c.at("ใครซื้อหุ้น"), c.at("ต้องรอรอบหน้า")
    msg = big("รอรอบหน้านะ", .34, "red", (2.45, -1.6, 1.85), maxw=2.2)
    simple_cam((.3, -8.6, 2.1), (.3, 0, 1.55), 41, .8, (0, -.6, 1))

    def anim(t):
        tr.breathe(t)
        t2.breathe(t)
        k = ease(t, a - .6, 2.6)
        y = -3.5 + 5.3 * k
        inside = k >= 1
        f.root.location = (-.2 - 2.3 * ease(t, a + 1.2, 1.0), y, 0)
        f.root.rotation_euler.z = math.pi * (1 - ease(t, a + 2.1, .5))
        cl = ease(t, s + .2, .7)
        l.rotation_euler.z, r.rotation_euler.z = 1.5 * (1 - cl), -1.5 * (1 - cl)
        j = ease(t, x + .5, .4)
        f.pose(L=(-.3, -.22, .1 + .5 * j), R=(.3, -.22, .1 + .5 * j), walk=None if t > a + 2.3 or t < a - .6 else t * 1.7, blink=blink_at(t), bob=.05 * j * abs(math.sin(t * 6)))
        u = ease(t, x - .8, 2.0)
        o.root.location = (5.2 - 2.6 * u, -3.2 + 1.35 * u, 0)
        o.root.rotation_euler.z = -1.2 + 1.2 * ease(t, x + 1.4, .4)
        sad = t > x + 1.4
        o.pose(L=(-.33, -.02, .0), R=(.33, -.02, .0), walk=t * 2.1 if 0 < u < 1 else None, mood="sad" if sad else "happy", blink=blink_at(t, 1), tilt=(.22 * ease(t, x + 1.5, .5), 0, 0))
        for i, q in enumerate(sg):
            b = x + .6 + i * .16
            q.location = (-3.4 + .19 * i, 1.0 + .2 * math.sin(i * 3), drop(t, b, 2.6, .06)) if t > b else (0, 0, -9)
        scale(msg, pop(t, w))
    return anim


def _formula(c, nums):
    g, _ = meadow("day", seed=27, back=9., grass=1800)
    obj(rbox("deck", (8.6, 1.9, .22), M("wood"), .05), None, (0, .1, .11))
    obj(rbox("deck2", (8.8, 2.1, .12), M("woodd"), .04), None, (0, .1, .03))
    cs = [coin(None, (-2.95 + (i - 1) * .5, .05, .22 + .42), (math.pi / 2, 0, .12 * (i - 1)), .42) for i in range(3)]
    tr = Tree((.0, .35, .22), .66, seed=2, fruit=12, r=.24)
    dv = big("÷", .8, "white", (-1.5, -.1, .8), rim=.05)
    eq = big("=", .8, "white", (1.45, -.1, .8), rim=.05)
    l1 = sign("ปันผลทั้งปี" if not nums else "3 ดอลลาร์", (-2.95, -1.1, 0), 0, 1.9, .5, .30, .1)
    l2 = sign("ราคาหุ้น" if not nums else "100 ดอลลาร์", (0, -1.1, 0), 0, 1.9, .5, .30, .1)
    l3 = sign("อัตราปันผล", (2.95, -1.1, 0), 0, 1.9, .5, .30, .1)
    simple_cam((0, -9.1, 2.1), (0, 0, 1.3), 41, .8, (0, -.5, .8))
    return g, cs, tr, dv, eq, l1, l2, l3


@shot("ch1", "แล้วจะรู้ได้ยังไง", push=(1, 1.04))
def c1_formula(c):
    g, cs, tr, dv, eq, l1, l2, l3 = _formula(c, False)
    pc = big("? %", 1.0, "gold", (2.95, .05, .62))
    yl = big("dividend yield", .30, "white", (2.95, .1, 1.72))
    a, b, d = c.at("ให้ดูอัตรา"), c.at("เอาปันผลทั้งปี"), c.at("หารด้วย")
    f = Gardener((-.9, .0, .22), -.1, 1.1)

    def anim(t):
        tr.breathe(t)
        k = ease(t, a, .4)
        f.pose(L=(-.3, -.15, .05), R=(.20, -.34, .52 - .42 * k), look=-.15 + .75 * k, tilt=(-.05, .14 * (1 - k) + .04 * math.sin(t * 2.2), 0), mood="oh" if t < a else "happy", blink=blink_at(t))
        scale(f.root, 1.1 * (1 - ease(t, b - .45, .35)))
        for i, o in enumerate(cs):
            scale(o, .42 * pop(t, b + i * .12))
        scale(l1, pop(t, b))
        scale(tr.root, .66 * pop(t, d + .2))
        scale(l2, pop(t, d + .3))
        scale(dv, pop(t, d))
        scale(eq, pop(t, a + .4))
        for o, q in ((pc, a), (l3, a + .1), (yl, a + 1.4)):
            scale(o, pop(t, q))
    return anim


@shot("ch1", "เช่น ต้นราคา", push=(1, 1.04), src=HF)
def c1_yield(c):
    g, cs, tr, dv, eq, l1, l2, l3 = _formula(c, True)
    pc = big("3%", 1.15, "gold", (2.95, .05, .55))
    a, b, d, m = c.at("ต้นราคา"), c.at("ออกผลปีละ"), c.at("ก็คือ 3%"), c.at("ส่วนค่ากลาง")
    n = big("2.83%", .88, "gold", (0, -1.4, 2.2))
    n2 = big("ค่ากลางตลาดหุ้นอเมริกา ปี 1960–2025", .3, "white", (0, -1.45, 1.78), maxw=5.4)
    q_ = big("? %", .88, "gold", (0, -1.4, 2.2))
    f = Gardener((0, -.1, .22), 0, .92)
    m2 = c.at("2.83%")

    def anim(t):
        tr.breathe(t)
        k = ease(t, m - .1, .4)
        for i, o in enumerate(cs):
            scale(o, .42 * pop(t, b + i * .12) * (1 - k))
        scale(l1, pop(t, b) * (1 - k))
        scale(tr.root, .66 * pop(t, a) * (1 - k))
        scale(l2, pop(t, a + .1) * (1 - k))
        scale(q_, pop(t, m + .5) * (1 - ease(t, m2 - .3, .2)) * (1 + .05 * math.sin(t * 5)))
        scale(f.root, .92 * pop(t, m + .3))
        j = ease(t, m2, .3)
        f.pose(L=(-.32, -.15, .05 + .55 * j), R=(.20 + .12 * j, -.34 + .16 * j, .50 + .10 * j), mood="happy" if t > m2 else "oh", blink=blink_at(t), tilt=(-.22, .10 * math.sin(t * 1.8) * (1 - j), 0), bob=.06 * j * abs(math.sin(t * 6)))
        scale(dv, pop(t, b + .3) * (1 - k))
        scale(eq, pop(t, d - .2) * (1 - k))
        scale(pc, pop(t, d) * (1 - k))
        scale(l3, pop(t, d + .1) * (1 - k))
        scale(n, pop(t, c.at("2.83%") - .1))
        scale(n2, pop(t, m + .2))
    return anim


# ================= chapter 2 =================
@shot("ch2", "บางต้นไม่ได้แค่", push=(1, 1.05))
def c2_stairs(c):
    g, _ = meadow("gold", seed=31, back=8.)
    sz, xs = (.45, .62, .82, 1.04, 1.3), (-4.1, -2.75, -1.1, .95, 3.5)
    fr = (4, 8, 14, 24, 40)
    ts = [Tree((x, .6 + .2 * i, 0), q, seed=2, pal="green", fruit=n, r=.17 / q ** .35, yaw=.2 * i) for i, (x, q, n) in enumerate(zip(xs, sz, fr))]
    a = c.at("แต่ออกผลมากขึ้น")
    f = Gardener((-4.75, -1.3, 0), 1.45, .9)
    hp = [stack(n, .17, (x + .1, -.95, 0), i) for i, (x, n) in enumerate(zip(xs, (2, 4, 7, 11, 16)))]
    simple_cam((0, -9.6, 1.9), (.1, 0, 1.68), 40, .9, (0, 0, 1))

    def anim(t):
        for i, tr in enumerate(ts):
            tr.breathe(t)
            scale(tr.root, sz[i] * pop(t, c.t0 - .2 + i * .22, .5))
            for j in range(len(tr.fruit)):
                tr.grow(j, pop(t, c.t0 + .4 + i * .3 + j * .03, .3))
            for j, o in enumerate(hp[i]):
                scale(o, .17 * pop(t, a + i * .5 + j * .04, .25))
        k = ease(t, a - .2, 3.6)
        f.root.location.x = -4.75 + 7.0 * k
        f.pose(L=(-.3, -.15, .05), R=(.3, -.2, .3), walk=t * 1.9 if 0 < k < 1 else None, blink=blink_at(t), look=.5)
    return anim


def _pg(c, seed, **kw):
    g, s = meadow("gold", seed=seed, flat=8, **kw)
    tr = Tree((0, 3.4, 0), 1.08, kind="old", pal="olive", seed=4, fruit=70, r=.23)
    return g, s, tr


@shot("ch2", "ต้นนี้คือ P&G", push=(1, 1.06), at=(.5, .55), src="ที่มา: Procter & Gamble, รายงานต่อ SEC เม.ย. 2026")
def c2_pg(c):
    g, _, tr = _pg(c, 32)
    sg = sign("P&G", (-2.75, .25, 0), .12, 1.7, .72, .46, .45)
    ps = [(diapers((-1.6, -.85, 0), 1.0, .15), c.at("Pampers")), (detergent((-.35, -1.0, 0), 1.0, -.1), c.at("Tide")), (razor((.85, -1.0, 0), 1.0, .2), c.at("Gillette"))]
    n = big("70 ปี", 1.15, "gold", (2.85, -.2, 1.15), maxw=2.8)
    n2 = big("ขึ้นปันผลติดต่อกัน", .33, "white", (2.85, -.3, .6), maxw=2.8)
    f = Gardener((-3.95, -.25, 0), .3, .95)
    b, d = c.at("ขึ้นปันผลติดต่อกัน"), c.at("70 ปี")
    simple_cam((0, -8.9, 1.75), (0, 0, 2.05), 39, .8, (0, -.5, 1))

    def anim(t):
        tr.breathe(t, .006)
        scale(sg, pop(t, c.t0 + .2))
        for o, a in ps:
            k = pop(t, a - .1)
            scale(o, k)
            o.location.z = .45 * (1 - out(t, a - .1, .5))
        scale(n2, pop(t, b))
        scale(n, pop(t, d - .05))
        j = ease(t, d, .3)
        f.pose(L=(-.3, -.2, .1 + .5 * j), R=(.3, -.2, .1 + .5 * j), bob=.08 * j * abs(math.sin(t * 6)), blink=blink_at(t), tilt=(-.12, 0, 0))
    return anim


@shot("ch2", "ลองคิดดู 70 ปีนี้", push=(1, 1.05), at=(.5, .5))
def c2_history(c):
    g, sun, tr = _pg(c, 33)
    base = sun.data.energy
    cl = cloud((-3.4, .2, 3.1), .62, 2, storm=True)
    bolt = obj(mesh("bolt", [(-.1, 0, .6), (.16, 0, .6), (.04, 0, .18), (.2, 0, .18), (-.12, 0, -.6), (0, 0, .02), (-.18, 0, .02)], [(0, 1, 2, 3, 4, 5, 6)], mat("bolt", "#ffe34d", rough=.4, emit=6), smooth=False), None, (-3.4, -.1, 1.9), (0, 0, 0), 1.2)
    br = empty(None, (-1.35, -.7, 0))
    obj(lathe("brl", [(0, 0), (.36, 0), (.38, .03), (.36, .3), (.385, .33), (.36, .36), (.36, .66), (.385, .69), (.36, .72), (.38, .99), (.36, 1.02), (0, 1.02)], mat("brl", "#2d3440", rough=.35, metal=.4, coat=.4)), br)
    obj(ball("od", .15, mat("oil", "#f2a81d", rough=.3, coat=.5), squash=(1, .3, 1.25)), br, (0, -.36, .52))
    up = arrow((-.75, -.75, .9), .55, "red", down=False)
    rd = random.Random(4)
    bub = [(obj(ball("bub", 1, mat("bub", "#bfe9ff", rough=.03, alpha=.35, coat=1.), sub=4), None, (1.35 + rd.uniform(-.75, .75), -.6 + rd.uniform(-.3, .3), .5 + rd.uniform(0, 1.3)), scale=.1), rd.uniform(.14, .34), rd.uniform(0, 1)) for _ in range(13)]
    vir = empty(None, (3.5, -.5, 1.0))
    vm = mat("vir", "#58b368", rough=.5, sss=.2)
    obj(ball("vb", .42, vm, sub=4), vir)
    for i in range(26):
        z = 1 - 2 * (i + .5) / 26
        a = i * 2.39996
        d = Vector((math.sqrt(1 - z * z) * math.cos(a), math.sqrt(1 - z * z) * math.sin(a), z))
        obj(tube("vs", [d * .4, d * .56], .022, vm, seg=6), vir)
        obj(ball("vt", .055, mat("virt", "#e2574c", rough=.5), sub=2), vir, d * .57)
    A = [c.at(w) for w in ("สงคราม", "น้ำมันแพง", "ฟองสบู่แตก", "โรคระบาด")]
    end = c.at("แต่ผลก็ยัง")
    f = Gardener((-2.6, -.2, 0), .15, 1.0)
    y70 = big("70 ปีที่ผ่านมา", .55, "gold", (.85, -1.5, .5), maxw=3.7)
    lb = [big(x, .30, "white", (px, -1.1, pz)) for x, px, pz in (("สงคราม", -3.05, 1.72), ("น้ำมันแพง", -1.25, 1.75), ("ฟองสบู่แตก", 1.3, 2.35), ("โรคระบาด", 3.0, 1.9))]
    r = Rain(30, (3.0, 1.4), 4.4, .06, .22, 5, 2.0, centre=(0, 1.4))
    simple_cam((0, -8.9, 1.75), (0, 0, 2.05), 39, .8, (0, -.4, 1))

    def anim(t):
        go = 1 - ease(t, end, .5)
        scale(y70, pop(t, c.t0 + .35) * (1 - ease(t, A[0] - .4, .25)))
        w = ease(t, A[0], .3) * go
        j = ease(t, end + .3, .4)
        f.pose(L=(-.30, -.2, .05 + .70 * w + .5 * j), R=(.30, -.2, .05 + .70 * w + .5 * j), mood="oh" if w > .5 else "happy", tilt=(.10 * w, .05 * math.sin(t * 8) * w, 0), bob=.06 * j * abs(math.sin(t * 6)), blink=blink_at(t))
        tr.breathe(t, .006 + .012 * go * ease(t, A[0], .3))
        scale(cl, .62 * pop(t, A[0] - .15) * go)
        scale(bolt, 1.2 * (1 if A[0] + .3 < t < A[0] + .5 or A[0] + .7 < t < A[0] + .8 else 0))
        sun.data.energy = base * (1 - .35 * ease(t, A[0], .3) * go)
        scale(br, pop(t, A[1] - .1) * go)
        scale(up, .55 * pop(t, A[1] + .2) * go)
        for o, q, ph in bub:
            scale(o, q * pop(t, A[2] - .3 + ph * .3, .3) * (0 if t > A[2] + .75 + ph * .5 else 1))
        scale(vir, pop(t, A[3] - .1) * go)
        vir.rotation_euler = (t * .7, 0, t)
        for o, q in zip(lb, A):
            scale(o, pop(t, q) * go)
        r.at(t, end)
    return anim


@shot("ch2", "ข้างๆ กันคือ", push=(1, 1.05), src="ที่มา: รายงานต่อ SEC ปี 2026 ของ Coca-Cola และ Johnson & Johnson")
def c2_twins(c):
    g, _ = meadow("gold", seed=34, flat=8)
    a = Tree((-2.5, 2.0, 0), 1.5, seed=2, fruit=34, r=.18, pal="red")
    b = Tree((2.5, 2.0, 0), 1.5, seed=3, fruit=34, r=.18, pal="deep")
    s1 = sign("Coca-Cola", (-2.6, -.6, 0), .06, 2.2, .62, .34, .3)
    s2 = sign("Johnson & Johnson", (2.6, -.6, 0), -.06, 2.7, .62, .28, .3)
    cola((-1.05, -.8, 0), 1.0, .2)
    pill_bottle((.95, -.8, 0), .85, -.15)
    n1 = big("64 ปี", .95, "gold", (-2.5, -.2, 1.55))
    n2 = big("64 ปี", .95, "gold", (2.5, -.2, 1.55))
    q = c.at("64 ปี")
    f = Gardener((0, .3, 0), 0, 1.)
    simple_cam((0, -8.9, 1.9), (0, 0, 1.95), 39, .8, (0, -.4, 1))

    def anim(t):
        a.breathe(t)
        b.breathe(t)
        scale(s1, pop(t, c.at("Coca-Cola") - .1))
        scale(s2, pop(t, c.at("Johnson") - .1))
        scale(n1, pop(t, q - .1))
        scale(n2, pop(t, q + .15))
        k = ease(t, q, .3)
        f.pose(L=(-.42, -.12, .05 + .5 * k), R=(.42, -.12, .05 + .5 * k), blink=blink_at(t), look=.3 * math.sin(t * 1.2) * (1 - k), bob=.05 * k * abs(math.sin(t * 5)))
    return anim


def _cut(c, sky_kind="day"):
    """Cutaway island: soil block with roots that reach everyday products."""
    sky(sky_kind)
    for x, y, z, q, k in ((-10, 24, 6, 1.9, 1), (9, 26, 8, 2.3, 2), (2, 30, -4, 2.2, 3), (-15, 28, -6, 2.6, 4), (15, 28, -3, 2.0, 1)):
        cloud((x, y, z), q, k)
    W, D, H = 8.6, 3.4, 3.1
    n = 44
    V, F = [], []
    for j in range(17):
        for i in range(n + 1):
            x = -W / 2 + W * i / n
            z = -H * j / 16
            e = (1 - (2 * i / n - 1) ** 6)
            z2 = z * (.62 + .38 * e)
            V.append((x * (1 - .10 * (j / 16) ** 2), -D / 2 + .10 * noise_(x * 1.1, z * 1.1) + .35 * (j / 16) ** 3, z2))
    m = n + 1
    for j in range(16):
        for i in range(n):
            F.append((j * m + i, (j + 1) * m + i, (j + 1) * m + i + 1, j * m + i + 1))
    obj(mesh("cutf", V, F, M("soil")))
    obj(rbox("soilb", (W * .985, D - .3, H * .60), M("soil"), .3, 4), None, (0, .12, -H * .30 - .02))
    g = Ground(size=3.2, flat=9, grass=1, flowers=0, res=6)
    g.ob.location.z = -50
    rd = random.Random(3)
    top = rbox("turf", (W + .12, D + .14, .34), mat("turf", "#84bd4a", rough=.95, bump=.6, bscale=9), .13, 4)
    obj(top, None, (0, 0, -.05))
    tf = [Ground._tuft(random.Random(i), ("#79b347", "#a9cf5d")) for i in range(4)]
    V, F, C = [], [], []
    for _ in range(900):
        x, y = rd.uniform(-W / 2, W / 2), rd.uniform(-D / 2, D / 2)
        tv, tfc, tc = tf[rd.randrange(4)]
        mx = T(x, y, .11, 0, 0, rd.uniform(0, 6), rd.uniform(.7, 1.2))
        q = len(V)
        V += [mx @ Vector(v) for v in tv]
        F += [tuple(i + q for i in f) for f in tfc]
        C += tc
    obj(mesh("gr", V, F, mat("grass", attr=True, rough=.6, trans=.3), cols=C, normals=[(0, 0, 1)] * len(V)))
    for _ in range(26):
        obj(ball("peb", 1, M("stone"), sub=2, squash=(1, .6, .8)), None, (rd.uniform(-3.8, 3.8), -D / 2 + .05, rd.uniform(-2.4, -.4)), scale=rd.uniform(.03, .09))
    tr = Tree((0, .1, .08), 1.12, seed=2, fruit=40, r=.17, pal="green")
    tips = [(-3.2, -1.35), (-1.75, -2.15), (0, -2.45), (1.75, -2.15), (3.2, -1.35)]
    paths = []
    yb = -D / 2 - .02
    for x, z in tips:
        p = [(x * .04, -.35, .3), (x * .10, yb + .12, -.18), (x * .36, yb, z * .42), (x * .74, yb - .02, z * .80), (x, yb - .02, z)]
        obj(tube("root", p, [.17, .15, .10, .07, .05], M("bark"), smooth_n=8), None)
        for sgn in (-1, 1):
            q = p[2]
            obj(tube("rt2", [q, (q[0] + sgn * .3, yb, q[2] - .22), (q[0] + sgn * .42, yb, q[2] - .5)], [.05, .035, .012], M("bark"), smooth_n=5), None)
        paths.append(p)
    return g, tr, tips, paths, yb


def noise_(a, b):
    from mathutils import noise
    return noise.noise(Vector((a, b, 3.3)))


def along(p, u):
    u = clamp(u) * (len(p) - 1)
    i = min(len(p) - 2, int(u))
    return mixv(p[i], p[i + 1], u - i)


@shot("ch2", "ความลับอยู่ที่ราก", push=(1, 1.04), at=(.5, .6))
def c2_roots(c):
    g, tr, tips, paths, yb = _cut(c)
    mk = [toothbrush, detergent, diapers, cola, pill_bottle]
    say = [c.at("แปรงฟัน"), c.at("ซักผ้า"), c.at("ซื้อผ้าอ้อม"), c.at("ดื่มน้ำอัดลม"), c.at("และกินยา")]
    names = ["แปรงฟัน", "ซักผ้า", "ผ้าอ้อม", "น้ำอัดลม", "กินยา"]
    hole = mat("hole", "#f7dfa8", rough=.8, emit=.9)
    it, lb = [], []
    for (x, z), f, nm in zip(tips, mk, names):
        obj(ball("ho", .62, hole, squash=(1, .10, .82)), None, (x, yb + .02, z - .36))
        it.append(f((x, yb - .28, z - .74), .78))
        lb.append(big(nm, .28, "ink", (x, yb - .5, z - 1.06)))
    dr = [[obj(ball("wdr", .055, mat("wdr", "#5fd0ff", rough=.1, coat=1, emit=.9), sub=3, squash=(1, 1, 1.25)), None) for _ in range(5)] for _ in paths]
    simple_cam((0, -13.6, -.75), (0, 0, -.65), 42, 1.8, (0, yb, 0))

    def anim(t):
        tr.breathe(t)
        for i in range(5):
            k = pop(t, say[i] - .15)
            scale(it[i], .78 * pop(t, c.t0 + .5 + i * .22) * (.8 + .2 * k))
            scale(lb[i], k)
            for j, d in enumerate(dr[i]):
                u = ((t - say[i]) * .45 + j / 5) % 1
                q = along(paths[i][::-1], u)
                d.location = (q[0], q[1] - .1, q[2]) if t > say[i] + j * .3 else (0, 0, -9)
    return anim


@shot("ch2", "เงินสดเลยไหล", push=(1.0, 1.05), at=(.5, .4), src="ที่มา: Coca-Cola, Form 10-K ปี 2025")
def c2_flow(c):
    g, tr, tips, paths, yb = _cut(c, "gold")
    cs = [[coin(None, (0, 0, -9), (math.pi / 2, 0, 0), .13) for _ in range(7)] for _ in paths]
    r = Rain(34, (1.7, .9), 2.6, .12, .17, 3, 1.9, centre=(0, -.5))
    a, b = c.at("เหมือนราก"), c.at("8,779")
    n = big("8,779 ล้านดอลลาร์", .72, "gold", (0, -2.6, -1.55))
    n2 = big("เงินปันผลที่ Coca-Cola จ่ายในปี 2025", .31, "white", (0, -2.65, -2.05))
    simple_cam((0, -13.4, .3), (0, 0, .15), 42, 1.8, (0, yb, 0))

    def anim(t):
        tr.breathe(t)
        for i, row in enumerate(cs):
            for j, o in enumerate(row):
                u = (t * .33 + j / 7 + i * .13) % 1
                q = along(paths[i][::-1], u)
                o.location = (q[0], q[1] - .12, q[2])
                o.rotation_euler = (math.pi / 2, 0, t * 2 + j)
                scale(o, .13 * clamp(min(u, 1 - u) * 8))
        r.at(t, a - 1.5)
        scale(n, pop(t, b - .1))
        scale(n2, pop(t, c.at("อย่าง Coca-Cola")))
    return anim


@shot("ch2", "หุ้นกลุ่มนี้มีชื่อเรียก", push=(1, 1.05), src="ที่มา: ProShares S&P 500 Dividend Aristocrats ETF, หนังสือชี้ชวน 2026")
def c2_nobles(c):
    g, _ = meadow("gold", seed=35, flat=8, back=8.)
    obj(rbox("carpet", (2.0, 7.5, .05), mat("carp", "#c4302b", rough=.95, bump=.3, bscale=50), .02), None, (0, -2.6, .03))
    for x in (-1.0, 1.0):
        obj(rbox("cgold", (.09, 7.5, .06), M("goldr"), .02), None, (x, -2.6, .035))
    ps = ((-2.7, .9, .45), (0, 1.3, .85), (2.7, .9, .45))
    ts, cr = [], []
    for i, (x, y, h) in enumerate(ps):
        pedestal((x, y, 0), 1.05, h, "white")
        ts.append(Tree((x, y, h - .02), .82, seed=2 + i, pal=("green", "olive", "deep")[i], fruit=22, r=.21))
        cr.append(crown((0, 0, 3.52), 1.05, ts[i].sway))
    n1 = big("ขุนนางปันผล", .62, "gold", (0, -1.7, .95))
    n2 = big("Dividend Aristocrats", .30, "white", (0, -1.75, .48))
    n3 = big("ขึ้นปันผลทุกปี 25 ปีขึ้นไป", .42, "white", (0, -1.75, .42), back="#c4302b")
    a, b, d = c.at("Dividend Aristocrats"), c.at("หรือขุนนาง"), c.at("และขึ้นปันผลทุกปี")
    simple_cam((0, -8.8, 1.9), (0, 0, 2.05), 39, .8, (0, 0, 1.6))

    def anim(t):
        for i, x in enumerate(ts):
            x.breathe(t)
            k = out(t, c.t0 + .5 + i * .3, .6)
            cr[i].location.z = 3.52 + 2.2 * (1 - k)
            scale(cr[i], 1.05 if k > 0 else 0)
        scale(n2, pop(t, a) * (1 - ease(t, d - .3, .3)))
        scale(n1, pop(t, b))
        n1.location.z = 1.02 + .27 * ease(t, d - .3, .4)
        scale(n3, pop(t, d))
    return anim


@shot("ch2", "ใครเลือกไม่ถูก", push=(1.0, 1.06), src="ที่มา: ProShares S&P 500 Dividend Aristocrats ETF, หนังสือชี้ชวน 2026")
def c2_etf(c):
    g, _ = meadow("day", seed=36, flat=8, back=9.)
    tb = empty(None, (0, .4, 0))
    obj(rbox("cr", (6.3, 3.6, .55), M("wood"), .08), tb, (0, 0, .30))
    obj(rbox("cr2", (6.0, 3.3, .1), M("soil"), .04), tb, (0, 0, .57))
    obj(rbox("cr3", (5.95, 3.25, .08), mat("turf", "#84bd4a", rough=.95, bump=.6, bscale=9), .03), tb, (0, 0, .62))
    ts = [Tree((-2.6 + (i % 8) * .743, -1.2 + (i // 8) * .62, .64), .27, seed=2 + i % 4, pal=("green", "deep", "olive", "autumn", "blossom")[(i * 7) % 5], fruit=9, r=.34, parent=tb) for i in range(40)]
    K.text("กองทุน ETF", .27, M("ink"), "Kanit-Bold", depth=.12, bevel=.014, parent=tb, loc=(0, -1.83, .27))
    f = Gardener((3.95, -.7, 0), -.55, 1.1)
    n = big("40 บริษัทขึ้นไป", .58, "gold", (0, .9, 2.16))
    n2 = big("ซื้อครั้งเดียว ได้ทั้งสวน", .32, "white", (0, .85, 1.7))
    a, b = c.at("อย่างน้อย 40"), c.at("เหมือนซื้อสวน")
    simple_cam((0, -9.4, 3.5), (0, 0, 1.12), 41, 1., (0, -.6, .8))

    def anim(t):
        for i, x in enumerate(ts):
            scale(x.root, .27 * pop(t, c.t0 + .1 + (i % 8 + i // 8) * .11, .4))
        scale(n, pop(t, a))
        scale(n2, pop(t, b))
        j = ease(t, a, .3)
        f.pose(L=(-.36, -.25, .2 + .35 * j), R=(.3, -.2, .1 + .5 * j), bob=.06 * j * abs(math.sin(t * 6)), blink=blink_at(t))
    return anim
