"""capture.py room|scoop <x> <y>|tech: the Scoop of Cotton Town and what it sells. See BASELINE.md."""

import sys

from driver import Game
from room import map_picture, report_doors, report_events, report_presses

which = sys.argv[1]
SCOOP = "spyder_cotton_scoop"
g = Game(map=SCOOP, tile=(6, 9), facing="up", variables={"visitcottonmart": "yes"}, money=20000)
g.wait_free()
if which == "room":
    print("music", g.state()["music"], "npcs", g.npcs())
    map_picture(g, "map")
    g.talk("spyder_shopassistant")
    print("assistant", g.read_dialogs(shot="assistant"))
    g.wait_free()
    report_presses(g)
    g.teleport(SCOOP, (6, 9))
    report_doors(g)
    report_events(g)
else:
    tile, facing = ((3, 4), "left") if which == "tech" else ((int(sys.argv[2]), int(sys.argv[3])), sys.argv[4])
    g.walk_to(*tile)
    g.turn(facing)
    g.press("a")
    print("at", tile, facing, g.read_dialogs(), [n for n in g.npcs() if n["x"] == 1])
    g.step(30)
    print("menu", g.menu(), g.client.current_state.name)
    g.shot(f"{which}-menu" if which == "tech" or tile == (3, 6) else "scoop-side")
    shop = g.client.get_npc("spyder_wayfarer1_norm" if which == "tech" else "spyder_shopkeeper")
    economy = shop.economy
    print("economy", [(i.slug, i.price, i.cost, i.inventory) for i in economy.model.items], economy.model.monsters)
print("errors", g.errors)
