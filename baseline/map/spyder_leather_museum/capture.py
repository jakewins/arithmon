"""capture.py room|talk: the museum of Leather Town. See BASELINE.md."""

import signal
import sys

from driver import DriverError, Game
from room import map_picture, report_doors, report_events, report_presses, send_away, walkable

signal.alarm(280)  # SDL swallows a plain kill of a run that hangs.
HOUSE = "spyder_leather_museum"
PEOPLE = {
    "spyder_leathermuseum_giles": "Create Shopkeeper",
    "spyder_leathermuseum_historian": "Create Historian",
    "spyder_leathermuseum_davie": "Create Miner",
    "spyder_leathermuseum_kasey": "Create Postboy",
    "spyder_leathermuseum_security": "Create Security",
    "spyder_leathermuseum_visitor": "Create Visitor",
}
g = Game(map="spyder_leather_town", tile=(25, 15), facing="up", money=500)
g.wait_free()
g.walk_one("u")
g.wait_until(lambda: g.map == HOUSE and g.is_free(), "the room", 10)
g.step(30)
print("arrived", g.tile, g.player.facing.value, "music", g.state()["music"], "npcs", g.npcs())
if sys.argv[1] == "room":
    map_picture(g, "map")
    seen: dict[str, set] = {}
    for _ in range(60 * 60):
        g.step()
        for n in g.npcs():
            seen.setdefault(n["slug"], set()).add((n["x"], n["y"]))
    for slug, tiles in seen.items():
        print("in a minute", slug, len(tiles), sorted(tiles)[:12])
    for slug, event in PEOPLE.items():
        send_away(g, slug, event)
    g.teleport(HOUSE, (1, 7), "up")  # Past the ticket line, which baseline/event/museum-ticket records.
    report_presses(g, [t for t in walkable(g) if t[1] < 9 or t[0] > 2])
    report_doors(g)
    report_events(g)
else:
    g.teleport(HOUSE, (1, 7), "up")  # Past the ticket line, which baseline/event/museum-ticket records.
    for slug in PEOPLE:
        was = [n for n in g.npcs() if n["slug"] == slug]
        for _ in range(40):  # They wander.
            try:
                g.talk(slug)
                break
            except DriverError:
                g.step(40)
        print(slug, was, "from", g.tile, g.read_dialogs(shot=slug.rsplit("_", 1)[1]))
        g.wait_free()
        print("  after", [n for n in g.npcs() if n["slug"] == slug], g.menu())
    for name, at, facing in (("shaft", (7, 6), "up"), ("agate", (6, 8), "up"), ("opal", (7, 8), "up"), ("emerald", (9, 8), "up"),
                             ("ruby", (10, 8), "up"), ("quartz", (12, 8), "up"), ("diamond", (13, 8), "up"),
                             ("nimrod1", (16, 4), "up"), ("nimrod2", (19, 4), "up"), ("nimrod3", (22, 4), "up"),
                             ("nimrod4", (25, 4), "up"), ("nimrod5", (28, 4), "up")):
        for _ in range(40):
            try:
                g.walk_to(*at)
                break
            except DriverError:
                g.step(40)
        g.turn(facing)
        g.press("a")
        print(name, g.read_dialogs(shot=name))
        g.wait_free()
print("errors", g.errors)
