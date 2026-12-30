"""capture.py room|talk: the second house in Flower City. See BASELINE.md."""

import sys

from driver import Game
from room import map_picture, report_doors, report_events, report_presses

g = Game(map="spyder_flower_house2", tile=(2, 6), facing="up")
g.wait_free()
if sys.argv[1] == "room":
    print("music", g.state()["music"], "npcs", g.npcs())
    map_picture(g, "map")
    report_presses(g)
    report_events(g)
    report_doors(g)
else:
    for who in ("bruce", "pip", "pip"):
        g.talk(f"spyder_flowerhouse2_{who}")
        print(who, g.tile, g.read_dialogs(shot=who), [n for n in g.npcs() if who in n["slug"]])
    g.set_variables({"xeon_creation": "done"})
    for _ in range(2):
        g.talk("spyder_flowerhouse2_pip")
        print("later: pip", g.read_dialogs(shot="pip-later"), g.variables().get("soldier_on_mission"), g.npcs())
    g.teleport("spyder_flower_city", (23, 18), "up")
    g.wait_free()
    g.walk_one("u")
    g.wait_until(lambda: g.map == "spyder_flower_house2" and g.is_free(), "the house", 10)
    g.step(30)
    print("after coming back", g.npcs())
print("errors", g.errors)
