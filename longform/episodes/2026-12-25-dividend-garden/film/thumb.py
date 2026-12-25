"""Thumbnail background (film/thumb_bg.jpg): python longform/blender/film.py <episode> thumb"""
import random

from stagekit import *  # noqa: F401,F403


def build(c):
    g, _ = meadow("gold", seed=5, flat=8, grass=2200, trees=False, el=30, az=-50)
    rd = random.Random(7)
    for i, (x, y) in enumerate(((-9.5, 12), (-6.4, 14.5), (-3.2, 16), (9.5, 11), (12.5, 13))):
        Tree((x, y, g.z(x, y)), 1.25, seed=2 + i % 4, pal=("green", "deep", "olive")[i % 3], fruit=16, r=.2)
    tr = Tree((2.9, 3.0, 0), 1.18, kind="old", pal="green", seed=4, fruit=110, r=.30)
    tr.breathe(0)
    pile(150, .27, 2.9, 3, (2.6, .9, 0))
    f = Gardener((2.15, -2.35, 0), -.10, 1.62)
    f.pose(L=(-.36, -.20, .72), R=(.36, -.20, .72), mood="oh", tilt=(-.16, .05, 0))
    for i in range(34):                               # coins in the air around the crown and the gardener
        x, y, z = rd.uniform(-.6, 6.0), rd.uniform(-1.6, 2.4), rd.uniform(1.0, 4.9)
        if abs(x - 2.15) < .95 and y < .4 and z < 3.3:
            continue
        coin(None, (x, y, z), (rd.uniform(.7, 2.4), rd.uniform(-.7, .7), rd.uniform(0, 6)), rd.uniform(.19, .30))
    for x, y, z, r in ((-.85, -3.9, .55, .34), (4.35, -3.7, 2.7, .42), (.55, -4.0, 2.95, .30)):
        coin(None, (x, y, z), (1.25, .35, x), r)
    simple_cam((-.2, -8.6, 1.35), (.25, 0, 2.05), 40, 1.3, (2.15, -2.4, 1.4))
