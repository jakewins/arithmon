"""capture.py room|talk: the first house in Flower City. See BASELINE.md."""

import sys

from driver import Game
from room import map_picture, report_doors, report_events, report_presses

g = Game(map="spyder_flower_house1", tile=(6, 6), facing="up")
g.wait_free()
if sys.argv[1] == "room":
    print("music", g.state()["music"], "npcs", g.npcs())
    map_picture(g, "map")
    report_presses(g)
    report_events(g)
    report_doors(g)
else:
    for who in ("willie", "jonette"):
        g.talk(f"spyder_flowerhouse1_{who}")
        print(who, g.tile, g.read_dialogs(shot=who), [n for n in g.npcs() if who in n["slug"]])
    g.walk_to(5, 3)
    g.turn("up")
    g.press("a")
    print("tv", g.read_dialogs(shot="tv"))
print("errors", g.errors)
