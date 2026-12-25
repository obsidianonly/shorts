"""Shot engine for path-traced long-form films.

An episode's film/shots.py declares shots with @shot(segment, "phrase the shot starts on", ...). A shot function builds its scene
and returns anim(t) (t = seconds in the segment). Frames are independent of each other, so any machine can render any frame.

  python film.py <ep> manifest                              write film/plates.json (shot list, frame counts) for the page + workflow
  python film.py <ep> stills ch1:5,opening:2.5 [--w 640] [--spp 6] [--out DIR]
  python film.py <ep> render --part 3/16 --out DIR          every 16th frame starting at 3, as DIR/<shot>_<frame>.jpg
"""
import importlib.util
import json
import math
import random
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

SHOTS = []
LEAD_IN = .12     # the picture cuts slightly before the phrase


def shot(seg, say, fps=12, push=(1., 1.045), at=(.5, .46), src="", drift=(0, 0)):
    """push: slow 2D zoom start -> end around `at` (24 fps on the page, over the 12 fps picture); src: source line on screen."""
    def deco(fn):
        SHOTS.append(dict(id=fn.__name__, seg=seg, say=say, fps=fps, push=push, at=at, src=src, drift=drift, fn=fn))
        return fn
    return deco


class Clock:
    """Spoken time of a phrase in a segment (voice/timings.json)."""

    def __init__(self, seg, lead):
        self.seg, self.lead = seg, lead
        self.total = seg["total"]

    def at(self, needle, nth=0):
        i = -1
        for _ in range(nth + 1):
            i = self.seg["text"].find(needle, i + 1)
            if i < 0:
                raise SystemExit(f"{self.seg['id']}: phrase not in the voice text: {needle}")
        return self.seg["ct"][i] + self.lead


def load(ep, strict=True):
    ep = Path(ep).resolve()
    sys.modules.setdefault("film", sys.modules[__name__])
    SHOTS.clear()
    sp = importlib.util.spec_from_file_location("shots", ep / "film" / "shots.py")
    mod = importlib.util.module_from_spec(sp)
    sys.path.insert(0, str(ep / "film"))
    sp.loader.exec_module(mod)
    tm = json.loads((ep / "voice" / "timings.json").read_text(encoding="utf-8"))
    segs = {s["id"]: s for s in tm["segments"]}
    out = []
    for sid, s in segs.items():
        ck = Clock(s, tm["lead"])
        mine = [x for x in SHOTS if x["seg"] == sid]
        if not mine:
            if strict:
                raise SystemExit(f"no shots for {sid}")
            continue
        starts = [0. if i == 0 else round(max(0, ck.at(x["say"]) - LEAD_IN), 2) for i, x in enumerate(mine)]
        for i, x in enumerate(mine):
            t0, t1 = starts[i], starts[i + 1] if i + 1 < len(mine) else s["total"]
            if t1 - t0 < .8:
                raise SystemExit(f"{x['id']}: only {t1 - t0:.2f} s long")
            out.append({**x, "t0": t0, "t1": round(t1, 3), "n": math.ceil((t1 - t0) * x["fps"] - 1e-6), "clock": ck})
    return out


class Ctx:
    def __init__(self, s):
        self.t0, self.t1, self.at, self.total, self.s = s["t0"], s["t1"], s["clock"].at, s["clock"].total, s
        self.dur = self.t1 - self.t0


# ---------- easing helpers for shots ----------
def clamp(x, a=0., b=1.):
    return max(a, min(b, x))


def ease(t, a, d=.6):
    """0 -> 1 smoothstep from a over d seconds."""
    x = clamp((t - a) / d)
    return x * x * (3 - 2 * x)


def out(t, a, d=.6):
    x = clamp((t - a) / d)
    return 1 - (1 - x) ** 3


def pop(t, a, d=.45):
    """0 -> 1 with a toy-like overshoot."""
    x = clamp((t - a) / d)
    if x <= 0:
        return 0.
    c = 1.9
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2


def mixv(a, b, k):
    return tuple(p + (q - p) * k for p, q in zip(a, b))


def arc(t, a, d, p0, p1, h=1.2):
    """Position on a thrown arc from p0 to p1; None before it starts."""
    x = clamp((t - a) / d)
    p = mixv(p0, p1, x)
    return (p[0], p[1], p[2] + 4 * h * x * (1 - x))


def drop(t, a, z0, z1, g=9.):
    """Falling height with one small bounce."""
    if t <= a:
        return z0
    T = math.sqrt(2 * (z0 - z1) / g)
    u = t - a
    if u < T:
        return z0 - g * u * u / 2
    u -= T
    v = g * T * .28
    z = v * u - g * u * u / 2
    return z1 + max(0., z)


def scale(ob, s):
    ob.scale = (max(1e-4, s),) * 3


# ---------- rendering ----------
def render(s, frames, out_fn, w, spp):
    import bpy
    import garden as G
    G.reset()
    sc = G.setup(w, w * 9 // 16 // 2 * 2, spp)
    random.seed(1)
    t = time.time()
    anim = s["fn"](Ctx(s))
    print(f"{s['id']}: built in {time.time() - t:.1f} s, {len(bpy.data.objects)} objects", flush=True)
    for f in frames:
        p = out_fn(s, f)
        if Path(p).exists():
            continue
        t = time.time()
        anim(s["t0"] + f / s["fps"])
        sc.frame_set(f + 1)
        sc.render.filepath = str(p)
        bpy.ops.render.render(write_still=True)
        print(f"FRAME {s['id']} {f}/{s['n']} {time.time() - t:.1f}s", flush=True)


def check(s, step=.8):
    """Layout check without rendering: every piece of 3D type must sit inside the safe area, not overlap other type and not be hidden."""
    import bpy
    import garden as G
    from bpy_extras.object_utils import world_to_camera_view as proj
    from mathutils import Vector
    G.reset()
    sc = G.setup(1600, 900, 1)
    random.seed(1)
    anim = s["fn"](Ctx(s))
    T = [min(s["t1"] - .05, s["t0"] + step * i) for i in range(1, int((s["t1"] - s["t0"]) / step) + 2)]
    bad = {}
    for t in T:
        anim(t)
        bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get()
        cam = sc.camera
        o0 = cam.matrix_world.translation
        u = (t - s["t0"]) / (s["t1"] - s["t0"])
        z = s["push"][0] + (s["push"][1] - s["push"][0]) * u
        ax, ay = s["at"]
        B = []
        for o in bpy.data.objects:
            if not o.get("txt") or o.hide_render or o.matrix_world.to_scale()[0] / max(1e-6, o.scale[0]) < .6:
                continue
            P = [proj(sc, cam, o.matrix_world @ Vector(c)) for c in o.bound_box]
            xs, ys = [ax + (p.x - ax) * z for p in P], [ay + (1 - p.y - ay) * z for p in P]
            x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
            n, hid = 0, 0
            vs = o.data.splines if hasattr(o.data, "splines") else None
            pts = [Vector(b.co[:3]) for sp in vs for b in sp.bezier_points][::9] if vs else [Vector(v.co) for v in list(o.data.vertices)[::97]]
            for p in pts[:60]:
                w = o.matrix_world @ p
                d = w - o0
                ok, loc, nor, idx, ob, mx = sc.ray_cast(dg, o0, d.normalized(), distance=d.length - .08)
                n += 1
                hid += ok and ob.original.parent != o.parent and not ob.name.startswith(("rain", "gl"))
            B.append((o["txt"], o.parent, x0, x1, y0, y1))
            if x0 < .015 or x1 > .985 or y0 < .02 or y1 > .865:
                bad[(o["txt"], "edge")] = f"x {x0:.2f}-{x1:.2f} y {y0:.2f}-{y1:.2f} @{t - s['t0']:.1f}"
            if n and hid / n > .12:
                bad[(o["txt"], "hidden")] = f"{hid / n:.0%} @{t - s['t0']:.1f}"
        for i, a in enumerate(B):
            for b in B[i + 1:]:
                if a[1] != b[1] or a[1] is None:
                    ox, oy = min(a[3], b[3]) - max(a[2], b[2]), min(a[5], b[5]) - max(a[4], b[4])
                    if ox > .01 and oy > .012:
                        bad[(a[0], "overlaps " + b[0])] = f"{ox:.2f}x{oy:.2f} @{t - s['t0']:.1f}"
    for (a, k), v in bad.items():
        print(f"LAYOUT {s['id']}: '{a}' {k} {v}", flush=True)
    return len(bad)


def main():
    ep, cmd, a = sys.argv[1], sys.argv[2], sys.argv[3:]
    opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d  # noqa: E731
    shots = load(ep, cmd != "stills")
    if cmd == "manifest":
        rows = [{k: x[k] for k in ("id", "seg", "t0", "t1", "fps", "n", "push", "at", "src", "drift")} for x in shots]
        f = Path(ep) / "film" / "plates.json"
        f.write_text("[\n" + ",\n".join(json.dumps(r, ensure_ascii=False) for r in rows) + "\n]\n", encoding="utf-8")
        print(f"{len(rows)} shots, {sum(r['n'] for r in rows)} frames -> {f}")
        return
    outd = Path(opt("--out", "."))
    if cmd in ("stills", "render"):
        outd.mkdir(parents=True, exist_ok=True)
    w, spp = int(opt("--w", 640 if cmd == "stills" else 1600)), int(opt("--spp", 6 if cmd == "stills" else 8))
    if cmd == "stills":
        want = {}
        for item in a[0].split(","):
            sid, t = item.split(":")
            for x in shots:
                if x["id"] == sid:                       # shot:u  u = 0..1 through the shot
                    want.setdefault(sid, []).append(min(x["n"] - 1, int(float(t) * x["n"])))
                elif x["seg"] == sid and x["t0"] <= float(t) < x["t1"]:
                    want.setdefault(x["id"], []).append(int((float(t) - x["t0"]) * x["fps"]))
        for x in shots:
            if x["id"] in want:
                render(x, want[x["id"]], lambda s, f: outd / f"{s['id']}_{f:04d}.jpg", w, spp)
        return
    if cmd == "thumb":                                    # film/thumb.py: build(ctx) -> one 1280x720 picture, many samples
        import bpy
        import garden as G
        import thumb
        G.reset()
        sc = G.setup(int(opt("--w", 1280)), int(opt("--w", 1280)) * 9 // 16, int(opt("--spp", 48)))
        random.seed(1)
        thumb.build(None)
        sc.render.filepath = opt("--out", str(Path(ep).resolve() / "film" / "thumb_bg.jpg"))
        bpy.ops.render.render(write_still=True)
        return
    if cmd == "check":
        k, n = map(int, opt("--part", "0/1").split("/"))
        ids = opt("--only")
        mine = [x for i, x in enumerate(shots) if i % n == k and (not ids or x["id"] in ids.split(","))]
        tot = sum(check(x) for x in mine)
        print(f"checked {len(mine)} shots, {tot} layout problem(s)")
        return
    k, n = map(int, opt("--part").split("/"))
    base = 0
    for x in shots:
        fr = [f for f in range(x["n"]) if (base + f) % n == k]
        base += x["n"]
        if fr:
            render(x, fr, lambda s, f: outd / f"{s['id']}_{f:04d}.jpg", w, spp)


if __name__ == "__main__":
    main()
