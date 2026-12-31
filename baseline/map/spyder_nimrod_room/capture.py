"""capture.py map | press | flashback argon|enforcers: the room where two flashbacks play. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game
from room import walkable
from timeline import follow, look

signal.alarm(110)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
g = Game(map="spyder_nimrod_room", tile=(7, 3), party=[("rockitten", 60)], variables={"dojothrimonster": "yes"})
g.wait_free()
if mode == "map":
    floor.picture(g)
if mode == "press":
    floor.press(g, [t for t in walkable(g) if t != (8, 3)])
if mode == "flashback":
    name, start, tile = {"argon": ("zircon_argon", "spyder_nimrod_middle", (14, 10)), "enforcers": ("enforcers_response", "spyder_wayfarer_inn1", (9, 7))}[sys.argv[2]]
    g.teleport(start, tile, "up")
    g.wait_free()
    # A question on that map sets the variable, and an event there brings the player here.
    g.action("set_variable", f"{name}:yes")
    follow(g, sys.argv[2])
    g.step(200)
    now = look(g)
    print("now", {k: now[k] for k in ("map", "player", "tint", "camera", "states")}, name, g.variables().get(name), "flashback", g.variables().get("flashback"))
print("errors", sorted(set(g.errors)))
