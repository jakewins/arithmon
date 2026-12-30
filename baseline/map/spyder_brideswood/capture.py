"""capture.py day | night"""

import sys

from driver import Game
from room import map_picture, report_doors, report_events, report_presses

night = sys.argv[1] == "night"
g = Game(map="spyder_brideswood", tile=(3, 27), hour=22 if night else 12)
print("music", g.state()["music"], "npcs", g.npcs(), "ran", [e["name"] for e in g.event_log])
map_picture(g, "map-night" if night else "map")
if not night:
    report_presses(g)
    report_doors(g)
    report_events(g)
print("errors", g.errors)
