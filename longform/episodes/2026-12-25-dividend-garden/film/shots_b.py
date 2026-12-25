"""Chapters 3-6 and the closing."""
import math
import random

from film import shot
from stagekit import *  # noqa: F401,F403

HF = "ที่มา: Hartford Funds, The Power of Dividends (2026)"
HF2 = "ที่มา: Hartford Funds, Do Dividends Matter More When Markets Falter? (2026)"
BH = "ที่มา: จดหมายผู้ถือหุ้น Berkshire Hathaway ปี 2022 และ 2025"
IRS = "ที่มา: IRS และอนุสัญญาภาษีซ้อนไทย-สหรัฐฯ ข้อ 10"


def cheer(f, t, a, amp=.07, seed=0, L=(-.3, -.22, .1), R=(.3, -.22, .1), mood="happy"):
    """Idle that turns into a cheer at a."""
    j = ease(t, a, .35)
    f.pose(L=(L[0], L[1], L[2] + .5 * j), R=(R[0], R[1], R[2] + .5 * j), bob=amp * j * abs(math.sin(t * 6)), blink=blink_at(t, seed), tilt=(-.06, .04 * math.sin(t * 3 + seed), 0), mood=mood)


# ================= chapter 3 =================
@shot("ch3", "เก็บผลมาแล้ว", push=(1, 1.04))
def c3_choice(c):
    g, _ = meadow("day", seed=41)
    f = Gardener((0, -.3, 0), 0, 1.15)
    hc = coin(f.hip, (0, -.46, .34), (math.pi / 2, 0, 0), .2)
    wd = M("wood")
    obj(rbox("tt", (1.9, 1.1, .1), wd, .04), None, (-3.0, -.1, .72))
    for x in (-3.75, -2.25):
        for y in (-.5, .3):
            obj(rbox("tl", (.1, .1, .7), M("woodd"), .02), None, (x, y, .35))
    obj(lathe("plate", [(0, .0), (.3, .0), (.46, .06), (.47, .075), (.3, .03), (0, .03)], M("white")), None, (-3.0, -.25, .77))
    pl = [coin(None, (-3.0 + .15 * math.cos(i * 2.1), -.25 + .15 * math.sin(i * 2.1), .83 + i * .035), (.1 * i, .1, i), .16) for i in range(6)]
    obj(ball("so", .75, M("soil"), sub=4, squash=(1, .75, .24), disp=.15), None, (3.0, -.1, .04))
    sap = Tree((3.0, -.1, .15), 1.15, kind="sapling", seed=2, fruit=4, r=.10)
    a, b = c.at("กินให้หมด"), c.at("หรือเอาไปปลูก")
    s1 = sign("กินให้หมด", (-3.0, .95, 0), .1, 2.1, .6, .33, 1.75)
    s2 = sign("เอาไปปลูกต่อ", (3.0, .95, 0), -.1, 2.3, .6, .33, 2.05)
    simple_cam((0, -8.6, 1.9), (0, 0, 1.45), 42, .8, (0, -.3, 1))

    def anim(t):
        scale(s1, pop(t, a - .1))
        scale(s2, pop(t, b - .1))
        for i, o in enumerate(pl):
            scale(o, .16 * pop(t, a + i * .07, .3))
        scale(sap.root, 1.15 * pop(t, b + .2, .7))
        sap.breathe(t)
        lk = -.55 * ease(t, a, .3) * (1 - ease(t, b, .3)) + .55 * ease(t, b, .3)
        f.pose(L=(-.15, -.42, .28), R=(.15, -.42, .28), look=lk, blink=blink_at(t), mood="oh" if t < b else "happy", bob=.02 * abs(math.sin(t * 3)))
        hc.rotation_euler = (math.pi / 2, 0, .4 * math.sin(t * 2))
    return anim


@shot("ch3", "ถ้าเอาปันผลไปซื้อหุ้นเพิ่ม", fps=24, push=(1, 1))
def c3_compound(c):
    g, _ = meadow("gold", seed=42, trees=False, grass=2600, near=(0, 2), flat=13, flowers=160)
    for i, (x, y) in enumerate(((-13, 16), (-8, 19), (-2, 21), (4, 20), (10, 18), (15, 15), (-18, 13), (19, 12))):
        Tree((x, y, g.z(x, y)), 1.5, seed=3 + i % 3, pal=("green", "deep", "olive")[i % 3])
    pts = []
    rj = random.Random(8)
    for row, n_ in enumerate((1, 3, 5, 7, 9, 11, 12)):
        for j in range(n_):
            m = (j + 1) // 2 * (1 if j % 2 else -1) if n_ % 2 and row != 1 else (-1, 1, 0)[j] if row == 1 else j - 5.5
            pts.append((m * 1.55 + (rj.uniform(-.2, .2) if row else 0), .2 + row * 1.45 + (rj.uniform(-.2, .2) if row else 0)))
    a, b, d, e = c.at("ต้นใหม่ก็จะ"), c.at("จากหนึ่งต้น"), c.at("เป็นสองต้น"), c.at("เป็นสวน")
    w = c.at("ทบต้น")
    start = []
    for i in range(48):
        start.append(c.t0 - 2 if i == 0 else a + .6 if i == 1 else c.at("แล้วเอาผลนั้น") + .5 * (i - 2) if i < 4 else d + .3 + (i - 4) * .11 if i < 12 else e + (i - 12) * .055)
    ts = [Tree((x, y, 0), .72, seed=2 + i % 4, pal=("green", "olive", "deep", "green")[i % 4], fruit=14, r=.2, yaw=i) for i, (x, y) in enumerate(pts)]
    fl = [coin(None, (0, 0, -9), (0, 0, 0), .2) for _ in range(47)]
    f = Gardener((-2.0, -1.3, 0), .4, 1.)
    n = big("ทบต้น", 1.0, "gold", (.6, -2.6, .35))
    cam = camera(40)

    def anim(t):
        k = ease(t, a, e + 2.2 - a)
        aim(cam, mixv((0, -6.6, 1.9), (0, -11.8, 6.2), k), mixv((0, .4, 1.35), (0, 1.0, .9), k), (0, 0, .8), .8 + .8 * k)
        for i, x in enumerate(ts):
            if t < start[i] - .1:
                scale(x.root, 0)
                continue
            scale(x.root, .72 * out(t, start[i], .8))
            x.breathe(t)
            for j in range(len(x.fruit)):
                x.grow(j, pop(t, start[i] + .6 + j * .04, .3))
        for i, o in enumerate(fl):
            q = start[i + 1] - .75
            par = pts[max(0, i // 2)]
            to = pts[i + 1]
            o.location = arc(t, q, .75, (par[0], par[1] - .7, 1.9), (to[0], to[1], .05), 1.3) if q < t < q + .85 else (0, 0, -9)
            o.rotation_euler = (t * 8, t * 6, i)
        cheer(f, t, d)
        scale(n, pop(t, w))
    return anim


@shot("ch3", "มันต่างกันแค่ไหน", push=(1, 1.05), src=HF)
def c3_start(c):
    g, sun = meadow("day", seed=43)
    obj(ball("so", .8, M("soil"), sub=4, squash=(1, .75, .24), disp=.15), None, (-1.9, .3, .02))
    sap = Tree((-1.9, .3, .15), 1.7, kind="sapling", seed=2, fruit=3, r=.09)
    tr = Tree((-1.9, .3, 0), 1.0, seed=2, fruit=24, r=.19)
    m = big("10,000 ดอลลาร์", .55, "gold", (-1.9, -1.1, .22), maxw=3.6)
    sg = sign("S&P 500", (-3.62, .45, 0), .2, 1.35, .55, .29, .6)
    board = empty(None, (2.35, .2, 0))
    for x in (-1.25, 1.25):
        obj(rbox("po", (.14, .14, 2.6), M("woodd"), .03), board, (x, .1, 1.3))
    obj(rbox("bd", (2.9, .16, 1.25), mat("board", "#7c3f1d", rough=.6, coat=.2, bump=.3, bscale=4, stretch=(1, 9, 9)), .06), board, (0, 0, 1.95))
    yrs = list(range(1960, 2021, 5)) + [2025]
    ys = [K.text(str(y), .72, mat("txcream", COL["cream"], rough=.4, emit=.4), "Kanit-Black", depth=.1, bevel=.012, parent=board, loc=(0, -.12, 1.68)) for y in yrs]
    f = Gardener((.15, -.2, 0), -.4, 1.)
    a, p, q = c.at("เงิน 10,000"), c.at("ตั้งแต่ปี 1960"), c.at("ปี 2025")
    simple_cam((0, -8.8, 1.9), (0, 0, 1.6), 42, .8, (0, -.3, 1))

    def anim(t):
        scale(m, pop(t, a))
        scale(sg, pop(t, c.at("ลงทุนในดัชนี")))
        k = clamp((t - p) / (q - p + .3))
        i = min(len(yrs) - 1, int(k * (len(yrs) - 1) + 1e-6))
        for j, o in enumerate(ys):
            o.hide_render = j != i
        u = ease(t, p, q - p)
        scale(sap.root, 1.7 * pop(t, c.t0, .5) * (1 - ease(t, p, .5)))
        scale(tr.root, (.3 + .8 * u) if t > p else 0)
        tr.breathe(t)
        for j in range(24):
            tr.grow(j, pop(t, p + .4 + j * .09, .3))
        sun.rotation_euler.z = -.66 + (.5 * math.sin((t - p) * 4) if p < t < q + .3 else 0)
        f.pose(L=(-.32, -.1, .05), R=(.32, -.2, .1 + .3 * u), look=.5 * ease(t, p, .4), blink=blink_at(t), mood="oh" if p < t < q else "happy")
    return anim


def _towers(c, seed):
    g, _ = meadow("gold", seed=seed, flat=9, back=9., grass=1800)
    r, h = .55, .55 * .24
    pedestal((-3.1, .4, 0), .8, .3)
    pedestal((2.7, .4, 0), .8, .3)
    A = stack(6, r, (-3.1, .4, .3), 1)
    B = stack(40, r, (2.7, .4, .3), 2)
    f1 = Gardener((-4.65, -.1, 0), .3, 1., shirt="#d9822b", sash="#2f8f5b")
    f2 = Gardener((4.4, -.1, 0), -.3, 1.)
    s1 = sign("เก็บผลมากินทุกครั้ง", (-3.1, -1.2, 0), 0, 2.7, .55, .28, .12)
    s2 = sign("เอาผลไปปลูกต่อ", (2.7, -1.2, 0), 0, 2.5, .55, .30, .12)
    n1 = big("1.14 ล้าน", .62, "white", (-3.1, .1, 1.6), maxw=3.2)
    simple_cam((0, -13.2, 3.1), (0, 0, 2.55), 42, 1.3, (0, 0, 1.5))
    return g, A, B, f1, f2, s1, s2, n1, h


@shot("ch3", "ถ้าเก็บผลมากินทุกครั้ง", push=(1, 1.03), src=HF)
def c3_eat(c):
    g, A, B, f1, f2, s1, s2, n1, h = _towers(c, 44)
    a = c.at("1.14")
    for o in B:
        scale(o, 0)
    scale(s2, 0)
    ec = coin(f1.hip, (.1, -.4, .5), (math.pi / 2, 0, 0), .15)

    def anim(t):
        scale(s1, pop(t, c.t0 + .1))
        for i, o in enumerate(A):
            q = c.t0 + .8 + i * .38
            scale(o, .55 if t > q else 0)
            o.location.z = drop(t, q, 5.0, .3 + h * (.5 + i))
        scale(n1, pop(t, a))
        m = .5 + .5 * math.sin(t * 7)
        f1.pose(L=(-.1, -.34 - .05 * m, .38 + .12 * m), R=(.1, -.34 - .05 * m, .38 + .12 * m), mood="oh" if m > .5 else "happy", blink=blink_at(t))
        ec.location = (0, -.40 - .05 * m, .42 + .12 * m)
        f2.pose(blink=blink_at(t, 1), look=-.4)
    return anim


@shot("ch3", "แต่ถ้าเอาผลไปปลูกต่อ", push=(1, 1.04), at=(.55, .5), src=HF)
def c3_replant(c):
    g, A, B, f1, f2, s1, s2, n1, h = _towers(c, 44)
    a, b = c.at("7.58"), c.at("6.6 เท่า")
    n2 = big("7.58 ล้าน", .85, "gold", (.1, .2, 4.3), maxw=3.6)
    n3 = big("6.6 เท่า", .8, "red", (-.2, -.2, 2.55), maxw=2.8)
    pk = pop

    def anim(t):
        for i, o in enumerate(B):
            q = c.t0 + .3 + i * .075
            scale(o, .55 if t > q else 0)
            o.location.z = drop(t, q, .3 + h * (.5 + i) + 2.6, .3 + h * (.5 + i), 22)
        scale(s2, pk(t, c.t0 + .1))
        scale(n2, pk(t, a))
        scale(n3, pk(t, b))
        cheer(f2, t, a)
        f1.pose(mood="oh", look=.6, blink=blink_at(t, 1), tilt=(-.3 * ease(t, c.t0 + .8, 1), 0, 0))
    return anim


def _buffett(c, seed):
    g, s = meadow("gold", seed=seed, flat=8)
    tr = Tree((1.0, 3.2, 0), 1.08, kind="old", pal="green", seed=4, fruit=76, r=.23)
    armchair((-2.75, .2, 0), 1.05, .3)
    cola((-1.75, -.35, 0), .85, .1)
    return g, s, tr


@shot("ch3", "กลับมาที่บัฟเฟตต์", push=(1, 1.06), at=(.45, .52), src=BH)
def c3_buffett(c):
    g, _, tr = _buffett(c, 45)
    paper = empty(None, (-2.75, .05, .72), (-.9, 0, .3))
    obj(rbox("np", (.6, .02, .42), M("paper"), .008), paper)
    for i in range(5):
        obj(rbox("nl", (.48 if i else .3, .024, .03 if i else .06), M("ink"), .004), paper, (0, 0, .13 - i * .065))
    sg = sign("Coca-Cola", (1.55, -.7, 0), -.05, 2.3, .66, .37, .35)
    n = big("400 ล้านหุ้น", .55, "gold", (1.6, -.6, 1.55), maxw=3.4)
    y = big("ปี 1994", .42, "white", (1.6, -.6, 2.3), maxw=2.4)
    r = Rain(20, (3, 1.3), 4.4, .06, .22, 6, 2.6, centre=(1.0, 1.6))
    simple_cam((0, -8.9, 1.75), (0, 0, 1.95), 40, .8, (0, -.4, 1))

    def anim(t):
        tr.breathe(t, .006)
        r.at(t + 5)
        scale(sg, pop(t, c.at("คือ Coca-Cola")))
        scale(n, pop(t, c.at("400 ล้านหุ้น")))
        scale(y, pop(t, c.at("ในปี 1994")))
        paper.location.z = .72 + .015 * math.sin(t * 2)
    return anim


@shot("ch3", "ปีนั้นเก็บผลได้", push=(1, 1.04), src=BH)
def c3_grow(c):
    g, _ = meadow("gold", seed=46, flat=9, back=9., grass=1800)
    r, h = .5, .12
    pedestal((-2.6, .3, 0), .75, .3)
    pedestal((2.6, .3, 0), .75, .3)
    A, B = stack(3, r, (-2.6, .3, .3), 1), stack(33, r, (2.6, .3, .3), 2)
    s1, s2 = sign("ปี 1994", (-2.6, -1.1, 0), 0, 1.7, .55, .34, .12), sign("ปี 2025", (2.6, -1.1, 0), 0, 1.7, .55, .34, .12)
    a, b, d = c.at("75 ล้าน"), c.at("แต่โค้กขึ้นปันผล"), c.at("816")
    n1 = big("75 ล้าน", .5, "white", (-2.6, .1, 1.1), maxw=2.6)
    n2 = big("816 ล้าน", .85, "gold", (.05, -.2, 3.1), maxw=3.4)
    n3 = big("ดอลลาร์ต่อปี", .32, "white", (.05, -.25, 2.62), maxw=2.4)
    cola((0, -.9, 0), .95, .1)
    f = Gardener((4.3, -.3, 0), -.3, 1.)
    simple_cam((0, -11.6, 2.6), (0, 0, 2.15), 42, 1.2, (0, 0, 1.5))
    span = c.at("เก็บได้ปีละ") - b

    def anim(t):
        scale(s1, pop(t, c.t0 + .2))
        for i, o in enumerate(A):
            scale(o, r * pop(t, c.t0 + .5 + i * .2, .3))
        scale(n1, pop(t, a))
        scale(s2, pop(t, c.at("พอถึงปี 2025")))
        for i, o in enumerate(B):
            q = b + i * span / 33
            scale(o, r if t > q else 0)
            o.location.z = drop(t, q, .3 + h * (.5 + i) + 1.6, .3 + h * (.5 + i), 20)
        scale(n2, pop(t, d))
        scale(n3, pop(t, d + .3))
        cheer(f, t, d)
    return anim


@shot("ch3", "แปลว่าผลที่เก็บได้", push=(1, 1.04), src=BH)
def c3_sixty(c):
    g, _ = meadow("gold", seed=47, flat=9, back=9., grass=1800)
    r, h = .5, .12
    A, B = stack(26, r, (-3.2, .2, .0), 1), stack(16, r, (-1.5, .2, .0), 2)
    s1 = sign("ค่าต้นไม้ 1,300 ล้าน", (-3.45, -1.0, 0), .05, 2.15, .5, .25, .1)
    s2 = sign("ผลปีเดียว 816 ล้าน", (-1.15, -1.0, 0), -.05, 2.15, .5, .25, .1)
    tr = Tree((3.1, 2.6, 0), .92, kind="old", pal="green", seed=4, fruit=70, r=.25)
    a, b = c.at("63%"), c.at("และตัวต้นไม้เอง")
    n = big("63%", .9, "red", (-.35, -.1, 2.35), maxw=2.2)
    n2 = big("28,000 ล้าน", .72, "gold", (3.0, -.4, 1.5), maxw=3.6)
    n3 = big("มูลค่าต้นไม้วันนี้ (ดอลลาร์)", .28, "white", (2.9, -.45, 1.02), maxw=3.4)
    bar = obj(rbox("dash", (1.9, .05, .05), M("red"), .01), None, (-2.45, -.42, 16 * h))
    simple_cam((0, -10.2, 2.2), (0, 0, 1.95), 41, 1., (0, 0, 1.5))

    def anim(t):
        for i, o in enumerate(A):
            scale(o, r * pop(t, c.t0 - .2 + i * .02, .3))
        for i, o in enumerate(B):
            q = c.t0 + .9 + i * .07
            scale(o, r if t > q else 0)
            o.location.z = drop(t, q, h * (.5 + i) + 1.5, h * (.5 + i), 20)
        scale(s2, pop(t, c.t0 + .8))
        scale(s1, pop(t, c.at("ของค่าต้นไม้")))
        bar.scale = (max(1e-4, out(t, a - .3, .5)), 1, 1)
        scale(n, pop(t, a))
        tr.breathe(t, .006)
        scale(n2, pop(t, c.at("28,000")))
        scale(n3, pop(t, b + .2))
    return anim


@shot("ch3", "บทเรียนคือ", push=(1, 1.06), at=(.4, .5))
def c3_lesson(c):
    g, sun = meadow("gold", seed=48, hs=(8.5, 10, -.5))
    tr = Tree((-2.2, 1.4, 0), 1.4, seed=2, fruit=40, r=.18)
    f = Gardener((-.75, -.2, -.24), .15, 1.05)
    hg = empty(None, (2.3, -.3, 0))
    wd = M("woodd")
    for z in (.07, 2.05):
        obj(lathe("hb", [(0, -.07), (.62, -.07), (.66, 0), (.62, .07), (0, .07)], wd), hg, (0, 0, z))
    for i in range(4):
        a_ = TAU * i / 4 + .78
        obj(tube("hp", [(.55 * math.cos(a_), .55 * math.sin(a_), .1), (.55 * math.cos(a_), .55 * math.sin(a_), 2.0)], .045, wd), hg)
    glass = mat("glassh", "#dff4ff", rough=.03, alpha=.10, coat=.6)
    obj(lathe("hgl", [(.02, .14), (.42, .16), (.48, .42), (.36, .78), (.06, 1.06), (.36, 1.34), (.48, 1.70), (.42, 1.96), (.02, 1.98)], glass, cap=False), hg)
    top = [coin(hg, (.24 * math.cos(i * 2.4) * (i / 20) ** .5, .24 * math.sin(i * 2.4) * (i / 20) ** .5, 1.32 + i * .018), (.3 * math.sin(i), .3 * math.cos(i), i), .135) for i in range(22)]
    a, b = c.at("ให้ดูว่าผลดกขึ้น"), c.at("แล้วให้เวลา")
    n = big("เวลา", .7, "gold", (2.3, -.5, 2.45))
    simple_cam((0, -8.7, 1.8), (0, 0, 1.65), 42, .8, (0, -.3, 1))

    def anim(t):
        tr.breathe(t)
        for j in range(40):
            tr.grow(j, .55 if t < a else .55 + .6 * pop(t, a + j * .05, .3))
        sun.rotation_euler.z = -.75 + .4 * ease(t, b, 3.)
        for i, o in enumerate(top):
            q = c.t0 + .4 + (21 - i) * .3
            z0 = 1.32 + i * .018
            k = 21 - i
            o.location.z = z0 if t < q else drop(t, q, z0, .22 + k * .018, 6)
            if t > q:
                o.location.x, o.location.y = .2 * math.cos(k * 2.4) * clamp((t - q) * 2.5) * (k / 20) ** .5, .2 * math.sin(k * 2.4) * (k / 20) ** .5
        f.legs[0].rotation_euler = f.legs[1].rotation_euler = (0, 0, 0)
        f.pose(L=(-.3, -.2, .02), R=(.3, -.2, .02), look=.3 + .2 * math.sin(t * .8), blink=blink_at(t), tilt=(-.12, .05 * math.sin(t * 1.5), 0))
        for lg in f.legs:
            lg.rotation_euler = (-1.35, 0, 0)
        scale(n, pop(t, b + .2))
    return anim


# ================= chapter 4 =================
def storm(c, seed, n=420, **kw):
    g, sun = meadow("storm", seed=seed, flowers=50, col=("#5f9150", "#8bb35f"), **kw)
    return g, sun, raindrops(n)


@shot("ch4", "แต่สวนไม่ได้", push=(1, 1.06))
def c4_arrive(c):
    g, sun = meadow("day", seed=51, flowers=60, clouds=False)
    w = bpy.context.scene.world.node_tree.nodes
    bg = next(n for n in w if n.type == "BACKGROUND")
    tr = Tree((-2.3, 1.2, 0), 1.35, seed=2, fruit=28, r=.18)
    t2 = Tree((2.8, 1.8, 0), 1.25, seed=3, fruit=22, r=.18, pal="deep")
    f = Gardener((.4, -.5, 0), 0, 1.1)
    cl = [cloud((x, y, z), s, i, storm=True) for i, (x, y, z, s) in enumerate(((-4.5, 7, 5.6, 1.7), (1, 8, 6.1, 1.9), (6, 7, 5.6, 1.7), (-9.5, 9, 6.4, 1.9), (10.5, 9, 6.3, 1.8), (-1.5, 4, 5.2, 1.1)))]
    p0 = [Vector(o.location) for o in cl]
    rain = raindrops(420)
    a, b = c.at("บางปีพายุ"), c.at("แล้วต้นปันผล")
    e0 = sun.data.energy
    simple_cam((0, -8.8, 1.7), (0, 0, 1.8), 41, .8, (0, -.4, 1))

    def anim(t):
        k = ease(t, a - .9, 1.6)
        for i, o in enumerate(cl):
            o.location = p0[i] + Vector(((-1) ** i * 14 * (1 - k), 0, 1.5 * (1 - k)))
        sun.data.energy = e0 * (1 - .78 * k)
        bg.inputs[1].default_value = 1. - .45 * k
        fl = 1 if a + 1.5 < t < a + 1.62 or a + 1.8 < t < a + 1.88 else 0
        if fl:
            bg.inputs[1].default_value = 1.8
        rain(t, ease(t, a + .3, 1.2) if t > a + .3 else -1)
        for x in (tr, t2):
            x.breathe(t, .012 + .03 * k, (0, .16 * k))
        f.pose(L=(-.3 + .02 * k, -.2, .05 + .72 * k), R=(.3, -.2, .05 + .72 * k), mood="oh" if k > .5 else "happy", tilt=(.12 * k, .06 * math.sin(t * 7) * k, 0), lean=.10 * k, blink=blink_at(t))
    return anim


@shot("ch4", "Hartford ดูทุกครั้ง", push=(1, 1.05), src=HF2)
def c4_ten(c):
    g, sun, rain = storm(c, 52)
    sg = sign("S&P 500", (0, .6, 0), 0, 3.0, .95, .55, 1.78)
    ar = arrow((-2.9, -.2, 1.9), 1.35, "red")
    n = big("ร่วง 10% ขึ้นไป", .68, "red", (.55, -.9, .45), maxw=4.6)
    n2 = big("ทุกครั้ง ตั้งแต่ปี 1973", .33, "white", (.55, -.95, 1.36), maxw=3.6)
    a, b = c.at("ร่วงตั้งแต่"), c.at("นับจากปี 1973")
    tr = Tree((4.6, 2.2, 0), 1.2, seed=3, fruit=20, r=.18, pal="deep")
    simple_cam((0, -8.8, 1.7), (0, 0, 1.6), 41, .8, (0, -.4, 1))

    def anim(t):
        rain(t)
        tr.breathe(t, .04, (0, .14))
        scale(sg, pop(t, c.t0 + .3))
        sg.rotation_euler = (0, .03 * math.sin(t * 5), 0)
        ar.location.z = 1.9 + 4 * (1 - out(t, a - .25, .3))
        scale(ar, 1.35 if t > a - .25 else 0)
        scale(n, pop(t, a))
        scale(n2, pop(t, b))
    return anim


@shot("ch4", "หุ้นที่ไม่จ่ายปันผล ร่วง", push=(1, 1.04), src=HF2)
def c4_lean(c):
    g, sun, rain = storm(c, 53, back=9.)
    a = Tree((-2.6, 1.0, 0), 1.0, seed=3, fruit=0, pal="sick")
    b = Tree((2.4, 1.0, 0), 1.0, seed=2, fruit=26, r=.2, pal="green")
    s1 = sign("ไม่จ่ายปันผล", (-2.6, -.9, 0), 0, 2.2, .55, .31, .55)
    s2 = sign("จ่ายปันผล", (2.4, -.9, 0), 0, 2.0, .55, .33, .55)
    n1 = big("−28.2%", .74, "red", (-2.35, -2.2, .14), maxw=2.7)
    n2 = big("−14.4%", .74, "gold", (2.2, -2.2, .14), maxw=2.7)
    n3 = big("ร่วงแค่ราวครึ่งเดียว", .36, "white", (2.0, .2, 3.5), maxw=3.4)
    p, q, r = c.at("28.2%"), c.at("14.4%"), c.at("หรือประมาณครึ่ง")
    gm = mat("guide", "#ffffff", rough=.5, emit=.8)
    for x in (-2.6, 2.4):
        for i in range(9):
            obj(rbox("gd", (.035, .035, .2), gm, .01), None, (x, .1, .35 + i * .42))
    simple_cam((0, -9.9, 2.0), (0, 0, 1.8), 41, .9, (0, 0, 1))

    def anim(t):
        rain(t)
        k1, k2 = out(t, p - .9, 1.), out(t, q - .9, 1.)
        w = .012 * math.sin(t * 6)
        a.sway.rotation_euler = (0, math.radians(28.2) * k1 + w, 0)
        b.breathe(t, .012, (0, math.radians(14.4) * k2))
        scale(s1, pop(t, c.t0 + .1))
        scale(s2, pop(t, c.at("ส่วนหุ้นที่จ่าย")))
        scale(n1, pop(t, p - .1))
        scale(n2, pop(t, q - .1))
        scale(n3, pop(t, r))
    return anim


@shot("ch4", "ต้นปันผลไม่ได้ทนพายุ", push=(1, 1.06), at=(.45, .5))
def c4_catch(c):
    g, sun, rain = storm(c, 54)
    tr = Tree((-1.7, 1.3, 0), 1.4, seed=2, fruit=34, r=.19)
    f = Gardener((2.2, -.6, 0), -.45, 1.1)
    um = umbrella(f.hip, (.30, -.24, .34), 1.05)
    bk, _x = basket(None, (-.35, -.8, 0), 1.35, 0)
    cs = [coin(None, (0, 0, -9), (0, 0, i), .15) for i in range(26)]
    a = c.at("ก็ยังมีผลหล่น")
    simple_cam((0, -8.5, 1.7), (0, 0, 1.6), 42, .8, (0, -.4, 1))

    def anim(t):
        rain(t)
        tr.breathe(t, .03, (0, .13 + .03 * math.sin(t * 1.7)))
        for i, o in enumerate(cs):
            q = a - 2.2 + i * .26
            rr = .36 * ((i * .618) % 1) ** .5
            x, y = -.35 + rr * math.cos(i * 2.4), -.8 + rr * math.sin(i * 2.4)
            o.location = (x, y, drop(t, q, 3.1, .34 + i * .012)) if t > q else (0, 0, -9)
            o.rotation_euler = (.4 * math.sin(i * 3), .4 * math.cos(i * 5), i) if t > q + .8 else (t * 6, t * 5, i)
        j = ease(t, a, .4)
        f.pose(L=(-.34, -.22, .05 + .45 * j), R=(.30, -.24, .32), mood="happy", bob=.05 * j * abs(math.sin(t * 5)), blink=blink_at(t), look=-.1)
        um.rotation_euler = (0, .06 * math.sin(t * 3), 0)
    return anim


@shot("ch4", "อย่างช่วงปี 2000", push=(1, 1.04), src=HF)
def c4_decade(c):
    g, sun, rain = storm(c, 55, n=260)
    y = big("ปี 2000–2009", .5, "white", (0, .3, 3.05), maxw=4.)
    s1 = sign("ผลตอบแทนรวม 10 ปี", (-2.6, -.4, 0), .08, 2.9, .6, .28, .25)
    s2 = sign("ปันผล", (2.5, -.4, 0), -.08, 2.0, .6, .38, .25)
    ar = arrow((-4.0, -.3, 1.75), .75, "red")
    n1 = big("ติดลบ", .75, "red", (-2.25, -.3, 1.35), maxw=2.6)
    n2 = big("+1.8% ต่อปี", .7, "gold", (2.6, -.3, 1.35), maxw=3.0)
    a, b, d = c.at("ที่ผลตอบแทนรวม"), c.at("ติดลบ"), c.at("1.8%")
    cs = [coin(None, (0, 0, -9), (0, 0, i), .16) for i in range(20)]
    f = Gardener((-.1, .1, 0), 0, .9)
    um = umbrella(f.hip, (.30, -.24, .34), 1.05)
    simple_cam((0, -8.9, 1.9), (0, 0, 1.6), 41, .8, (0, -.4, 1))

    def anim(t):
        rain(t)
        um.rotation_euler = (0, .06 * math.sin(t * 3), 0)
        f.pose(L=(-.30, -.2, .05 + .45 * ease(t, d, .4)), R=(.30, -.24, .32), mood="sad" if b < t < d else "happy" if t >= d else "oh", look=-.3 * ease(t, b, .4) + .6 * ease(t, d, .4), blink=blink_at(t), tilt=(.06, 0, 0))
        scale(y, pop(t, c.t0 + .2))
        scale(s1, pop(t, a))
        scale(n1, pop(t, b))
        scale(ar, .75 * pop(t, b + .1))
        scale(s2, pop(t, c.at("ปันผลก็ยัง")))
        scale(n2, pop(t, d))
        for i, o in enumerate(cs):
            q = d + i * .1
            o.location = (1.1 + (i * .618 % 1) * 2.9, -.9 - .5 * ((i * .37) % 1), drop(t, q, 4.5, .06)) if t > q else (0, 0, -9)
    return anim


@shot("ch4", "เงินสดที่เข้ามาเรื่อยๆ", push=(1, 1.06), at=(.5, .5))
def c4_calm(c):
    g, sun, rain = storm(c, 56, n=300)
    tr = Tree((-.9, 1.7, 0), 1.45, seed=2, fruit=34, r=.19)
    f = Gardener((.9, -.35, -.24), -.05, 1.15)
    um = umbrella(f.hip, (.32, -.16, .34), 1.15)
    cp = coin(f.hip, (-.16, -.42, .32), (math.pi / 2, 0, .2), .17)
    ax = empty(None, (-2.6, -.7, 0), (0, 1.15, .3))
    obj(tube("ah", [(0, 0, 0), (.02, 0, .6), (0, 0, 1.25)], .045, M("wood"), smooth_n=4), ax)
    obj(rbox("ab", (.5, .07, .3), M("steel"), .03), ax, (.16, 0, 1.12))
    simple_cam((0, -8.2, 1.55), (0, 0, 1.45), 42, .7, (.6, -.3, .8))

    def anim(t):
        rain(t, 1 - .7 * ease(t, c.t0 + 2.5, 3))
        tr.breathe(t, .02, (0, .09))
        f.pose(L=(-.18, -.42, .28), R=(.32, -.16, .32), blink=blink_at(t), tilt=(-.05, .07 * math.sin(t * 2), 0), look=.15 * math.sin(t))
        for lg in f.legs:
            lg.rotation_euler = (-1.35 + .12 * math.sin(t * 3), 0, 0)
        cp.rotation_euler = (math.pi / 2, 0, .4 * math.sin(t * 2))
        um.rotation_euler = (0, .04 * math.sin(t * 2.5), 0)
    return anim


def _spire(c, seed):
    g, _ = meadow("gold", seed=seed, flat=10, back=11., grass=2000)
    r, h = .5, .12
    pedestal((1.6, .6, 0), .95, .35)
    pedestal((-3.0, .6, 0), .95, .35)
    A = stack(174, r, (1.6, .6, .35), 3)
    B = stack(9, r, (-3.0, .6, .35), 4)
    return g, A, B, r, h


@shot("ch4", "พอมองยาวๆ", fps=24, push=(1, 1), src=HF)
def c4_spire(c):
    g, A, B, r, h = _spire(c, 57)
    for o in B:
        scale(o, 0)
    s2 = sign("หุ้นที่ขึ้นปันผล", (1.6, -1.1, 0), 0, 2.5, .6, .33, .15)
    a, b, d = c.at("เงิน 100 ดอลลาร์"), c.at("จะกลายเป็น"), c.at("17,375")
    n0 = big("100 ดอลลาร์ ปี 1973", .42, "white", (1.6, -.5, 1.55), maxw=3.6)
    n = big("17,375", .95, "gold", (-1.75, .4, 20.5), maxw=4.2)
    n2 = big("ดอลลาร์ ในปี 2025", .4, "white", (-1.75, .35, 19.9), maxw=3.6)
    f = Gardener((3.55, -.5, 0), -.4, 1.05)
    cl = [cloud(p, s, i) for i, (p, s) in enumerate((((-5, 9, 11), 1.3), ((7, 8, 14), 1.4), ((-11, 14, 23.5), 1.5), ((8.5, 10, 20.5), 1.3)))]
    del cl
    cam = camera(42)
    H = 174 * h

    def anim(t):
        k = clamp((t - a - .8) / (d - a - .9))
        k = k * k * (3 - 2 * k)
        top = H * k
        for i, o in enumerate(A):
            zt = .35 + h * (.5 + i)
            on = top + .12 >= h * i and t > a - .1
            scale(o, r if on else 0)
            o.location.z = zt + max(0., h * i - top + .12) * 2 if on else zt
        zc = max(0., top - 1.4)
        aim(cam, (0, -9.6, 1.9 + zc * .985), (0, 0, 1.65 + zc), (1.6, .3, 1.2 + zc), 1.)
        scale(s2, pop(t, a - .2))
        scale(n0, pop(t, a) * (1 - ease(t, b, .3)))
        scale(n, pop(t, d))
        scale(n2, pop(t, d + .5))
        f.pose(tilt=(-.45 * ease(t, a + 1.5, 1.5), 0, 0), mood="oh", blink=blink_at(t), L=(-.3, -.2, .3), R=(.3, -.2, .3))
    return anim


@shot("ch4", "ส่วนกลุ่มที่ไม่จ่าย", push=(1, 1.03), at=(.4, .7), src=HF)
def c4_wide(c):
    g, A, B, r, h = _spire(c, 57)
    a, b, d = c.at("888"), c.at("แต่อย่าลืม"), c.at("และบางช่วง")
    n1 = big("888 ดอลลาร์", 1.9, "red", (-9.2, -.3, 4.4), maxw=11.5)
    n1b = big("ไม่จ่ายปันผล", 1.15, "white", (-9.2, -.35, 2.6), maxw=9)
    n2 = big("17,375 ดอลลาร์", 2.1, "gold", (10.8, .2, 17.6), maxw=13.6)
    n2b = big("ขึ้นปันผลทุกปี", 1.15, "white", (10.2, .15, 15.8), maxw=9)
    s = sign("อดีต ไม่ได้รับประกันอนาคต", (9.6, -1.5, 0), 0, 11.0, 2.4, 1.02, 1.6)
    for i in range(174):
        A[i].scale = (.8, .8, r)
        A[i].location.z = .35 + h * (.5 + i)
    for o in B:
        o.scale = (.8, .8, r)
    for i, (p, q) in enumerate((((-13, 14, 12), 2.2), ((19, 16, 12.5), 2.2), ((-10, 15, 20), 2.0))):
        cloud(p, q, i)
    simple_cam((0, -42, 10.6), (0, 0, 11.4), 42, 6, (0, 0, 4))

    def anim(t):
        for i, o in enumerate(B):
            q = c.t0 + .2 + i * .12
            o.scale = (.8, .8, r) if t > q else (1e-4,) * 3
            o.location.z = drop(t, q, 8, .35 + h * (.5 + i), 22)
        scale(n2, 1)
        scale(n2b, 1)
        scale(n1b, pop(t, c.t0 + .6))
        scale(n1, pop(t, a))
        scale(s, pop(t, b))
    return anim


# ================= chapter 5 =================
EER = dict(pals=("poison", "deep", "sick", "poison"), col=("#7fae7a", "#b3cf8c"), fruit=6)


@shot("ch5", "ทีนี้มาถึงต้นไม้พิษ", push=(1, 1.07), at=(.45, .5))
def c5_bait(c):
    g, _ = meadow("eerie", seed=61, **EER)
    tr = Tree((-1.7, 1.2, 0), 1.4, kind="twisted", pal="poison", seed=5, fruit=70, r=.2)
    fc = face(tr, 1.4, 1.0, -.43)
    light((-1.5, -1.4, .4), (-1.5, 1, 2.5), 1.6, 70, "#d06bff")
    sg = sign("อัตราปันผลสูงสุด!", (1.25, .7, 0), -.08, 2.9, .72, .33, 1.35)
    mushrooms([(-3.4, -.6, 1.2), (-3.9, -.1, .8), (.2, -.4, .8), (3.9, .5, 1.1), (3.4, -.9, .7)], g)
    f = Gardener((4.6, -.9, 0), -1.3, 1.1)
    a, b, d = c.at("มือใหม่เดินเข้าสวน"), c.at("ก็คว้าต้นนั้น"), c.at("นี่แหละกับดัก")
    cg = [obj(tube("bar", [(-1.7 + 1.5 * math.cos(TAU * i / 14), 0, 0), (-1.7 + 1.5 * math.cos(TAU * i / 14), 0, 3.6)], .05, M("steel")), None, (0, -.9 + .9 * math.sin(TAU * i / 14), 0)) for i in range(0)]
    del cg
    n = big("กับดัก!", .72, "red", (2.3, .2, 2.72), maxw=2.6)
    simple_cam((0, -8.4, 1.6), (0, 0, 1.7), 42, .8, (-.3, 0, 1.2))

    def anim(t):
        tr.breathe(t, .02)
        k = ease(t, a, b - a + .3)
        f.root.location.x = 4.9 - 4.6 * k
        run = 0 < k < 1
        g_ = ease(t, d, .3)
        f.pose(L=(-.2, -.46, .42 + .1 * math.sin(t * 9) * run), R=(.2, -.46, .42 - .1 * math.sin(t * 9) * run), walk=t * 2.2 if run else None, mood="oh" if g_ > .3 else "happy", blink=blink_at(t), lean=.10 * run - .12 * g_, tilt=(-.2, 0, 0))
        scale(sg, pop(t, c.at("เห็นต้นไหน")))
        for i, e in enumerate(fc):
            e.scale = (1, 1, max(1e-4, pop(t, d - .1 + .1 * (i == 2), .25)))
        scale(n, pop(t, d))
    return anim


def _sick(c, seed, sk):
    g, sun = meadow(sk, seed=seed)
    a = Tree((-1.6, 1.0, 0), 1.3, seed=2, fruit=0)
    b = Tree((-1.6, 1.0, 0), 1.3, seed=2, fruit=0, pal="sick")
    cs = [coin(None, (-3.0 + i * .55, -1.0, .68), (math.pi / 2 - .15, 0, .1 * (i - 1)), .34) for i in range(3)]
    s = sign("ปันผล 3 ดอลลาร์", (-2.45, -1.5, 0), 0, 2.1, .46, .26, .04)
    obj(rbox("crt", (1.9, .7, .34), M("wood"), .04), None, (-2.45, -.95, .17))
    f = Gardener((.75, -.35, 0), -.4, 1.)
    simple_cam((0, -8.6, 1.8), (0, 0, 1.6), 42, .8, (0, -.4, 1))
    return g, sun, a, b, cs, s, f


@shot("ch5", "จำสูตรได้ไหม", push=(1, 1.04))
def c5_three(c):
    g, sun, a, b, cs, s, f = _sick(c, 62, "day")
    scale(b.root, 0)
    pr = tag("ราคา 100 ดอลลาร์", (-1.6, -1.0, 1.85), .28)
    n = big("3%", 1.2, "gold", (2.6, -.4, 1.1), maxw=2.3)
    l_ = big("อัตราปันผล", .34, "white", (2.6, -.45, .58), maxw=2.4)
    p, q, r = c.at("ต้นนี้เคยราคา"), c.at("ให้ผล 3"), c.at("คือ 3%")

    def anim(t):
        a.breathe(t)
        scale(pr, pop(t, p))
        pr.rotation_euler = (0, .05 * math.sin(t * 2.2), 0)
        for i, o in enumerate(cs):
            scale(o, .34 * pop(t, q + i * .12))
        scale(s, pop(t, q))
        scale(n, pop(t, r))
        scale(l_, pop(t, r + .15))
        f.pose(L=(-.3, -.2, .1), R=(.2, -.35, .5 if t < p else .1), look=.3 * ease(t, r, .3), blink=blink_at(t), tilt=(-.08, .12 if t < p else 0, 0))
    return anim


@shot("ch5", "วันหนึ่งธุรกิจมีปัญหา", push=(1, 1.05))
def c5_six(c):
    g, sun, a, b, cs, s, f = _sick(c, 62, "eerie")
    p1 = tag("ราคา 100 ดอลลาร์", (-1.6, -1.0, 1.85), .28)
    p2 = tag("ราคา 50 ดอลลาร์", (-1.6, -1.01, 1.85), .28, col="red")
    n1 = big("3%", 1.2, "gold", (2.6, -.4, 1.1), maxw=2.3)
    n2 = big("6%", 1.3, "red", (2.5, -.4, 1.1), maxw=2.4)
    l_ = big("อัตราปันผล", .34, "white", (2.6, -.45, .58), maxw=2.4)
    ar = arrow((.45, .2, 2.35), .55, "red")
    m, w, r, z = c.at("ธุรกิจมีปัญหา"), c.at("ราคาร่วง"), c.at("6%"), c.at("ทั้งที่ต้น")
    lv = leaf_drop((-1.6, .4), 40)
    fc = face(b, 1.1, .85, -.36)

    def anim(t):
        k = ease(t, m, 1.6)
        a.breathe(t)
        b.breathe(t, .02, (.0, .10 * k))
        scale(a.root, 1.3 if k < .5 else 0)
        scale(b.root, 1.3 * (1 - .12 * ease(t, m + .8, 2)) if k >= .5 else 0)
        lv(t, m + .6)
        d = ease(t, w, .4)
        scale(p1, 1 - d)
        scale(p2, pop(t, w + .35))
        scale(ar, .55 * pop(t, w + .5) * (1 - ease(t, r + 1.5, .4)))
        scale(n1, 1 - ease(t, r - .25, .2))
        scale(n2, pop(t, r))
        n2.rotation_euler = (0, .04 * math.sin(t * 9) * ease(t, r, .2), 0)
        for i, e in enumerate(fc):
            e.scale = (1, 1, max(1e-4, pop(t, z + .1 * (i == 2), .3)))
        h = ease(t, r + .2, .4) * (1 - ease(t, z, .3))
        f.pose(L=(-.3, -.25, .1 + .5 * h), R=(.3, -.25, .1 + .5 * h), look=.5 * h, mood="happy" if h > .4 else "sad" if t > z else "oh", blink=blink_at(t))
    return anim


def leaf_drop(centre, n, z=3.0, seed=2, pal="sick"):
    rd = random.Random(seed)
    col = {"sick": "#c9b04a", "poison": "#a95fd6"}[pal]
    me = mesh("lf", [(-.09, 0, 0), (0, .045, .012), (.09, 0, 0), (0, -.045, .012)], [(0, 3, 2, 1)], mat("lfd" + pal, col, rough=.6, trans=.3))
    L = [(obj(me, None, (0, 0, -9)), rd.uniform(-1.4, 1.4), rd.uniform(-1., .6), rd.uniform(0, 2.5), rd.uniform(0, 6)) for _ in range(n)]

    def at(t, a):
        for o, x, y, d, p in L:
            u = t - a - d
            if u < 0:
                o.location = (0, 0, -9)
                continue
            zz = max(.05, z - .4 * (p / 6) - u * .95)
            fl = zz <= .051
            uu = min(u, (z - .4 * (p / 6) - .05) / .95)
            o.location = (centre[0] + x + .22 * math.sin(uu * 3 + p), centre[1] + y, zz)
            o.rotation_euler = (0, 0, p) if fl else (.8 * math.sin(uu * 4 + p), .8 * math.cos(uu * 3), p + uu)
    return at


@shot("ch5", "ตัวอย่างจริงคือ Walgreens", push=(1, 1.05), src="ที่มา: Walgreens, รายงานต่อ SEC ม.ค. 2024 และ เม.ย. 2025")
def c5_wba(c):
    g, _ = meadow("storm", seed=63, flowers=20, col=("#7a9a5c", "#a5b871"), pals=("sick", "deep", "sick", "olive"), fruit=0)
    st = empty(None, (-2.45, 1.2, 0), (0, 0, .12))
    obj(rbox("sw", (3.0, 1.8, 1.9), mat("brickw", "#e8dcc6", rough=.8), .05), st, (0, 0, .95))
    obj(rbox("srf", (3.2, 2.0, .16), M("woodd"), .04), st, (0, 0, 1.96))
    aw = []
    for i in range(10):
        aw.append(obj(rbox("aw", (.3, .55, .05), M("red") if i % 2 else M("white"), .015), st, (-1.35 + i * .3, -1.12, 1.32), (.5, 0, 0)))
    obj(rbox("sd", (.6, .06, 1.1), mat("sdr", "#3f6d8c", rough=.2, coat=.6), .02), st, (.75, -.92, .56))
    obj(rbox("swn", (1.3, .06, .75), mat("win", "#ffe9a8", rough=.2, emit=.8), .02), st, (-.6, -.92, .75))
    obj(rbox("sbb", (2.7, .1, .46), M("paper"), .04), st, (0, -.98, 1.70))
    w_ = K.text("Walgreens", .29, M("ink"), "Kanit-Bold", depth=.05, bevel=.008, parent=st, loc=(0, -1.05, 1.60))
    del w_
    pill_bottle((-.35, -.35, 0), .85, .2)
    a, b = c.at("ลดปันผลลง"), c.at("ก็หยุดจ่าย")
    cs = stack(25, .38, (.95, -.1, 0), 3)
    n1 = big("−48%", 1.0, "red", (2.85, -.3, 1.45), maxw=2.2)
    l1 = big("ม.ค. 2024", .32, "white", (2.85, -.35, 2.4), maxw=2.0)
    n2 = big("หยุดจ่าย", .7, "red", (2.75, -.3, 1.45), maxw=2.4)
    l2 = big("ม.ค. 2025", .32, "white", (2.75, -.35, 2.3), maxw=2.0)
    s = sign("ปันผล", (.95, -1.0, 0), 0, 1.3, .42, .26, .05)
    simple_cam((0, -8.9, 1.9), (0, 0, 1.55), 41, .8, (0, -.4, 1))

    def anim(t):
        scale(s, 1)
        for i, o in enumerate(cs):
            q = a + (24 - i) * .05 if i >= 13 else b + (12 - i) * .07
            u = clamp((t - q) / .55)
            o.location = (.95 + (1.4 + .5 * math.sin(i * 3)) * u, -.1 - 1.6 * u, .38 * .24 * (.5 + i) * (1 - u) + 1.2 * u * (1 - u) * 2)
            o.rotation_euler = (5 * u, 3 * u, i)
            scale(o, .38 * pop(t, c.t0 + .3 + i * .02, .3) * (1 - ease(t, q + .4, .3)))
        k = ease(t, b - .4, .3)
        scale(n1, pop(t, c.at("48%")) * (1 - ease(t, c.at("ต้นปี 2025") - .35, .3)))
        scale(l1, pop(t, c.at("ต้นปี 2024")) * (1 - ease(t, c.at("ต้นปี 2025") - .35, .3)))
        scale(l2, pop(t, c.at("ต้นปี 2025")))
        scale(n2, pop(t, b))
    return anim


@shot("ch5", "แม้แต่ Intel", push=(1, 1.06), src="ที่มา: Intel, รายงานต่อ SEC ส.ค. 2024")
def c5_intel(c):
    g, _ = meadow("storm", seed=64, flowers=20, col=("#7a9a5c", "#a5b871"), pals=("sick", "deep", "sick", "olive"), fruit=0)
    ch = empty(None, (-1.9, .2, .95), (.95, 0, .35))
    obj(rbox("pcb", (2.3, 2.3, .16), mat("pcb", "#1f7a5a", rough=.4, coat=.5), .06), ch)
    obj(rbox("die", (1.35, 1.35, .16), M("steel"), .08), ch, (0, 0, .13))
    for i in range(9):
        for s_ in (-1, 1):
            obj(rbox("pin", (.09, .3, .05), M("goldr"), .012), ch, (-.96 + i * .24, s_ * 1.2, 0))
            obj(rbox("pin2", (.3, .09, .05), M("goldr"), .012), ch, (s_ * 1.2, -.96 + i * .24, 0))
    K.text("Intel", .42, M("ink"), "Kanit-Bold", depth=.04, bevel=.006, parent=ch, loc=(0, -.14, .22), rot=(0, 0, 0))
    tr, cr, core, pts = G.tree_mesh("round", "sick", 3, 12000)
    obj(tr, None, (2.6, 1.6, 0), (0, 0, .4), 1.35)
    cs = [coin(None, (0, 0, -9), (0, 0, i), .2) for i in range(5)]
    n = big("หยุดจ่ายปันผล", .62, "red", (2.1, -.8, 1.66), maxw=3.1)
    n2 = big("ตั้งแต่ปลายปี 2024", .33, "white", (2.15, -.85, 1.15), maxw=2.8)
    f = Gardener((.1, -1.0, 0), .3, .85)
    a = c.at("ก็หยุดจ่าย")
    lv = leaf_drop((2.6, .9), 30)
    simple_cam((0, -8.7, 1.8), (0, 0, 1.6), 42, .8, (0, -.4, 1))

    def anim(t):
        ch.rotation_euler = (.95 + .04 * math.sin(t * 1.4), 0, .35 + .06 * math.sin(t))
        lv(t, c.t0 - 1.)
        for i, o in enumerate(cs):
            q = c.t0 + .4 + i * .3
            o.location = (1.8 + i * .4, .4, drop(t, q, 3.2, .05)) if t > q else (0, 0, -9)
            scale(o, .2 * (1 - ease(t, a, .4)))
        scale(n, pop(t, a))
        scale(n2, pop(t, c.at("ตั้งแต่ปลายปี")))
        f.pose(mood="sad" if t > a else "oh", blink=blink_at(t), tilt=(.12, 0, 0), look=.3)
    return anim


@shot("ch5", "กลุ่มที่ลดหรือเลิก", push=(1, 1.04), src=HF)
def c5_sixty(c):
    g, _ = meadow("eerie", seed=65, back=9., grass=1600, **EER)
    obj(rbox("tbl", (7.4, 2.1, .3), M("wood"), .08), None, (0, .2, .15))
    cs = []
    for k in range(10):
        cs.append(stack(10, .29, (-3.0 + k * .665, .2, .3), k))
    n1 = big("100 ดอลลาร์", .72, "gold", (0, .4, 2.0), maxw=4.6)
    n2 = big("เหลือ 60 ดอลลาร์", .85, "red", (0, .4, 2.0), maxw=5.6)
    l1, l2 = big("ปี 1973", .4, "white", (0, .4, 2.95)), big("ผ่านไปกว่า 50 ปี", .4, "white", (0, .4, 3.1))
    a, b, d = c.at("เงิน 100"), c.at("ผ่านไปห้าสิบ"), c.at("เหลือแค่ราว")
    f = Gardener((3.3, -1.4, 0), -.5, 1.)
    simple_cam((0, -9.4, 2.7), (0, 0, 1.55), 41, .9, (0, 0, .8))

    def anim(t):
        for k in range(10):
            for i, o in enumerate(cs[k]):
                s_ = pop(t, c.t0 + .2 + k * .08 + i * .02, .3)
                if k >= 6:
                    q = b + (9 - k) * .55 + (9 - i) * .05
                    u = clamp((t - q) / .6)
                    o.location.z = .3 + .29 * .24 * (.5 + i) + .9 * u
                    o.rotation_euler = (3 * u, 2 * u, i)
                    s_ *= 1 - u
                scale(o, .29 * s_)
        k = ease(t, d - .3, .3)
        k0 = ease(t, b, .3)
        scale(n1, pop(t, a) * (1 - k))
        scale(l1, pop(t, a) * (1 - k0))
        scale(l2, pop(t, b + .1))
        scale(n2, pop(t, d))
        f.pose(mood="sad" if t > d else "oh", blink=blink_at(t), look=.4, tilt=(.1 * ease(t, d, .3), 0, 0))
    return anim


@shot("ch5", "วิธีดูว่าต้นป่วยไหม", push=(1, 1.05))
def c5_payout(c):
    g, _ = meadow("day", seed=66)
    tr = Tree((-2.9, 1.5, 0), 1.25, seed=3, fruit=22, r=.18)
    f = Gardener((-1.0, -.4, 0), -.35, 1.1)
    mg = empty(f.hip, (-.35, -.5, .50), (0, 0, .2))
    ring = [(.24 * math.cos(TAU * i / 40), 0, .24 * math.sin(TAU * i / 40)) for i in range(41)]
    obj(tube("mr", ring, .032, M("woodd")), mg)
    obj(lathe("mg", [(0, -.01), (.22, -.006), (.22, .006), (0, .01)], mat("glass", "#dff4ff", rough=.03, alpha=.22, coat=1.)), mg, (0, 0, 0), (math.pi / 2, 0, 0))
    obj(tube("mh", [(0, 0, -.26), (0, 0, -.6)], .035, M("woodd")), mg)
    n = big("payout ratio", .46, "gold", (2.3, .3, 3.2), maxw=3.4)
    rt, cs = tray(100, (2.3, -.1, 1.72), 10, .13, .285)
    rt.rotation_euler = (1.05, 0, 0)
    lb = big("กำไร 100 จ่ายปันผลเท่าไร?", .28, "white", (2.05, -1.5, .10), maxw=3.0)
    a, b = c.at("payout ratio"), c.at("คือบริษัทเอา")
    simple_cam((0, -8.8, 1.9), (0, 0, 1.6), 41, .8, (0, -.4, 1))

    def anim(t):
        tr.breathe(t)
        scale(rt, pop(t, b))
        for i, o in enumerate(cs):
            scale(o, .13 * pop(t, b + .2 + (i % 10 + i // 10) * .05, .3))
            o.location.z = .035 + .13 * .12 + .10 * max(0., math.sin((t - b - 1.6) * 3 - (i % 10) * .4)) * ease(t, b + 1.6, .4)
        scale(n, pop(t, a))
        scale(lb, pop(t, c.at("กี่เปอร์เซ็นต์") - .6))
        mg.location.x = -.35 + .12 * math.sin(t * 1.6)
        f.pose(L=(-.35 + .12 * math.sin(t * 1.6), -.44, .0), R=(.32, -.1, .05), look=-.35, blink=blink_at(t), mood="oh" if t < a else "happy")
    return anim


@shot("ch5", "งานวิจัยพบว่า", push=(1, 1.03), src=HF)
def c5_trays(c):
    g, _ = meadow("day", seed=67, back=9., grass=1600)
    A, ca = tray(100, (-2.75, .2, 1.72), 10, .165, .36)
    B, cb = tray(100, (2.75, .2, 1.72), 10, .165, .36)
    A.rotation_euler = B.rotation_euler = (1.1, 0, 0)
    red, gr = G.coin_mesh("red"), mat("greenc", "#49b85c", rough=.3, coat=.6)
    del red
    a, b, d = c.at("72%"), c.at("49%"), c.at("ยังเหลือปุ๋ย")
    s1 = sign("ปันผลสูงสุด", (-2.75, -1.05, 0), 0, 2.3, .52, .30, .06)
    s2 = sign("กลุ่มรองลงมา", (2.75, -1.05, 0), 0, 2.5, .52, .30, .06)
    n1 = big("จ่าย 72%", .62, "red", (-2.75, .9, 3.45), maxw=3.4)
    n2 = big("จ่าย 49%", .62, "gold", (2.75, .9, 3.45), maxw=3.4)
    n3 = big("เหลือไว้เลี้ยงต้น 51%", .30, "white", (2.6, -1.2, .82), maxw=3.0, back="#1f7a3a")
    for i, o in enumerate(ca + cb):
        k = i % 100
        if (i < 100 and k >= 72) or (i >= 100 and k >= 49):
            o.material_slots[0].link = "OBJECT"
    simple_cam((0, -9.7, 2.3), (0, 0, 1.85), 41, .9, (0, 0, 1.5))

    def anim(t):
        scale(s1, pop(t, c.at("กลุ่มที่อัตรา")))
        scale(s2, pop(t, c.at("ส่วนกลุ่มรอง")))
        for i, o in enumerate(ca + cb):
            k = i % 100
            left = i < 100
            m = 72 if left else 49
            q = (a if left else b) - .9 + k * .012
            if k >= m:                                   # what the company keeps turns green once the share is said
                o.material_slots[0].material = gr if t > q else M("gold")
            up = ease(t, q, .35) if k < m else 0
            o.location.z = .035 + .165 * .12 + .13 * up
            base = pop(t, c.t0 + (0 if left else .3) + (k % 10 + k // 10) * .03, .3)
            scale(o, .165 * base)
        scale(n1, pop(t, a))
        scale(n2, pop(t, b))
        scale(n3, pop(t, d))
    return anim


@shot("ch5", "และกลุ่มรองลงมานี่แหละ", push=(1, 1.05), src=HF)
def c5_winner(c):
    g, _ = meadow("gold", seed=68)
    pedestal((0, .8, 0), 1.25, .95, "gold")
    pedestal((-3.1, 1.0, 0), 1.1, .35)
    a_ = Tree((0, .8, .93), .92, seed=2, fruit=26, r=.2)
    b_ = Tree((-3.1, 1.0, .33), .95, kind="twisted", pal="poison", seed=5, fruit=46, r=.2)
    fc = face(b_, 1.2, .95, -.38)
    cr = crown((0, 0, 3.5), 1.1, a_.sway)
    f = Gardener((3.55, -.4, 0), -.4, 1.1)
    n = big("ชนะตลาดบ่อยที่สุด", .48, "gold", (0, -1.7, 1.14), maxw=4.4)
    n2 = big("ผลดกที่สุด ≠ ต้นดีที่สุด", .40, "white", (0, -1.75, .42), maxw=5.6, back="#c4302b")
    a, b = c.at("ที่ชนะตลาด"), c.at("ผลดกที่สุด")
    simple_cam((0, -10.3, 2.2), (0, 0, 2.3), 41, .9, (0, 0, 1.4))

    def anim(t):
        a_.breathe(t)
        b_.breathe(t, .03, (0, -.10 * ease(t, a, .5)))
        cr.location.z = 3.5 + 2 * (1 - out(t, a - .2, .5))
        scale(cr, 1.1 if t > a - .2 else 0)
        for e in fc:
            e.scale = (1, 1, .9 if t < a else .35)
        scale(n, pop(t, a + .1) * (1 - 0))
        scale(n2, pop(t, b))
        cheer(f, t, a)
    return anim


# ================= chapter 6 =================
def flag(kind, loc, s=1.):
    r = empty(None, loc, (0, 0, 0), s)
    obj(tube("fp", [(0, 0, 0), (0, 0, 2.6)], .035, M("steel")), r)
    obj(ball("fb", .07, M("gold"), sub=3), r, (0, 0, 2.65))
    stripes = [("#d5313a", 1), ("#ffffff", 1), ("#2d3a7c", 2), ("#ffffff", 1), ("#d5313a", 1)] if kind == "th" else [("#c23b42" if i % 2 == 0 else "#ffffff", 1) for i in range(13)]
    tot = sum(w for _, w in stripes)
    z, H, W = 2.5, .8, 1.2
    ob = []
    for col, w in stripes:
        h = H * w / tot
        ob.append(_wave(W, h, mat("fl" + col, col, rough=.7), r, z - h))
        z -= h
    if kind == "us":
        _wave(W * .42, H * 7 / 13, mat("flcanton", "#2d3a7c", rough=.7), r, 2.5 - H * 7 / 13, -.012)
        for i in range(20):
            x, zz = .06 + (i % 5) * .095, 2.44 - (i // 5) * .105
            obj(ball("star", .017, M("white"), sub=2), r, (x + .03, -.03 + .05 * math.sin(x * 5), zz))
    return r


def _wave(W, h, m, parent, z, dy=0.):
    V, F, n = [], [], 16
    for i in range(n + 1):
        x = W * i / n
        y = .05 * math.sin(x * 5) + dy
        V += [(x + .03, y - .012, z), (x + .03, y - .012, z + h), (x + .03, y + .012, z), (x + .03, y + .012, z + h)]
    for i in range(n):
        q = i * 4
        F += [(q, q + 4, q + 5, q + 1), (q + 2, q + 3, q + 7, q + 6)]
    return obj(mesh("wv", V, F, m), parent)


@shot("ch6", "ก่อนลงมือปลูก", push=(1, 1.05))
def c6_booth(c):
    path = [(-14, -.9), (0, -.9), (14, -.9)]
    g, _ = meadow("dawn", path=path, seed=71, flat=9, avoid=3.4)
    bt = empty(None, (.2, .75, 0))
    obj(rbox("bw", (1.7, 1.3, 1.9), mat("boothw", "#fff1d6", rough=.7), .06), bt, (0, 0, .95))
    obj(rbox("brf", (2.1, 1.7, .22), mat("roof", "#d9573f", rough=.7), .08), bt, (0, 0, 2.0))
    obj(rbox("bwn", (1.0, .06, .7), M("screen"), .03), bt, (0, -.66, 1.15))
    obj(rbox("bsh", (1.2, .3, .07), M("wood"), .02), bt, (0, -.75, .76))
    of = Gardener((0, -.45, .28), 0, .95, parent=bt, shirt="#6b7a8f", hat=False)
    del of
    s = sign("ด่านภาษี", (.2, .1, 0), 0, 2.3, .6, .40, 2.25)
    flag("us", (-3.9, .9, 0))
    flag("th", (3.2, .9, 0))
    pole = empty(None, (1.5, -.25, 1.0))
    for i in range(8):
        obj(rbox("bp", (.05, .34, .12), M("red") if i % 2 else M("white"), .01), pole, (0, -.17 - i * .33, 0))
    obj(rbox("bps", (.2, .2, 1.05), M("steel"), .03), None, (1.5, -.25, .52))
    ct = empty(None, (-6, -.95, 0))
    obj(rbox("cb", (1.3, .85, .5), M("wood"), .05), ct, (0, 0, .55))
    for x in (-.4, .4):
        for y in (-.46, .46):
            obj(lathe("wh", [(0, -.05), (.26, -.05), (.28, 0), (.26, .05), (0, .05)], M("woodd")), ct, (x, y, .28), (math.pi / 2, 0, 0))
    pc = pile(34, .16, .42, 5, (0, 0, .72), ct)
    f = Gardener((1.05, 0, 0), 1.57, .95, parent=ct)
    a, b, d = c.at("เรื่องด่านภาษี"), c.at("จะถูกหักภาษี"), c.at("ก่อนส่งถึงมือ")
    tk = [coin(None, (0, 0, -9), (0, 0, 0), .16) for _ in range(6)]
    simple_cam((0, -9.2, 2.1), (0, 0, 1.55), 41, .9, (0, -.6, 1))

    def anim(t):
        k1, k2 = ease(t, c.t0 + .5, 2.6), ease(t, d, 2.2)
        ct.location.x = -5.6 + 4.6 * k1 + 5.2 * k2
        mv = 0 < k1 < 1 or 0 < k2 < 1
        f.pose(L=(-.12, .42, .20), R=(.12, .42, .20), walk=t * 1.8 if mv else None, blink=blink_at(t), look=0)
        scale(s, pop(t, a))
        pole.rotation_euler = (-1.25 * ease(t, d - .5, .5), 0, 0)
        for i, o in enumerate(tk):
            q = b + i * .16
            o.location = arc(t, q, .6, (-1.0, -.95, 1.1), (.0 + .1 * i, .0, .82), 1.0) if q < t < d + 1 else (0, 0, -9)
            o.rotation_euler = (t * 7, t * 5, 0) if t < q + .6 else (0, 0, i)
            scale(pc[-1 - i], .16 if t < q else 0)
    return anim


@shot("ch6", "ปกติคนต่างชาติ", push=(1, 1.04), src=IRS)
def c6_rate(c):
    g, _ = meadow("day", seed=72, back=9., grass=1600)
    R, cs = tray(100, (-2.0, .1, 1.72), 10, .175, .385)
    R.rotation_euler = (1.1, 0, 0)
    red = mat("redc", "#ee3b2c", rough=.3, coat=.6)
    rc = [coin(R, cs[i].location, (0, 0, i), .175) for i in range(70, 100)]
    for o in rc:
        o.material_slots[0].link = "OBJECT"
        o.material_slots[0].material = red
    a, b, d = c.at("30%"), c.at("แต่ไทยกับอเมริกา"), c.at("15%")
    n1 = big("หัก 30%", .9, "red", (2.6, -.2, 1.75), maxw=3.4)
    n2 = big("หัก 15%", .95, "green", (2.6, -.2, 1.75), maxw=3.4)
    l1 = big("คนต่างชาติทั่วไป", .34, "white", (2.75, -.25, 1.2), maxw=3.2)
    l2 = big("คนไทย ไม่เกิน", .40, "white", (2.75, -.25, 2.95), maxw=3.2)
    fu, ft = flag("us", (1.25, .9, 0), .95), flag("th", (3.6, .9, 0), .95)
    simple_cam((0, -9.3, 2.3), (0, 0, 1.75), 41, .9, (0, 0, 1.5))

    def anim(t):
        for i, o in enumerate(cs):
            scale(o, .175 * pop(t, c.t0 + .1 + (i % 10 + i // 10) * .03, .3))
        for j, o in enumerate(rc):
            i = 70 + j
            on = pop(t, a - .5 + j * .02, .25)
            back = ease(t, d - .4 + (15 - j) * .02, .3) if j < 15 else 0
            u = on * (1 - back)
            scale(o, .178 * u)
            o.location.z = cs[i].location.z + .06 + .12 * u
            if u > .5:
                scale(cs[i], 0)
        k = ease(t, b, .4)
        scale(n1, pop(t, a) * (1 - k))
        scale(l1, pop(t, a + .3) * (1 - k))
        scale(n2, pop(t, d))
        scale(l2, pop(t, c.at("คนไทยเลย")))
        for x in (fu, ft):
            scale(x, .95 * pop(t, b + (.0 if x is fu else .2)) * (1 - ease(t, c.at("คนไทยเลย") - .3, .3)))
    return anim


@shot("ch6", "ตั๋วผ่านด่านนี้", push=(1, 1.05), src="ที่มา: IRS Form W-8BEN")
def c6_form(c):
    g, _ = meadow("dawn", seed=73)
    fm = empty(None, (-1.3, .2, 1.75), (-.10, 0, .10))
    obj(rbox("fp", (2.5, .06, 3.1), M("paper"), .04), fm)
    K.text("W-8BEN", .42, M("ink"), "Kanit-Black", depth=.03, bevel=.005, parent=fm, loc=(0, -.04, 1.0))
    ln = mat("ln", "#b9c2cc", rough=.8)
    rows = []
    for i in range(6):
        obj(rbox("l", (2.05, .02, .035), ln, .005), fm, (0, -.035, .55 - i * .32))
        rows.append(obj(rbox("ik", (.7 + .9 * ((i * .37) % 1), .022, .09), mat("pen", "#2f63c8", rough=.5), .02), fm, (-.98, -.04, .64 - i * .32)))
    base = [o.location.x for o in rows]
    st = empty(None, (0, 0, 0))
    obj(lathe("sth", [(0, .5), (.12, .48), (.17, .36), (.10, .22), (.13, .1), (.36, .08), (.38, 0), (0, 0)], M("red")), st)
    sr = empty(fm, (.62, -.045, -1.02), (0, .22, 0))
    ring = [(.42 * math.cos(TAU * i / 40), 0, .42 * math.sin(TAU * i / 40)) for i in range(41)]
    obj(tube("srr", ring, .03, M("greentxt")), sr)
    K.text("ผ่าน", .24, M("greentxt"), "Kanit-Black", depth=.03, bevel=.006, parent=sr, loc=(0, -.0, -.08))
    f = Gardener((1.6, -.3, 0), -.45, 1.2)
    a, b, d = c.at("กรอกให้"), c.at("ลองเช็กดู"), c.at("แบบฟอร์ม")
    n = big("กรอกให้โบรกเกอร์", .46, "gold", (2.45, .6, 2.7), maxw=3.5)
    simple_cam((0, -8.8, 1.8), (0, 0, 1.65), 42, .8, (0, -.2, 1.3))

    def anim(t):
        scale(fm, pop(t, d - .5, .6))
        for i, o in enumerate(rows):
            k = out(t, a - .2 + i * .22, .35)
            o.scale = (max(1e-4, k), 1, 1)
            o.location.x = base[i] + .5 * (.7 + .9 * ((i * .37) % 1)) * k
        s0 = a + 1.75
        k = out(t, s0 - .5, .3) if t < s0 + .15 else 1 - ease(t, s0 + .15, .4)
        st.location = (-.62, -2.2 + 1.98 * k, .75 + 1.1 * (1 - k))
        st.rotation_euler = (math.pi / 2, 0, 0)
        scale(st, 1 if s0 - .55 < t < s0 + .55 else 0)
        scale(sr, pop(t, s0 + .05, .2))
        scale(n, pop(t, a + .2))
        cheer(f, t, s0 + .2)
    return anim


@shot("ch6", "อย่างหุ้น J&J", push=(1, 1.04), src="คำนวณจากปันผล J&J 5.36 ดอลลาร์ต่อหุ้น หักภาษี ณ ที่จ่าย 15%")
def c6_net(c):
    g, _ = meadow("gold", seed=74, back=9., grass=1700)
    obj(rbox("tbl", (5.6, 2.0, .3), M("wood"), .08), None, (-1.2, .3, .15))
    pill_bottle((-4.6, -.1, 0), 1.0, .2)
    cs = []
    for i in range(54):
        k = i // 9
        cs.append(coin(None, (-3.2 + k * .8, .3, .3 + .34 * .24 * (.5 + i % 9)), (0, 0, i), .34))
    a, b, d, z = c.at("536"), c.at("หัก 15%"), c.at("456"), c.at("ส่วนภาษีฝั่งไทย")
    n1 = big("536 ดอลลาร์", .7, "gold", (-1.2, .5, 1.75), maxw=4.4)
    n2 = big("เหลือ 456 ดอลลาร์", .72, "gold", (-1.2, .5, 1.75), maxw=5.2)
    t1 = big("−15%", .75, "red", (2.6, .4, 2.75), maxw=2.2)
    s = sign("ภาษีฝั่งไทย ถามกรมสรรพากร", (2.2, -1.2, 0), -.08, 3.3, .62, .25, .3)
    pedestal((3.1, .6, 0), .55, .62)
    f = Gardener((3.1, .6, .62), -.3, 1.0)
    simple_cam((0, -9.3, 2.3), (0, 0, 1.45), 41, .9, (0, 0, .8))

    def anim(t):
        for i, o in enumerate(cs):
            s_ = pop(t, c.t0 + .3 + i * .02, .3)
            p = (-3.2 + (i // 9) * .8, .3, .3 + .34 * .24 * (.5 + i % 9))
            if i >= 46:
                q = b + (53 - i) * .09
                o.location = arc(t, q, .7, p, (4.6, -.6, .2), 1.6)
                s_ *= 1 - ease(t, q + .6, .3)
            scale(o, .34 * s_)
        k = ease(t, d - .5, .3)
        scale(n1, pop(t, a) * (1 - k))
        scale(n2, pop(t, d - .1))
        scale(t1, pop(t, b) * (1 - ease(t, z - .5, .3)))
        scale(s, pop(t, z))
        f.pose(L=(-.32, -.15, .1), R=(.32, -.15, .1), mood="sad" if b < t < d else "happy", blink=blink_at(t), tilt=(-.05, 0, 0), look=-.4)
    return anim


@shot("ch6", "จากนั้นเลือก", push=(1, 1.05))
def c6_pick(c):
    g, _ = meadow("day", seed=75)
    tr = Tree((-2.6, 1.1, 0), 1.4, seed=2, fruit=34, r=.19)
    f = Gardener((-.75, -.5, 0), -.5, 1.1)
    qs = [("ปันผลโตทุกปีไหม", c.at("ปันผลโตทุกปี")), ("จ่ายเกือบหมดกำไรไหม", c.at("จ่ายเกือบหมด")), ("ธุรกิจยังแข็งแรงไหม", c.at("และธุรกิจยัง"))]
    B = []
    for i, (q, a) in enumerate(qs):
        r = empty(None, (2.3, .1, 2.45 - i * .82))
        obj(rbox("cd", (3.9, .1, .68), M("paper"), .1, 5), r)
        ck = mat("ckg", "#2ba84a", rough=.35, coat=.5, emit=.15)
        obj(ball("ckb", .23, ck, sub=4, squash=(1, .35, 1)), r, (-1.6, -.05, 0))
        obj(tube("ckm", [(-1.7, -.15, .0), (-1.62, -.15, -.09), (-1.49, -.15, .1)], .03, M("white")), r)
        x = K.text(q, .30, M("ink"), "Kanit-Bold", depth=.03, bevel=.006, align="l", parent=r, loc=(-1.22, -.055, -.1))
        if x["wid"] > 3.0:
            x.scale = (3.0 / x["wid"],) * 3
        B.append((r, a))
    n = big("แบบที่ 1: เลือกทีละต้น", .42, "gold", (2.25, .3, 3.02), maxw=3.7)
    simple_cam((0, -8.9, 1.85), (0, 0, 1.75), 41, .8, (0, -.3, 1))

    def anim(t):
        tr.breathe(t)
        scale(n, pop(t, c.at("แบบแรก")))
        for r, a in B:
            scale(r, pop(t, a - .1))
        p = ease(t, c.at("เลือกทีละต้น"), .4)
        f.pose(L=(-.42, -.25, .05 + .55 * p), R=(.32, -.12, .05), look=-.25, blink=blink_at(t), tilt=(-.15 * p, 0, 0), bob=.02 * abs(math.sin(t * 3)))
    return anim


@shot("ch6", "แบบที่สอง", push=(1, 1.05), at=(.45, .5))
def c6_garden(c):
    g, _ = meadow("gold", seed=76, trees=False, grass=1700, near=(0, 1), flat=13, flowers=80)
    for i, (x, y) in enumerate(((-13, 16), (-8, 19), (-2, 21), (4, 20), (10, 18), (15, 15), (-18, 13), (19, 12))):
        Tree((x, y, g.z(x, y)), 1.5, seed=3 + i % 3, pal=("green", "deep", "olive")[i % 3])
    ts = [Tree((-4.4 + (i % 8) * 1.26, -.4 + (i // 8) * 1.25, 0), .5, seed=2 + i % 4, pal=("green", "deep", "olive", "autumn", "blossom")[(i * 7) % 5], fruit=12, r=.24, yaw=i) for i in range(40)]
    for p, q in (((-5.4, -1.4), (5.4, -1.4)), ((-5.4, -1.4), (-5.4, 5.6)), ((5.4, -1.4), (5.4, 5.6))):
        fence(p, q, g)
    a, b = c.at("ต้นไหนล้ม"), c.at("เหมาะกับคน")
    n = big("แบบที่ 2: ซื้อทั้งสวน", .62, "gold", (0, -3.7, .74), maxw=5.6)
    n2 = big("กองทุน ETF ปันผล", .42, "white", (0, -3.75, .24), maxw=4.6)
    v = 7                                            # the front right tree falls over the fence
    simple_cam((0, -11.6, 6.2), (0, .5, .75), 41, 1.6, (0, 0, .5))

    def anim(t):
        for i, x in enumerate(ts):
            scale(x.root, .5 * pop(t, c.t0 - .2 + (i % 8 + i // 8) * .07, .4))
            x.breathe(t)
        k = clamp((t - a - .3) / .7)
        ts[v].sway.rotation_euler = (0, math.radians(80) * k * k, 0)
        scale(n, pop(t, c.t0 + .2))
        scale(n2, pop(t, c.at("กองทุน ETF")))
    return anim


@shot("ch6", "และถ้ายังไม่รีบใช้เงิน", push=(1, 1.05))
def c6_drip(c):
    g, _ = meadow("day", seed=77)
    tr = Tree((-3.3, 1.0, 0), 1.25, seed=2, fruit=30, r=.19)
    mc = empty(None, (.1, .1, 0))
    bm_ = mat("mach", "#2aa198", rough=.35, coat=.6)
    obj(rbox("mb", (1.7, 1.2, 1.25), bm_, .16, 5), mc, (0, 0, .95))
    obj(lathe("mf", [(.18, 0), (.2, .05), (.62, .5), (.66, .56), (.6, .56), (.16, .06)], M("steel"), cap=False), mc, (0, 0, 1.55))
    obj(rbox("mp", (1.15, .08, .5), M("cream"), .05), mc, (0, -.6, 1.05))
    K.text("DRIP", .33, M("ink"), "Kanit-Black", depth=.05, bevel=.008, parent=mc, loc=(0, -.65, .94))
    gr = []
    for x, q in ((-.5, .22), (.0, .16), (.42, .2)):
        o = empty(mc, (x, -.62, .52))
        obj(lathe("gr", [(0, -.04), (q * .8, -.04), (q * .8, .04), (0, .04)], M("goldr"), seg=24), o, (0, 0, 0), (math.pi / 2, 0, 0))
        for i in range(8):
            obj(rbox("gt", (.06, .07, .08), M("goldr"), .01), o, (q * .85 * math.cos(TAU * i / 8), 0, q * .85 * math.sin(TAU * i / 8)), (0, -TAU * i / 8, 0))
        gr.append(o)
    obj(rbox("cv", (4.0, .7, .12), M("ink"), .05), None, (2.8, .1, .62))
    for i in range(9):
        obj(lathe("ro", [(0, -.36), (.07, -.36), (.07, .36), (0, .36)], M("steel"), seg=20), None, (1.0 + i * .46, .1, .52), (math.pi / 2, 0, 0))
    for x in (1.4, 4.3):
        obj(rbox("cl", (.12, .5, .5), M("steel"), .03), None, (x, .1, .25))
    sp = [Tree((0, .1, .68), .85, kind="sapling", seed=1 + i % 3, fruit=2, r=.09) for i in range(5)]
    cs = [coin(None, (0, 0, -9), (0, 0, 0), .17) for _ in range(8)]
    n = big("เอาผลไปปลูกต่อ อัตโนมัติ", .40, "gold", (2.0, .4, 2.75), maxw=4.8)
    a = c.at("DRIP")
    f = Gardener((-1.55, -.9, 0), -.1, 1.)
    simple_cam((0, -8.9, 1.85), (0, 0, 1.55), 41, .8, (0, -.3, 1))

    def anim(t):
        tr.breathe(t)
        mc.location.z = .015 * abs(math.sin(t * 14))
        for i, o in enumerate(gr):
            o.rotation_euler = (0, t * (2.5 if i % 2 else -2.5), 0)
        for i, o in enumerate(cs):
            u = (t * .55 + i / 8) % 1
            o.location = arc(u, 0, .9, (-2.3, .1, 2.6), (.1, .1, 1.9), .9)
            o.rotation_euler = (u * 9, u * 7, 0)
            scale(o, .17 * clamp((1 - u) * 9) * clamp(u * 9))
        for i, x in enumerate(sp):
            u = (t * .16 + i / 5) % 1
            x.root.location.x = .95 + 3.7 * u
            scale(x.root, .85 * pop(u, .0, .12) * clamp((1 - u) * 12))
        scale(n, pop(t, c.at("คือระบบ")))
        cheer(f, t, a)
    return anim


@shot("ch6", "หุ้นปันผลไม่ใช่ทางรวยเร็ว", fps=24, push=(1, 1))
def c6_shade(c):
    g, _ = meadow("gold", seed=78, flat=8, el=15, az=-62, hs=(9, 12, -.6), flowers=260)
    tr = Tree((-.6, 2.4, 0), 1.15, kind="old", pal="olive", seed=4, fruit=60, r=.22)
    be = M("wood")
    for z, y, q in ((.50, 0, 0), (.50, .22, 0)):
        obj(rbox("bs", (2.3, .2, .08), be, .02), None, (.35, -.5 + y, z))
    obj(rbox("bb", (2.3, .06, .22), be, .02), None, (.35, -.14, .85))
    for x in (-.6, 1.3):
        obj(rbox("bl", (.1, .5, .5), M("woodd"), .02), None, (x, -.4, .25))
        obj(rbox("bl2", (.1, .08, .6), M("woodd"), .02), None, (x, -.12, .7))
    old = Gardener((-.05, -.42, .16), .22, 1.05, hair="#f2f0ea")
    obj(tube("mus", [(-.09, 0, -.012), (0, -.012, .012), (.09, 0, -.012)], .022, mat("hair#f2f0ea", "#f2f0ea"), smooth_n=5), old.head, (0, -.236, .108))
    kid = Gardener((.95, -.42, .27), -.3, .78, shirt="#d9822b", sash="#2f8f5b", hat=False)
    r = Rain(9, (2.8, 1.0), 4.2, .06, .2, 8, 4.5, centre=(-.5, .6))
    cam = camera(42)

    def anim(t):
        k = ease(t, c.t0 - .5, c.dur + .8)
        aim(cam, mixv((.7, -5.0, 1.45), (0, -10.4, 2.5), k), mixv((.35, 0, 1.15), (0, 0, 2.3), k), (.3, -.4, 1), .7)
        tr.breathe(t, .008)
        r.at(t + 6)
        for f, s_ in ((old, 0), (kid, 1)):
            w = .16 * math.sin(t * 3.2) if s_ else 0
            f.pose(L=(-.25, -.28, .06), R=(.25, -.28, .06 + (.0 if s_ else 0)), look=(.35 if not s_ else -.35) * ease(t, c.t0 + 1.2, .8), blink=blink_at(t, s_), tilt=(-.05, .04 * math.sin(t * 1.7 + s_), 0))
            for j, lg in enumerate(f.legs):
                lg.rotation_euler = (-1.30 + (w if j else -w), 0, 0)
    return anim


# ================= closing =================
@shot("closing", "สรุปสั้นๆ", push=(1, 1.05))
def cl_recap(c):
    g, _ = meadow("gold", seed=81, back=8.)
    P = [(-4.0, "หุ้น = ต้นไม้", c.at("หุ้นคือต้นไม้")), (-1.35, "ปันผล = ผล", c.at("ปันผลคือผล")), (1.35, "เอาไปปลูกต่อ", c.at("เอาผลไปปลูกต่อ")), (3.88, "ระวังผลดกผิดปกติ", c.at("และอย่าหลง"))]
    sg = [sign(s, (x, -.9, 0), 0, 2.35, .56, .29, .16) for x, s, _ in P]
    T1 = Tree((-4.0, .7, 0), .95, seed=2, fruit=20, r=.2)
    bk, cs = basket(None, (-1.35, .1, 0), 1.7, 34)
    sp = [Tree((1.35 + dx, .2 + dy, 0), 1.1, kind="sapling", seed=1 + i, fruit=2, r=.1) for i, (dx, dy) in enumerate(((-.6, 0), (0, .5), (.6, 0), (0, -.35)))]
    T4 = Tree((3.88, .7, 0), .92, kind="twisted", pal="poison", seed=5, fruit=44, r=.2)
    fc = face(T4, 1.62, .9, -.36)
    simple_cam((0, -10.8, 2.15), (0, 0, 1.6), 41, 1., (0, 0, 1))

    def anim(t):
        for i, (x, s, a) in enumerate(P):
            scale(sg[i], pop(t, a - .1))
        T1.breathe(t)
        T4.breathe(t, .02)
        scale(T1.root, .95 * (1 if t < P[0][2] else 1 + .08 * math.sin(clamp((t - P[0][2]) / .4) * math.pi)))
        scale(bk, 1.7 * pop(t, P[1][2] - .5))
        for i, x in enumerate(sp):
            scale(x.root, 1.1 * pop(t, P[2][2] - .4 + i * .15))
        scale(T4.root, .92 * pop(t, P[3][2] - .4))
        for e in fc:
            e.scale = (1, 1, max(1e-4, pop(t, P[3][2] + .4, .3)))
    return anim


@shot("closing", "ข้อมูลในคลิปนี้", push=(1, 1.03))
def cl_note(c):
    g, _ = meadow("gold", seed=82)
    s = sign("เพื่อการศึกษา ไม่ใช่คำแนะนำการลงทุน", (0, .2, 0), 0, 5.4, 1.25, .36, .85, sub="ข้อมูลล่าสุดถึงเดือนธันวาคม 2026")
    Tree((-4.3, 1.6, 0), 1.15, seed=3, fruit=24, r=.18)
    Tree((4.4, 1.8, 0), 1.15, seed=2, fruit=24, r=.18, pal="deep")
    f = Gardener((3.3, -.5, 0), -.25, 1.1)
    simple_cam((0, -8.8, 1.8), (0, 0, 1.55), 42, .8, (0, 0, 1.2))

    def anim(t):
        scale(s, pop(t, c.t0 + .05, .5))
        b = math.sin(clamp((t - c.t0 - 3.2) / 1.2) * math.pi)
        f.pose(L=(-.1, -.36, .36), R=(.1, -.36, .36), lean=.35 * b, blink=blink_at(t), tilt=(.1 * b, 0, 0))
    return anim


@shot("closing", "แล้วต้นแรกในสวน", push=(1, 1.07), at=(.42, .5))
def cl_cta(c):
    path = [(0, -14), (.3, 0), (-1, 8), (2, 20)]
    g, _ = meadow("gold", seed=83, path=path, el=22, flowers=260, hs=(8, 11, -.5), avoid=3)
    t1 = Tree((-4.2, 1.4, 0), 1.25, seed=3, fruit=28, r=.18)
    t2 = Tree((5.0, 2.6, 0), 1.3, seed=2, fruit=28, r=.18, pal="olive")
    f = Gardener((-1.3, -1.1, 0), .08, 1.35)
    pot = empty(f.hip, (0, -.46, .12))
    obj(lathe("pt", [(0, 0), (.10, 0), (.14, .16), (.16, .17), (.16, .21), (.13, .21), (.12, .17), (0, .17)], mat("terra", "#c9683d", rough=.8)), pot)
    sp = Tree((0, 0, .17), .34, kind="sapling", seed=2, fruit=2, r=.12, parent=pot)
    n = big("ต้นแรกของคุณ", .52, "gold", (2.1, -.4, 2.35), maxw=3.3)
    n2 = big("คือหุ้นตัวไหน?", .52, "gold", (2.1, -.4, 1.68), maxw=3.3)
    n3 = big("คอมเมนต์บอกกันได้เลย", .30, "white", (2.1, -.45, 1.18), maxw=3.2)
    n4 = big("กดติดตาม", .5, "white", (2.1, -.5, .4), maxw=2.8, back="#d8261c")
    simple_cam((0, -8.8, 1.85), (0, 0, 1.55), 42, .7, (-1.2, -1.1, 1.2))
    a, b, d = c.at("จะเป็นหุ้นตัวไหน"), c.at("คอมเมนต์"), c.at("กดติดตาม")
    e = c.at("แล้วเจอกัน")

    def anim(t):
        t1.breathe(t)
        t2.breathe(t)
        sp.breathe(t, .03)
        k = ease(t, c.t0, .6)
        w = ease(t, e - .2, .3)
        pot.location = (-.40, -.30, -.02 + .06 * k)
        f.pose(L=(-.38, -.24, .02 + .06 * k), R=(.32 + .08 * w, -.16, .02 + .08 * k + (.58 + .07 * math.sin(t * 10)) * w), blink=blink_at(t), tilt=(-.05, .07 * math.sin(t * 2.4), 0), bob=.025 * abs(math.sin(t * 3)))
        scale(n, pop(t, c.t0 + .4))
        scale(n2, pop(t, a))
        scale(n3, pop(t, b))
        scale(n4, pop(t, d) * (1 + .05 * math.sin(t * 5)))
    return anim
