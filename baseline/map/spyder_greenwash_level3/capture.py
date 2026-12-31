"""capture.py <mode> [args]: Greenwash's top floor. The modes of baseline/tools/tour.py, and scenes. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game
from timeline import follow
from tour import main

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
args = sys.argv[1:]
HOME, START = "spyder_greenwash_level3", (2, 5)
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
    for tile in ((1, 4), (2, 4)):
        step_off(tile, "up")
elif args[0] == "incident":
    # incident [no]: the soldier's tale in Candy Town's cafe
    g.teleport("spyder_candy_cafe", (4, 7), "left")
    g.wait_free()
    for _ in range(2):
        g.press("a", after=30)
        print("says", g.read_dialogs(), g.menu())
        if g.menu():
            g.choose("no" if "no" in args else "yes")
            print(follow(g, "incident", 90), g.map, g.tile, g.player.facing.value, {k: v for k, v in g.variables().items() if "flash" in k or "incident" in k}, "free", g.is_free())
            g.step(60)
    g.walk_one("d")
    print("walks", g.tile)
elif not main(g, START, [(8, 4), (10, 11)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
