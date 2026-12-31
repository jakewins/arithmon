"""capture.py <mode> [args]: the Cotton Tunnel. The modes of baseline/tools/tour.py, and scenes. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game
from timeline import follow
from tour import main

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
args = sys.argv[1:]
HOME, START = "spyder_cotton_tunnel", (3, 15)
shut = "shut" in args  # before Drokoro
lost = args[0] == "lose" or "lost" in args
g = Game(map=HOME, tile=START, facing="up", party=[("rockitten", 5)] if lost else [("rockitten", 100), ("nut", 100)], variables={} if shut else {"dragonscavedrokoro": "yes"})  # fmt: skip
g.action("set_teleport_faint", "player", "spyder_candy_center.tmx", 6, 7)
g.wait_free()


def who() -> list:
    return [(n["slug"].split("_", 2)[2], n["x"], n["y"], n["facing"]) for n in g.npcs()]


if args[0] == "blocked":
    # The way to the cave before Drokoro, from the other end.
    print("who", who())
    floor.calm(g)
    g.teleport(HOME, (3, 14), "down")
    for _ in range(2):
        g.walk("dd") if g.tile == (3, 14) else None
        g.step(30)
        print("at", g.tile, g.read_dialogs(shot="blocked"), "->", follow(g, "blocked", 5), g.map, g.tile, g.player.facing.value)
elif args[0] == "benden":
    # benden [caught]: the talk, and the way that Benden takes
    floor.calm(g)
    if "caught" in args:
        g.action("set_tuxepedia", "player", "drokoro", "caught")
    print("can the player pass him?", g.find_path([(35, 4)]))
    g.walk_to(3, 13)
    g.turn("up")
    g.press("a", after=20)
    print(follow(g, "benden-caught" if "caught" in args else "benden", 60), g.tile, who()[:3], g.variables().get("cottontunnelbenden"))
elif args[0] == "doors":
    floor.calm(g)
    for tile, key in (((3, 15), "d"), ((35, 4), "u"), ((31, 4), "u")):
        g.teleport(HOME, tile, "up")
        g.wait_free()
        g.walk(key)
        print("on", g.tile, g.map, end=" ")
        if g.map == HOME:
            g.press({"u": "up", "d": "down"}[key], hold=5)
        g.step(150)
        g.wait_free()
        print("then", g.map, g.tile, g.player.facing.value)
elif args[0] == "grass":
    floor.grass(g, "r" * 5 + "l" * 5, 600)
elif not main(g, START, [(31, 4), (35, 4), (0, 18), (36, 9)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
