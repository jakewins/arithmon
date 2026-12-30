"""capture.py room|talk: the public relations office of Shaft in Leather Town. See BASELINE.md."""

import signal
import sys

from driver import Game
from room import map_picture, report_doors, report_events, report_presses, send_away

signal.alarm(280)  # SDL swallows a plain kill of a run that hangs.
HOUSE = "spyder_leather_shaft2"
PEOPLE = {"spyder_leathershaft2_colin": "Create NPCs"}
g = Game(map="spyder_leather_town", tile=(24, 4), facing="up", money=500)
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
    report_presses(g)
    report_events(g)
    g.walk_one("u")
    report_doors(g)
else:
    for slug in PEOPLE:
        was = [n for n in g.npcs() if n["slug"] == slug]
        g.talk(slug)
        print(slug, was, "from", g.tile, g.read_dialogs(shot=slug.rsplit("_", 1)[1]))
        g.wait_free()
        print("  after", [n for n in g.npcs() if n["slug"] == slug], g.menu())
    for name, at, facing in (("pc", (0, 7), "up"), ("papers", (2, 7), "up"), ("dude", (7, 5), "up"), ("achievement", (4, 3), "up")):
        g.walk_to(*at)
        g.turn(facing)
        g.press("a")
        print(name, g.read_dialogs(shot=name))
        g.wait_free()
print("errors", g.errors)
