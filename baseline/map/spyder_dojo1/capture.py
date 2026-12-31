"""capture.py map|press|talk [who ...]|boards: the ground floor of the dojo. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game

signal.alarm(110)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
g = Game(map="spyder_dojo1", tile=(11, 10), party=[("rockitten", 10)], variables={"wanintro": "yes"})
g.wait_free()
if mode == "map":
    floor.picture(g)
if mode == "press":
    floor.press(g)
if mode == "talk":
    floor.talk(g, sys.argv[2:])
if mode == "boards":
    for name, x in (("a", 1), ("b", 6), ("c", 14), ("d", 19)):
        g.teleport("spyder_dojo1", (x, 2), "up")
        g.wait_free()
        g.press("a", after=20)
        print(name, g.read_dialogs(shot=f"board-{name}"))
print("errors", sorted(set(g.errors)))
