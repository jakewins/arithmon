"""capture.py map | press | ways | through | donald: Scoop's floor 3. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game
from room import report_presses
from trainers import fights

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, args = sys.argv[1], sys.argv[2:]
HOME, START, GOAL = "spyder_scoop3", (1, 11), (6, 2)
g = Game(map=HOME, tile=START, facing="up", party=[("propellercat", 90), ("possessun", 90)], variables={"timberdantewarn": "yes", "timbermom": "yes"})
g.wait_free()


def people() -> list:
    return [(n["slug"].removeprefix("spyder_scoop_"), n["x"], n["y"], n["facing"]) for n in g.npcs()]


def beat_all() -> None:
    for slug in fights(g):
        g.action("set_battle", "player", "won", slug)


if mode == "map":
    print("npcs", people(), "music", g.state()["music"])
    width, height = g.client.map_manager.map_size
    for y in range(height):
        print(f"{y:2d} " + " ".join(f"{g.exits((x, y), ignore_npcs=True) or '#':4}" for x in range(width)))
    floor.picture(g, "map", 10)
if mode == "press":
    beat_all()
    events = g.client.map_manager.events
    events[:] = [e for e in events if "Teleport" not in e.name]  # A turn on a door's tile leads away.
    floor.press(g)
    g.teleport(HOME, (5, 3), "up")
    g.wait_free()
    beat_all()
    events = g.client.map_manager.events
    events[:] = [e for e in events if "Teleport" not in e.name]
    print("the upper half:")
    report_presses(g)
if mode == "ways":
    sight = {slug.removeprefix("spyder_scoop_"): fight["sight"] for slug, fight in fights(g).items()}
    print("sight", sight)
    for start, goal in ((START, GOAL), ((5, 3), START)):
        g.teleport(HOME, start, "right")  # Facing down on (1,11) leads to the office.
        g.wait_free()
        for avoid in ([], *([n] for n in sight), list(sight)):
            print(start, "to", goal, "without", avoid, "->", g.find_path([goal], avoid=[t for n in avoid for t in sight[n]]))
if mode == "through":
    # To the stairs up by the shortest way, with real keys. Whoever is met is beaten.
    met, route = [], [g.tile]
    while g.map == HOME and len(route) < 90 and g.frame < 25000:
        if g.combat():
            g.wait_turn()
            print("met at", g.tile, people(), flush=True)
            enemies = [(m["slug"], m["level"], m["max_hp"], m["techniques"]) for m in g.combat()["enemy"]["party"]]
            money = g.state()["money"]
            print("team", enemies, g.play_battle(), "money", g.state()["money"] - money, flush=True)
            met.append(g.tile)
        elif g.dialog():
            print("says", g.read_dialogs(), flush=True)
        elif g.is_free():
            path = g.find_path([GOAL, (5, 2)])
            if not path:
                print("no way from", g.tile, "exits", g.exits(g.tile), people(), flush=True)
                break
            g.walk_one(path[0])
            route.append(g.tile)
        else:
            g.step(3)
        if g.tile in (GOAL, (5, 2)) and g.is_free():
            g.key("up", True)
            g.step(30)
            g.key("up", False)
    g.step(60)
    print("route", route)
    print("met", met, "arrives", g.map, g.tile, g.busy_events(), "money", g.state()["money"])
if mode == "donald":
    from timeline import follow
    from trainers import quiet, where

    slug = "spyder_scoop_donald"
    quiet(g, slug)
    tile = tuple(map(int, args[0].split(",")))
    g.teleport(HOME, tile, "right")
    g.wait_free()
    print("from", tile, "step", args[1], g.walk_one(args[1]), g.tile)
    follow(g, "donald" + args[0].replace(",", "-"))
    print("Donald", where(g, slug), "player", g.tile, "exits", g.exits(g.tile), "free", g.is_free())
    if g.combat():
        g.wait_turn()
        print(g.play_battle(), "money", g.state()["money"])
        print("says", g.read_dialogs())
        g.step(120)
    print("Donald", where(g, slug), "player", g.tile, g.is_free(), "exits", g.exits(g.tile), "up", g.find_path([GOAL]), "down", g.find_path([START]))
    if len(args) > 2:
        # Down to the office and up again.
        g.walk_to(*START)
        g.key("down", True)
        g.wait_until(lambda: g.map != HOME, "the office", 10)
        g.key("down", False)
        g.wait_free()
        print("office", g.map, g.tile)
        g.key("up", True)
        g.wait_until(lambda: g.map == HOME, "floor 3", 10)
        g.key("up", False)
        g.wait_free()
        quiet(g, slug)
        print("again on floor 3: Donald", where(g, slug), "way up", g.find_path([GOAL]))
print("errors", sorted(set(g.errors)))
