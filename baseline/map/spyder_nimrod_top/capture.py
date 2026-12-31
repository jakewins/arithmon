"""capture.py map | press [x,y] | talk x,y who ...: the top floor of Nimrod. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game
from room import walkable

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
start = tuple(map(int, sys.argv[2].split(","))) if len(sys.argv) > 2 else (1, 18)
g = Game(map="spyder_nimrod_top", tile=start, party=[("rockitten", 60)], variables={"dojothrimonster": "yes"})
g.wait_free()
if mode == "map":
    floor.picture(g)
if mode == "press":
    floor.press(g, [t for t in walkable(g) if t != (3, 5)])
if mode == "talk":
    floor.talk(g, sys.argv[2:])
print("errors", sorted(set(g.errors)))
