"""capture.py map|night|captain|doorman|pass|midas|press|talk [who] | seen | swim [pass] | mom <x,y>: Timber Town. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, args = sys.argv[1], sys.argv[2:]
HOME = "spyder_timber_town"
states = {"captain": {"captainreturns": "yes"}, "midas": {"walledmidas": "yes"}}.get(mode, {})
items = {"gold_pass": 1} if mode in ("pass", "midas") else {}
g = Game(map=HOME, tile=(5, 3), party=[("rockitten", 60)], items=items, hour=23 if mode == "night" else 12,
         variables={"timberdantewarn": "yes", "timbermom": "yes", **states})
g.wait_free()
if mode in ("map", "night", "captain", "pass", "midas"):
    floor.picture(g, "map" if mode == "map" else f"map-{mode}", 20)
if mode == "press":
    floor.press(g)
if mode == "talk":
    floor.talk(g, args)
if mode in ("doorman", "pass", "midas"):
    g.set_variables({"swimming": "yes"})  # The water is the only way to the garden.
    g.step(10)
    print("Midas and the doorman", [(n["slug"], n["x"], n["y"], n["facing"]) for n in g.npcs() if "walled" in n["slug"]])
    floor.talk(g, ["33,15" if mode == "doorman" else "31,9", *(n["slug"] for n in g.npcs() if "walled" in n["slug"])], shots=False)
    g.teleport(HOME, (33, 15), "up")
    g.wait_free()
    g.shot(mode)
    print("from (33, 15) up to the garden's door:", "way" if g.find_path([(31, 8)]) is not None else "no way")
if mode == "seen":
    # Which ways into the town open the captain's trip to it.
    ways = {"Route 5": ((4, 0), "down", "d"), "Flower City": ((39, 13), "left", "l"), "tunnel": ((14, 39), "up", "uull"), "Route E": ((33, 39), "up", "uu"),
            "Scoop": ((29, 23), "down", "ddll"), "Scoop, side door": ((17, 20), "down", "dd"), "clinic": ((8, 7), "down", "dd"), "pier": ((8, 21), "up", "u")}
    for name, (tile, facing, steps) in ways.items():
        g.player.tracker.locations.pop("timber_town", None)
        g.set_variables({"seentimber": None, "swimming": "yes" if name in ("Flower City", "Route E") else "no"})
        g.teleport(HOME, tile, facing)
        g.wait_free()
        g.step(20)
        walked = [g.walk_one(c) and g.tile for c in steps]
        g.step(20)
        print(name, tile, walked, "seentimber", g.variables().get("seentimber"))
if mode == "swim":
    # With real keys: ask for the swim, go to each door on the water, and to the garden.
    g.action("add_item", "surfboard")
    if args:
        g.action("add_item", "gold_pass")
        g.teleport("spyder_timber_house", (6, 6))  # The doorman chooses a place when the map loads.
        g.wait_free()
        g.teleport(HOME, (19, 37))
        g.wait_free()
        g.set_variables({"seentimber": None})
        floor.calm(g)
    g.walk_to(32, 25)
    print("doorman", [(n["x"], n["y"], n["facing"]) for n in g.npcs() if "walled" in n["slug"]])
    g.turn("right")
    g.press("a")
    print(g.read_dialogs(shot="swim" if not args else None), g.menu()["options"])
    g.choose("yes")
    g.wait_free()
    g.step(10)
    print("in the water", g.walk_one("r"), g.tile, g.player.appearance_manager.state.sprite_name, "music", g.state()["music"], "environment", g.client.environment_manager.get_active_environment().data.slug)
    floor.calm(g)
    events = g.client.map_manager.events
    for goal in ((33, 16), (31, 8), (32, 14)):
        path = g.find_path([goal])
        print("to", goal, "way" if path is not None else "no way")
    if args:
        g.walk_to(31, 8)
        print("at the garden", g.tile, "swimming", g.variables().get("swimming"))
        g.shot("garden")
        g.walk_one("u")
        g.wait_until(lambda: "garden" in g.map, "the garden", 10)
        g.wait_free()
        print("inside", g.map, g.tile)
        g.walk_one("d")
        g.wait_until(lambda: g.map == HOME, "the town", 10)
        g.wait_free()
        g.step(30)
        print("out again", g.tile, g.player.facing.value, "doorman", [(n["x"], n["y"]) for n in g.npcs() if "walled" in n["slug"]])
    else:
        for door in ((39, 12), (39, 13), (39, 14), (33, 39), (34, 39)):
            letter = "r" if door[0] == 39 else "d"
            g.teleport(HOME, (door[0] - 1, door[1]) if letter == "r" else (door[0], 38), "right")
            g.wait_free()
            g.key("right" if letter == "r" else "down", True)
            g.wait_until(lambda: g.map != HOME, "the door", 10)
            g.key("right" if letter == "r" else "down", False)
            g.wait_free()
            g.step(10)
            print("door", door, "->", g.map, g.tile, g.player.facing.value, "swims", g.player.appearance_manager.state.sprite_name)
if mode == "mom":
    from timeline import follow

    at = tuple(map(int, args[0].split(",")))
    g.set_variables({"timbermom": None})
    g.action("set_battle", "player", "won", "spyder_scoop_arachne")
    g.teleport("spyder_timber_house", (6, 6))
    g.wait_free()
    g.teleport(HOME, at, "down")
    follow(g, "mom" if at == (17, 20) else "")
    g.step(60)
    print("timbermom", g.variables().get("timbermom"), "bag", g.items(), "at", g.tile, "free", g.is_free(), "npcs", [n["slug"] for n in g.npcs()])
    print("walks", [g.walk_one(c) and g.tile for c in "dl"])
print("errors", sorted(set(g.errors)))
