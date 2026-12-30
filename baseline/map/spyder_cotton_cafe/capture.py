"""capture.py before|after: the café of Cotton Town, before and after the hacker's talk. See BASELINE.md."""

import sys

from driver import DriverError, Game
from room import map_picture, report_doors, report_events, report_presses

which = sys.argv[1]
CAFE = "spyder_cotton_cafe"
after = {"visitedcottoncafe": "yes", "spokencottonhacker": "yes", "spokenmomcotton": "yes"}
g = Game(map=CAFE, tile=(6, 9), variables=after if which == "after" else {"spokencottonhacker": "yes", "spokenmomcotton": "yes"})
g.step(30)
print("music", g.state()["music"], "npcs", g.npcs())
map_picture(g, "map" if which == "before" else "map-after")
seen, turns, last, start = set(), [], {}, g.frame
for _ in range(60 * 40):
    g.step()
    for n in g.npcs():
        if n["slug"].endswith("cayden"):
            seen.add((n["x"], n["y"]))
        elif n["slug"].endswith(("wilford", "juliana")):
            name = n["slug"][18:]
            if last.get(name) != n["facing"]:
                last[name] = n["facing"]
                turns.append((g.frame - start, name, n["facing"]))
print("Cayden walks on", sorted(seen), "turns", turns[:14])
for slug in ("juliana", "lotus", "wilford", "hillary", "cayden") + (("hacker",) if which == "after" else ()):
    full = "spyder_cottontown_hacker" if slug == "hacker" else f"spyder_cottoncafe_{slug}"
    for _ in range(30):
        try:
            g.talk(full)
            break
        except DriverError:
            g.step(40)
    me = next(n for n in g.npcs() if n["slug"] == full)
    print(slug, (me["x"], me["y"], me["facing"]), g.read_dialogs(shot=f"{slug}-{which}" if which == "before" or slug in ("juliana", "hillary", "hacker") else None), g.menu() and g.menu()["options"])
    if g.menu():
        g.step(20)
        g.choose("no")
    g.wait_free()
events = g.client.map_manager.events
events[:] = [e for e in events if e.name not in ("Create Goth (1st)",)]
g.action("remove_npc", "spyder_cottoncafe_cayden")
g.step(10)
report_presses(g)
g.teleport(CAFE, (6, 9))
g.wait_free()
report_doors(g)
report_events(g)
print("errors", g.errors)
