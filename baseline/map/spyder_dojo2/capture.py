"""capture.py map|press|intro|talk: the second floor of the dojo. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game
from timeline import follow

signal.alarm(110)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
MAP, MASTER, BELOW = "spyder_dojo2", "wan", ("spyder_dojo1", (11, 5))
if mode == "intro":
    g = Game(map=BELOW[0], tile=BELOW[1], facing="right", party=[("rockitten", 10)])
    g.key("right", True)
    g.wait_until(lambda: g.map == MAP, "the floor", 10)
    g.key("right", False)
    follow(g, "intro")
    print("exits after it", g.exits(g.tile), "variables", {k: v for k, v in g.variables().items() if "intro" in k})
    g.teleport(MAP, (11, 9), "left")
    g.wait_free()
    g.walk_one("l")
    g.step(200)
    print("onto the tile again", g.tile, g.map, g.dialog())
else:
    g = Game(map=MAP, tile=(11, 10), party=[("rockitten", 10)], variables={"wanintro": "yes", "tuintro": "yes"})
    g.wait_free()
if mode == "map":
    floor.picture(g)
if mode == "press":
    floor.press(g)
if mode == "talk":
    floor.talk(g, [f"spyder_dojo_{MASTER}"])
print("errors", sorted(set(g.errors)))
