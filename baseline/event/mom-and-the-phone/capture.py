"""capture.py door|street|have|leave: Mom gives the phone before the cafe. See BASELINE.md."""

import sys

from driver import Game
from timeline import follow

which = sys.argv[1]
have = {"nu_phone": 1} if which == "have" else None
inside = which == "door"
g = Game(map="spyder_cotton_cafe" if inside else "spyder_cotton_town", tile=(8, 10) if inside else (29, 17),
         facing="down" if inside else "right", items=have, variables={"spokencottonhacker": "yes", "visitedcottoncafe": "yes" if inside else None})
g.wait_free()
before = dict(g.items())
g.sound_log.clear()
key = "down" if inside else "right"


def trackers() -> object:
    manager = getattr(g.player, "tracker", None)
    return {k: vars(v) for k, v in manager.locations.items()} if manager else None


print("trackers", trackers())
g.key(key, True)
g.wait_until(lambda: g.tile == (31, 17) and g.map == "spyder_cotton_town" or (g.map == "spyder_cotton_town" and g.tile[0] > 31), "the tile", 20)
g.step(2)
g.key(key, False)
print("on", g.tile, "state", g.client.current_state.name)
if which == "leave":
    while "app_map" not in g.items() or g.dialog() is not None:
        if g.dialog() is not None:
            g.finish_text()
            g.press("a")
        g.step()
    mom = next(n for n in g.npcs() if "mom" in n["slug"])
    print("last page read. Mom", {k: v for k, v in mom.items() if k != "slug"}, "free", g.is_free())
    g.press("menu")
    g.step(20)
    print("menu key while Mom walks: state", g.client.current_state.name)
    g.press("menu")
    g.step(20)
    g.key("up", True)
    g.wait_until(lambda: g.map == "spyder_cotton_cafe", "the cafe", 20)
    g.key("up", False)
    g.wait_free()
    print("in", g.map, "spokenmomcotton", g.variables().get("spokenmomcotton"), "phone", g.items().get("nu_phone"), "app_map", g.items().get("app_map"))
    g.key("down", True)
    g.wait_until(lambda: g.map == "spyder_cotton_town", "the town", 20)
    g.key("down", False)
    g.step(120)
    print("out on", g.tile, "free", g.is_free(), "npcs", [n["slug"] for n in g.npcs() if "mom" in n["slug"]], "errors", g.errors)
    sys.exit()
follow(g, "mom" if inside else "")
after = dict(g.items())
print("new items", {k: v for k, v in after.items() if before.get(k) != v}, "spokenmomcotton", g.variables().get("spokenmomcotton"))
print("trackers", trackers(), "npcs", [n["slug"] for n in g.npcs() if "mom" in n["slug"]], "sounds", [s["sound"] for s in g.sound_log])
g.walk_to(30, 17)
g.walk_to(31, 17)
g.step(120)
print("again on", g.tile, "free", g.is_free(), "npcs", [n["slug"] for n in g.npcs() if "mom" in n["slug"]])
print("errors", g.errors)
