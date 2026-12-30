"""capture.py look|night|gates|pass|doors|trade|press|signs|people|captain|sail <place>|later: Flower City. See BASELINE.md."""

import signal
import sys

from driver import DriverError, Game
from room import map_picture, report_events, report_presses, send_away, walkable

signal.alarm(560)  # SDL swallows a plain kill of a run that hangs.
MAP = "spyder_flower_city"
PEN = ("spyder_flower_rockitten", "Create Rockitten"), ("spyder_flower_conileaf", "Create Conileaf")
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
elif part == "night":
    g = game((34, 20), hour=22)
    map_picture(g, "map-night")
    print("npcs", len(g.npcs()), "music", g.state()["music"], "environment", g.client.environment_manager.get_active_environment().data.slug)
elif part == "press":
    g = game((34, 20))
    for slug, event in PEN:
        send_away(g, slug, event)
    doors = {(t["x"], t["y"]) for t in g.teleports()}
    tiles = [t for t in walkable(g) if t not in doors]
    g.teleport(MAP, (3, 5), "down")  # The part in the north west, behind the barriers.
    g.wait_free()
    report_presses(g, tiles + [t for t in walkable(g) if t not in doors and t not in tiles])
    report_events(g)
elif part == "signs":
    g = game((34, 20))
    for name, tile, facing in (("sign-town", (36, 4), "up"), ("sign-route5", (2, 7), "up"), ("sign-dojo", (35, 18), "up"),
                               ("sign-scoop", (22, 24), "up"), ("locked", (32, 4), "up")):
        g.teleport(MAP, tile, facing)
        g.wait_free()
        g.press("a")
        print(name, tile, facing, g.read_dialogs(shot=name))
elif part == "people":
    for items in ({}, {"fishing_rod": 1}):
        g = game((34, 20), items=items) if not items else g
        if items:
            g.action("add_item", "fishing_rod")
        for who in ("teach", "lissa", "fisher", "rockitten", "conileaf") if not items else ("fisher",):
            for _ in range(30):
                try:
                    g.talk(f"spyder_flower_{who}")
                    break
                except DriverError:
                    g.step(40)
            print(items, who, g.tile, g.read_dialogs(shot=who if not items else None), [n for n in g.npcs() if who in n["slug"]], "bag", g.items())
elif part == "captain":
    g = game((17, 29), variables={"captainreturns": "yes"})
    map_picture(g, "map-captain")
    print([(n["slug"], n["x"], n["y"], n["facing"]) for n in g.npcs()])
    for late in ({}, {"seentimber": "yes"}, {"seentimber": "yes", "seencandy": "yes"}, {"seencandy": "yes"}):
        g.set_variables({"seentimber": None, "seencandy": None, **late})
        g.teleport(MAP, (17, 30), "down")
        g.wait_free()
        g.press("a")
        print(late, g.read_dialogs(shot="captain" if not late else None), g.menu())
        g.step(20)
        if not late:
            g.shot("captain-menu")
        g.press("b", after=40)
        print("  cancel -> menu", g.menu(), "free", g.is_free(), "rivergoto", g.variables().get("rivergoto"))
        for _ in range(4):
            if g.is_free():
                break
            g.press("b", after=40)
elif part == "sail":
    g = game((17, 30), variables={"captainreturns": "yes", "seentimber": "yes", "seencandy": "yes"})
    g.turn("down")
    g.press("a")
    g.read_dialogs()
    place = " ".join(sys.argv[2:])
    g.choose(place)
    g.step(240)
    g.wait_free()
    print(place, "->", g.map, g.tile, g.player.facing.value, "money", g.state()["money"], "rivergoto", g.variables().get("rivergoto"))
elif part == "later":
    # The dojo's guard is gone, then the barriers too.
    g = game((19, 11), variables={"dojothrimonster": "yes"})
    print("guard", [n for n in g.npcs() if "bowie" in n["slug"]])
    print("Nimrod's door", g.go_through(next(t for t in g.teleports() if (t["x"], t["y"]) == (19, 9))))
    g.action("set_battle", "player", "won", "spyder_nimrod_tru")
    g.teleport(MAP, (6, 18), "up")
    g.wait_free()
    print("barriers", [n["slug"] for n in g.npcs() if "sign" in n["slug"]], "steps up", [g.walk_one("u") for _ in range(4)], g.tile)
    g.teleport(MAP, (10, 4), "right")
    g.wait_free()
    print("the gate in the north west", g.go_through(next(t for t in g.teleports() if (t["x"], t["y"]) == (11, 4))))
print("errors", g.errors)
