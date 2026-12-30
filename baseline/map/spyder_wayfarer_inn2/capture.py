"""capture.py room|talk: the upper floor of the Wayfarer Inn. See BASELINE.md."""

import signal
import sys

from driver import Game
from room import map_picture, report_doors, report_events, report_presses, send_away

signal.alarm(280)  # SDL swallows a plain kill of a run that hangs.
MAP = "spyder_wayfarer_inn2"
PEOPLE = {
    "spyder_wayfarer2_gae": "Create Granny",
    "spyder_wayfarer2_kim": "Create Maniac",
    "spyder_wayfarer1_bravo": "Create Bravo",
    "spyder_wayfarer1_james": "Create James",
}
g = Game(map=MAP, tile=(5, 3), facing="up", party=[("rockitten", 9), ("nut", 5)], money=500)
g.wait_free()
which = sys.argv[1]
if which == "room":
    print("music", g.state()["music"], "environment", g.client.environment_manager.get_active_environment().data.slug, "npcs", g.npcs())
    map_picture(g, "map")
    seen = set()
    for _ in range(60 * 30):
        g.step()
        seen |= {(n["slug"], n["x"], n["y"]) for n in g.npcs()}
    print("in half a minute", len(seen), "places for", len(g.npcs()), "people")
    for trainer in ['spyder_wayfarer1_bravo', 'spyder_wayfarer1_james']:
        g.action("set_battle", "player", "won", trainer)
    for slug, event in PEOPLE.items():
        send_away(g, slug, event)
    report_presses(g)
    report_events(g)
    report_doors(g)
if which == "talk":
    for slug in ['spyder_wayfarer2_gae', 'spyder_wayfarer2_kim']:
        g.talk(slug)
        print(slug, "from", g.tile, g.read_dialogs(shot=slug.rsplit("_", 1)[1]), "then", g.npcs())
        g.wait_free()
    for tile, facing in (((11, 7), "up"), ((12, 7), "up")):
        g.teleport(MAP, tile, facing)
        g.wait_free()
        g.press("a")
        print("tv from", tile, g.read_dialogs(shot=f"tv-{tile[0]}"))
        g.wait_free()
print("errors", g.errors)
