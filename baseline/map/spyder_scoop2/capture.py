"""capture.py map | press | talk | doors: Reese's office in Scoop. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game
from room import report_doors

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
g = Game(map="spyder_scoop2", tile=(1, 4), facing="right", party=[("rockitten", 80)], variables={"leavescoophq": "ask" if mode in ("press", "doors") else None, "timberdantewarn": "yes", "timbermom": "yes"})
g.wait_free()
if mode == "map":
    print("npcs", g.npcs(), "music", g.state()["music"])
    floor.picture(g, "map", 10)
if mode == "press":
    events = g.client.map_manager.events
    events[:] = [e for e in events if "Teleport" not in e.name]  # A turn on a door's tile leads away.
    floor.press(g)
if mode == "talk":
    floor.talk(g, [])
if mode == "doors":
    report_doors(g)
print("errors", sorted(set(g.errors)))
