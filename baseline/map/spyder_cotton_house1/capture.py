"""capture.py room: a house in Cotton Town. See BASELINE.md."""

from driver import DriverError, Game
from room import map_picture, report_doors, report_events, report_presses

HOUSE = "spyder_cotton_house1"
g = Game(map=HOUSE, tile=(6, 6), facing="up")
g.step(20)
people = g.npcs()
print("music", g.state()["music"], "npcs", people)
map_picture(g, "map")
seen: dict[str, set] = {}
for _ in range(60 * 60):
    g.step()
    for n in g.npcs():
        seen.setdefault(n["slug"], set()).add((n["x"], n["y"], n["facing"]))
print("in a minute", {k: sorted(v) for k, v in seen.items() if len(v) > 1})
for slug in [n["slug"] for n in people]:
    for _ in range(40):
        try:
            g.talk(slug)
            break
        except DriverError:
            g.step(40)
    print(slug, g.read_dialogs(shot=slug.split("_")[2]), "from", g.tile)
    g.wait_free()
events = g.client.map_manager.events
events[:] = [e for e in events if e.name != "Create Homemaker"]
g.action("remove_npc", "spyder_cottoncafe_juliana")
g.step(10)
report_presses(g)
for name, tile, facing in (("tv", (9, 3), "up"),):
    g.walk_to(*tile)
    g.turn(facing)
    g.press("a")
    print(name, g.read_dialogs(shot=name))
g.teleport(HOUSE, (6, 6))
g.wait_free()
report_doors(g)
report_events(g)
print("errors", g.errors)
