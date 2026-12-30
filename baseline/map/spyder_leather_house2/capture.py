"""capture.py room|talk: a house in Leather Town. See BASELINE.md."""

import sys

from driver import DriverError, Game
from room import map_picture, report_doors, report_events, report_presses, send_away

HOUSE = "spyder_leather_house2"
g = Game(map=HOUSE, tile=(4, 5), facing="up")
g.wait_free()
print("music", g.state()["music"], "npcs", g.npcs())
if sys.argv[1] == "room":
    map_picture(g, "map")
    report_presses(g)
    report_doors(g)
    report_events(g)
else:
    for name in ("gabe", "memphis", "elias"):
        g.talk(f"spyder_leatherhouse2_{name}")
        print(name, "from", g.tile, g.read_dialogs(shot=name), g.npcs())
        g.wait_free()
    g.walk_to(3, 3)
    g.turn("up")
    g.press("a")
    print("tv", g.read_dialogs(shot="tv"))
print("errors", g.errors)
