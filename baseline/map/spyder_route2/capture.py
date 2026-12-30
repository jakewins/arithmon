"""capture.py day|night|events: Route 2. See BASELINE.md."""

import sys

from driver import Game
from room import map_picture, report_doors, report_events, report_presses, send_away

which = sys.argv[1]
TRAINERS = {"roddick": (5, 3), "marion": (22, 9), "graf": (29, 3)}
g = Game(map="spyder_route2", tile=(6, 3), hour=22 if which == "night" else 12)
events = g.client.map_manager.events
print("music", g.state()["music"], "npcs", g.npcs(), "ran", [e["name"] for e in g.event_log])
events[:] = [e for e in events if not e.name.startswith("random battle")]
if which != "events":
    map_picture(g, "map" if which == "day" else "map-night")
if which == "day":
    for name in TRAINERS:
        send_away(g, f"spyder_route2_{name}", f"Create {name.title()}")
    events = g.client.map_manager.events
    events[:] = [e for e in events if e.name != "Billie encounter" and not e.name.startswith("Talk ")]
    report_presses(g)
    for name, tile in (("citypark", (9, 3)), ("column1", (11, 8)), ("column2", (15, 6)), ("route2", (2, 7))):
        g.teleport("spyder_route2", tile, "left" if name == "route2" else "up")
        g.wait_free()
        g.press("a")
        print(name, tile, g.read_dialogs(shot=f"sign-{name}"))
    g.teleport("spyder_route2", (6, 3))
    report_doors(g)
if which == "events":
    # With route2billie set, Billie does not come.
    g.set_variables({"route2billie": "yes"})
    for tile in ((1, 8), (1, 9)):
        g.teleport("spyder_route2", (2, tile[1]), "left")
        g.wait_free()
        g.walk_one("l")
        g.step(120)
        print("route2billie yes, on", g.tile, "npcs", [n["slug"] for n in g.npcs()], "free", g.is_free())
    g.teleport("spyder_route2", (21, 4), "down")
    g.wait_free()
    for x in (20, 21, 22):
        g.teleport("spyder_route2", (x, 5), "down")
        g.wait_free()
        g.walk_one("d")
        g.wait_free()
        g.step(40)
        print("ledge from", (x, 5), "ends on", g.tile, "back up", "u" in g.exits(g.tile))
report_events(g)
print("errors", g.errors)
