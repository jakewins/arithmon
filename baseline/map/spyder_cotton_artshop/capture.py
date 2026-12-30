"""capture.py room|sold: the art shop of Cotton Town, with the paintings on the wall and without. See BASELINE.md."""

import sys

from driver import DriverError, Game
from room import map_picture, report_doors, report_events, report_presses

which = sys.argv[1]
SHOP = "spyder_cotton_artshop"
PAINTINGS = {"p_starry_night": 1, "p_monsters_eyes": 1, "p_trepidation": 1}
PEOPLE = {"spyder_cottontown_barmaid": "Make Barmaid", "spyder_cottonartshop_philis": "Make Granny",
          "spyder_cottonartshop_phoenix": "Make Goth", "spyder_cottonartshop_luvinia": "Make Florist"}
done = {"artshop_billie": "yes", "bought_bundle": "yes"}
g = Game(map=SHOP, tile=(6, 7), variables=done, items=PAINTINGS if which == "sold" else None, money=1000)
g.step(20)
print("music", g.state()["music"], "npcs", g.npcs())
map_picture(g, "map" if which == "room" else "map-sold")
seen: dict[str, set] = {}
for _ in range(60 * 60):
    g.step()
    for n in g.npcs():
        seen.setdefault(n["slug"], set()).add((n["x"], n["y"]))
print("in a minute", {k: sorted(v) for k, v in seen.items() if len(v) > 1})
for slug in [*PEOPLE, "spyder_cottonartshop_carter"]:
    for _ in range(40):
        try:
            g.talk(slug)
            break
        except DriverError:
            g.step(40)
    print(slug, g.read_dialogs(shot=f"{slug.split('_')[2]}-{which}" if which == "room" or "barmaid" in slug else None), g.menu() and g.menu()["options"])
    if g.menu():
        g.step(20)
        g.choose("no")
    g.wait_free()
events = g.client.map_manager.events
events[:] = [e for e in events if e.name not in PEOPLE.values()]
for slug in PEOPLE:
    g.action("remove_npc", slug)
g.step(10)
report_presses(g)
for name, tile in (("wall-5", (5, 4)), ("billie", (3, 4)), ("monsters", (7, 4)), ("starry", (9, 4)), ("trepidation", (11, 4))):
    g.teleport(SHOP, tile, "up")
    g.wait_free()
    try:
        g.turn("up")
        g.press("a")
        print(name, g.tile, g.read_dialogs(shot=name if name == "billie" and which == "room" else None), g.menu() and g.menu()["options"])
    except DriverError as error:
        print(name, str(error)[:200])
    if g.menu():
        g.step(20)
        g.choose("no")
    g.wait_free()
if which == "room":
    g.teleport(SHOP, (6, 7))
    report_doors(g)
report_events(g)
print("errors", g.errors)
