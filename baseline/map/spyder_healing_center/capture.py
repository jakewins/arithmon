"""capture.py day|kernel: the cathedral of Cotton Town. See BASELINE.md."""

import sys

from driver import Game
from room import map_picture, report_doors, report_presses

kernel = sys.argv[1] == "kernel"
g = Game(map="spyder_healing_center", tile=(6, 7), variables={"kernelquest": "yes"} if kernel else None)
g.wait_free()
print("music", g.state()["music"], "npcs", g.npcs(), "faint point", vars(g.player.teleport_faint))
map_picture(g, "map-kernel" if kernel else "map")
# No teleport before the end: each new visit adds the events of spyder_cathedral.yaml once more.
for name, tile in (("sign", (1, 3)), ("computer", (10, 4))):
    g.walk_to(*tile)
    g.turn("up")
    g.press("a", after=20)
    print(name, "menu", g.menu(), "text", g.read_dialogs(shot="computer-kernel" if kernel and name == "computer" else None if kernel else name))
    if g.menu():
        g.shot(name)
        g.choose("log off")
    g.wait_free()
if kernel:
    for slug in [n["slug"] for n in g.npcs() if n["slug"] != "spyder_cathedral_nurse"]:
        g.set_variables({"bumpintomom": None})
        g.talk(slug)
        print(slug, g.read_dialogs(), "bumpintomom", g.variables().get("bumpintomom"))
        g.wait_free()
    g.set_variables({"bumpintomom": None})
report_presses(g)
g.walk_to(6, 9)
if kernel:
    g.set_variables({"kernelquestbegin": "yes"})  # Else Mom stops the player right outside.
report_doors(g)
events = {}
for event in g.event_log:
    events[event["name"]] = events.get(event["name"], 0) + 1
print("events that ran", events)
print("errors", g.errors)
