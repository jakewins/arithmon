import sys

from driver import Game
from room import map_picture, report_events, report_presses

MAP = "spyder_flower_city"
part = sys.argv[1] if len(sys.argv) > 1 else "look"


def game(tile, **kw):
    return Game(map=MAP, tile=tile, party=[("nut", 40)], **kw)


if part == "look":
    g = game((34, 20), scale=1)
    map_picture(g, "map")
    print("npcs", [(n["slug"], n["x"], n["y"]) for n in g.npcs()])
    print("music", g.state()["music"], "variables", g.variables())
elif part == "gates":
    g = game((34, 21))
    for _ in range(3):
        g.walk_one("u")
    print("at the dojo", g.state()["tile"])
    g.shot("dojo-monk")
    g.talk("spyder_flower_monk")
    print(g.read_dialogs(shot="dojo-monk-talk"))
    g.teleport(MAP, (19, 13))
    print("steps to Nimrod", [g.walk_one("u") for _ in range(3)], g.state()["tile"])
    g.talk("spyder_nimrod_bowie")
    print(g.read_dialogs())
    g.teleport(MAP, (6, 18))
    print("steps to the closed road", [g.walk_one("u") for _ in range(3)], g.state()["tile"])
    g.turn("up")
    g.press("a")
    print(g.read_dialogs(shot="closed-road"))
elif part == "pass":
    g = game((34, 21), items={"dojo_pass": 1})
    print("npcs", [(n["slug"], n["x"], n["y"]) for n in g.npcs() if "monk" in n["slug"]])
    g.talk("spyder_flower_monk")
    print(g.read_dialogs())
    g.walk_to(34, 18)
    g.walk_one("u")
    g.step(200)
    print(g.state()["map"], g.state()["tile"])
elif part == "doors":
    g = game((16, 17))
    for tile, way in [((16, 16), "u"), ((25, 24), "u"), ((10, 28), "u"), ((15, 22), "u"), ((23, 18), "u"),
                      ((38, 4), "r"), ((27, 1), "u"), ((1, 9), "l"), ((1, 33), "l"), ((26, 38), "d")]:
        g.teleport(MAP, tile)
        g.walk_one(way)
        g.step(60)
        if g.map == MAP:
            g.walk_one(way)
        g.wait_free()
        print(tile, way, "->", g.state()["map"], g.state()["tile"], g.state()["facing"])
elif part == "trade":
    g = Game(map=MAP, tile=(21, 32), party=[("budaye", 20)])
    g.talk("spyder_flower_mieke")
    print(g.read_dialogs(), g.menu())
    g.choose("yes")
    print(g.read_dialogs(shot="trade"))
    print("asks for a monster", g.menu())
    g.shot("trade-pick")
    g.press("a")
    g.step(120)
    print("then", g.menu())
    g.press("a")
    g.step(300)
    print("party", [(m["slug"], m["level"]) for m in g.party()], g.variables().get("mieke_hastraded"))
print("errors", g.errors)
