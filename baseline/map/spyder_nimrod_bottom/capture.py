"""capture.py map|press|talk [state] [x,y who ...]: the ground floor of Nimrod. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game
from room import walkable

signal.alarm(110)  # SDL swallows a plain kill of a run that hangs.
mode, state = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else ""
VARIABLES = {"dojothrimonster": "yes", **({"xeon_creation": state} if state in ("done", "no") else {})}
START = (3, 17) if state == "gate" else (9, 18)
g = Game(map="spyder_nimrod_bottom", tile=START, party=[("rockitten", 60)], variables=VARIABLES)
g.wait_free()
if mode == "map":
    floor.picture(g)
if mode == "press":
    floor.press(g, [t for t in walkable(g) if t[1] != 19 or t[0] not in (8, 9, 10)])  # Not from the doormat, which is a door.
if mode == "talk":
    floor.talk(g, sys.argv[3:])
print("errors", sorted(set(g.errors)))
