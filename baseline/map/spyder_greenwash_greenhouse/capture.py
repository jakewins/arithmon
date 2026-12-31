"""capture.py <mode> [args]: Greenwash's greenhouse. The modes of baseline/tools/tour.py, and scenes. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game
from tour import main

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
args = sys.argv[1:]
HOME, START = "spyder_greenwash_greenhouse", (25, 14)
lost = args[0] == "lose" or "lost" in args
g = Game(map=HOME, tile=START, facing="up", party=[("rockitten", 5)] if lost else [("rockitten", 90), ("nut", 90)], variables={})  # fmt: skip
g.action("set_teleport_faint", "player", "spyder_candy_center.tmx", 6, 7)
if "bare" not in args:
    g.action("set_environment", "grass")  # as it comes along from Candy Town
g.wait_free()

if args[0] == "doors":
    floor.calm(g)
    for tile, key in (((25, 14), "down"), ((1, 7), "left"), ((1, 8), "left")):
        g.teleport(HOME, tile, key)
        g.wait_free()
        g.key(key, True)
        g.step(60)
        g.key(key, False)
        g.step(150)
        g.wait_free()
        print("from", tile, key, "->", g.map, g.tile, g.player.facing.value)
elif args[0] == "long":
    # Past Hunt: whom else does the long way meet?
    hunt = [(x, y) for x in (17, 21) for y in range(12, 16)]
    gluck = [(28, 12), (28, 13), (28, 14), (28, 15), (29, 11), (30, 11)]
    lewis = [(21, 9), (21, 10), (16, 3), (16, 4)]
    for name, tiles in {"Hunt, Gluck": hunt + gluck, "Hunt, Lewis": hunt + lewis, "Gluck, Lewis, Gregor, Alex": gluck + lewis + [(22, 2), (22, 3), (22, 4), (9, 14), (9, 15)]}.items():
        print("without", name, g.find_path([(1, 7)], avoid=tiles))
elif args[0] == "grass":
    g.teleport(HOME, (10, 13), "right")
    floor.grass(g, "r" * 3 + "l" * 3, 1500)
elif not main(g, START, [(1, 7), (3, 11)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
