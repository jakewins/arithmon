"""capture.py north | west | open: what stops a player without a monster from leaving Paper Town."""

import sys

from driver import Game
from timeline import follow

TOWN = "spyder_paper_town"
NONE = {"dantebin": None, "firstfightdue": None, "firstfightend": None, "mymonchoice": None}

which = sys.argv[1]
if which == "north":
    g = Game(map=TOWN, tile=(14, 3), facing="up", variables=NONE, party=[])
    for x in (14, 13):
        g.walk_to(x, 2)
        g.walk_one("u")
        print(f"the player steps on ({x},1)", g.busy_events())
        follow(g, "north" if x == 14 else "")
        print("free", g.is_free(), "exits", g.exits(g.tile), "npcs", [n["slug"] for n in g.npcs()])
        print("walks back", [g.walk_one(d) for d in "dd"], g.tile)
elif which == "west":
    g = Game(map=TOWN, tile=(4, 13), facing="left", variables=NONE, party=[])
    print("a path on foot to the west edge:", g.find_path([(1, y) for y in range(14, 18)]))
    g.walk_to(2, 14)
    g.key("left", True)
    g.step(60)
    g.key("left", False)
    print("left held for a second at (2,14):", g.tile)
    print("the player is put on (1,14), as only a swimmer gets there")
    g.teleport(TOWN, (1, 14), "left")
    follow(g, "west", most=3)
    follow(g, most=9)
    print("after three rounds: player", g.tile, "free", g.is_free(), "events", g.busy_events())
else:
    g = Game(map=TOWN, tile=(14, 3), facing="up")
    g.walk("uu")
    print("with a monster on (14,1): free", g.is_free(), "events", g.busy_events())
    g.set_variables({"firstfightdue": None})
    g.walk_one("u")
    g.step(60)
    print("firstfightdue not set, on (14,0):", g.map, g.tile, g.player.facing.value, g.is_free())
    g.walk("dd")
    g.set_variables({"firstfightdue": "no"})
    g.walk("u")
    g.walk_one("u")
    g.wait_until(lambda: g.map != TOWN and g.is_free(), "Route 1")
    print("firstfightdue:no ->", g.map, g.tile, g.player.facing.value)
print("errors", g.errors)
