"""capture.py <mode> [args]: Greenwash's laboratory floor. The modes of baseline/tools/tour.py, and scenes. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game
from timeline import follow
from tour import main

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
args = sys.argv[1:]
HOME, START = "spyder_greenwash_level2", (1, 5)
lost = args[0] == "lose" or "lost" in args
g = Game(map=HOME, tile=START, facing="down", party=[("rockitten", 5)] if lost else [("rockitten", 90), ("nut", 90)], variables={})  # fmt: skip
g.action("set_teleport_faint", "player", "spyder_candy_center.tmx", 6, 7)
g.action("set_environment", "grass")  # as it comes along from Candy Town
g.wait_free()


def step_off(tile: tuple, key: str) -> None:
    g.teleport(HOME, tile, key)
    g.wait_free()
    g.key(key, True)
    g.step(60)
    g.key(key, False)
    g.step(150)
    g.wait_free()
    print("from", tile, key, "->", g.map, g.tile, g.player.facing.value)


if args[0] == "doors":
    floor.calm(g)
    for tile in ((1, 4), (2, 4), (4, 4), (5, 4)):
        step_off(tile, "up")
    for x in range(1, 7):
        step_off((x, 26), "down")
elif args[0] == "tape":
    # tape <fossilator|dempsey> [no|again]: a recorded conversation on one of the two PCs
    floor.calm(g)
    x = {"fossilator": 9, "dempsey": 13}[args[1]]
    name = {"fossilator": "unveildefossilator", "dempsey": "dempsey_flashback"}[args[1]]
    for turn in range(2 if "again" in args else 1):
        g.teleport(HOME, (x, 2), "up")
        g.wait_free()
        g.press("a", after=30)
        print("asks", g.read_dialogs(shot=f"{args[1]}-asks") if turn == 0 else g.read_dialogs(), g.menu())
        if turn == 0:
            g.shot(f"{args[1]}-choice", full=True)
        g.choose("no" if "no" in args else "yes")
        print(follow(g, args[1], 60), g.map, g.tile, g.player.facing.value, "looks", g.player.template.slug if hasattr(g.player, "template") else "", {k: v for k, v in g.variables().items() if "flash" in k or "fossilator" in k}, "free", g.is_free())
        g.step(60)
        g.shot(f"{args[1]}-back", full=True)
        g.walk_one("d")
        print("walks", g.tile)
elif not main(g, START, [(3, 26), (4, 4), (10, 17), (9, 2), (13, 2)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
