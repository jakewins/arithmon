"""capture.py room|back: the pet shop of Flower City. See BASELINE.md."""

import sys

from driver import Game
from room import map_picture, report_doors, report_events, report_presses, send_away

SHOP, TOWN = "spyder_flower_petshop", "spyder_flower_city"
g = Game(map=SHOP, tile=(9, 7), facing="up")
g.wait_free()
if sys.argv[1] == "room":
    print("music", g.state()["music"], "npcs", g.npcs())
    map_picture(g, "map")
    seen = set()
    for _ in range(60 * 60):
        g.step()
        seen |= {(n["slug"], n["x"], n["y"]) for n in g.npcs()}
    print("in a minute", len(seen), sorted(seen))
    send_away(g, "spyder_flowerpetshop_denzel", "Create Shop Keeper")
    report_presses(g)
    report_events(g)
    report_doors(g)
if sys.argv[1] == "back":
    # Out by the back door into the pen, and in again.
    send_away(g, "spyder_flowerpetshop_denzel", "Create Shop Keeper")  # He can stand in the way.
    g.walk_to(1, 6)
    g.key("left", True)
    g.wait_until(lambda: g.map == TOWN, "the back door", 10)
    g.key("left", False)
    g.wait_free()
    g.step(30)
    print("out at", g.map, g.tile, g.player.facing.value, "exits", g.exits(g.tile))
    g.shot("pen")
    g.key("right", True)
    g.wait_until(lambda: g.map == SHOP, "the back door from outside", 10)
    g.key("right", False)
    g.wait_free()
    g.step(30)
    print("in at", g.map, g.tile, g.player.facing.value)
print("errors", g.errors)
