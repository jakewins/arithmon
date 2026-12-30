"""capture.py room|wall|shop <x> <y> <facing>: the Scoop of Flower City. See BASELINE.md."""

import sys

from driver import Game
from room import map_picture, report_doors, report_events, report_presses

SCOOP = "spyder_flower_scoop"
g = Game(map=SCOOP, tile=(6, 9), facing="up", money=20000, variables={"ocaptain": "done"})
g.wait_free()
if sys.argv[1] == "room":
    print("music", g.state()["music"], "npcs", g.npcs())
    map_picture(g, "map")
    report_presses(g)
    report_doors(g)
    report_events(g)
elif sys.argv[1] == "wall":
    for tile in ((3, 0), (0, 0), (1, 5)):
        g.walk_to(*tile)
        print("on foot at", g.tile, "exits", g.exits(g.tile))
        g.shot(f"wall-{tile[0]}")
    g.turn("down")
    g.press("a")
    print("A behind the counter:", g.dialog(), g.menu())
else:
    tile, facing = (int(sys.argv[2]), int(sys.argv[3])), sys.argv[4]
    g.walk_to(*tile)
    g.turn(facing)
    g.press("a")
    print("at", tile, facing, g.read_dialogs(shot="welcome" if facing == "left" else None), g.npcs())
    g.step(30)
    print("menu", g.menu(), g.client.current_state.name)
    g.shot(f"shop-{facing}")
    economy = g.client.get_npc("spyder_shopassistant").economy
    print("economy", [(i.slug, i.price, i.cost, i.inventory) for i in economy.model.items], economy.model.monsters)
    g.press("a", after=40)
    print("menu", g.menu())
    g.shot(f"list-{facing}")
print("errors", g.errors)
