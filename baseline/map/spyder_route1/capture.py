"""capture.py day | night | ledges | sea"""

import sys
from collections import Counter

from driver import Game
from room import map_picture, report_doors, report_events, report_presses, send_away, walkable

which = sys.argv[1]
sea = which == "sea"
g = Game(map="spyder_route1", tile=(0, 6) if sea else (20, 18), facing="right" if sea else "up",
         hour=22 if which == "night" else 12, variables={"swimming": "yes"} if sea else None)
events = g.client.map_manager.events
if which != "day":
    events[:] = [e for e in events if not e.name.startswith("Encounters")]
print("music", g.state()["music"], "npcs", g.npcs(), "ran", [e["name"] for e in g.event_log])
if which in ("day", "night"):
    map_picture(g, "map" if which == "day" else "map-night")
if which == "day":
    send_away(g, "spyder_route1_bjorn", "Create Beachcomber")
    for start in ((20, 18), (35, 5)):  # The two parts of the map that are on land.
        g.teleport("spyder_route1", start)
        report_presses(g)
    g.teleport("spyder_route1", (20, 18))
    g.walk_to(24, 18)
    g.turn("up")
    g.press("a")
    print("sign", g.read_dialogs(shot="sign"))
    g.walk_to(20, 18)
    report_doors(g)
    report_events(g)
elif which == "ledges":
    send_away(g, "spyder_route1_bjorn", "Create Beachcomber")
    for x, y in ((13, 1), (13, 5), (13, 9)):
        g.teleport("spyder_route1", (x, y), "down")
        g.key("down", True)
        frames = []
        for frame in range(60):
            g.step()
            if not frames or frames[-1][1] != g.tile:
                frames.append((frame, g.tile))
            if y == 9 and g.tile == (x, y + 1) and not (g.out / "ledge.png").exists():
                g.shot("ledge")
            if g.tile[1] == y + 2:
                break
        g.key("down", False)
        g.step(40)
        print("down from", (x, y), frames, "ends on", g.tile, "back up:", "u" in g.exits(g.tile))
else:
    events[:] = [e for e in events if not e.name.startswith("Swim Encounters")]
    print("a swimmer gets to", walkable(g))
    mark = len(g.event_log)
    g.step(60)
    print("events in a second:", Counter(e["name"] for e in g.event_log[mark:]))
    g.shot("sea")
    for y in (6, 7):
        g.walk_to(1, y)
        g.walk_one("l")
        if g.map == "spyder_route1" and g.is_free():
            g.press("left", after=60)
        g.wait_until(lambda: g.map != "spyder_route1" and g.is_free(), "Route C")
        print("west edge", y, "->", g.map, g.tile, g.player.facing.value)
        g.key("right", True)
        g.wait_until(lambda: g.map == "spyder_route1", "Route 1")
        g.key("right", False)
        g.wait_free()
        print("  back ->", g.map, g.tile, g.player.facing.value)
        events = g.client.map_manager.events
        events[:] = [e for e in events if not e.name.startswith("Swim Encounters")]
print("errors", g.errors)
