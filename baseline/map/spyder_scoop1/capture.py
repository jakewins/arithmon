"""capture.py map | press | talk [who] | start | ways | through | gone: Scoop's ground floor. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game
from trainers import fights

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, args = sys.argv[1], sys.argv[2:]
HOME = "spyder_scoop1"
TOWN = "spyder_timber_town"
g = Game(map=TOWN, tile=(29, 24), facing="up", party=[("propellercat", 90), ("possessun", 90)], variables={"timberdantewarn": "yes", "timbermom": "yes"})
g.wait_free()


def enter() -> None:
    """Through the front door, with a real key."""
    if g.map != TOWN:
        g.teleport(TOWN, (29, 24), "up")
        g.wait_free()
    g.key("up", True)
    g.wait_until(lambda: g.map == HOME, "Scoop", 10)
    g.key("up", False)
    g.wait_free()
    g.step(30)


def people() -> list:
    return [(n["slug"].removeprefix("spyder_scoop_"), n["x"], n["y"], n["facing"]) for n in g.npcs()]


def grid() -> None:
    width, height = g.client.map_manager.map_size
    who = {(n["x"], n["y"]): n["slug"].removeprefix("spyder_scoop_")[0].upper() for n in g.npcs()}
    doors = {(t["x"], t["y"]) for t in g.teleports()}
    for y in range(height):
        print(f"{y:2d} " + "".join(who.get((x, y)) or ("*" if (x, y) == g.tile else "+" if (x, y) in doors else "." if g.exits((x, y), ignore_npcs=True) else "#") for x in range(width)))


if mode == "map":
    enter()
    print("arrives", g.tile, g.player.facing.value, "music", g.state()["music"], people())
    g.shot("arrive")
    grid()
    floor.picture(g, "map", 20)
if mode == "press":
    g.teleport(HOME, (0, 3))
    g.wait_free()
    floor.press(g)
if mode == "talk":
    g.teleport(HOME, (0, 3))
    g.wait_free()
    floor.talk(g, args)
if mode in ("start", "ways"):
    enter()
    print("arrives", g.tile, "exits with people", g.exits(g.tile), "without", g.exits(g.tile, ignore_npcs=True), people())
    g.shot("arrive")
if mode == "start":
    # Back out, at once: the door is where Lanth stands.
    print("down:", g.walk_one("d"), g.tile, g.map, "states", g.client.active_state_names)
    g.press("a")
    print("A:", g.read_dialogs() if g.dialog() else "nothing", "battle", g.combat() is not None)
if mode == "ways":
    # Who can't be passed by? Sight tiles are left out one at a time.
    events = {slug.removeprefix("spyder_scoop_"): fight["sight"] for slug, fight in fights(g).items()}
    print("sight", events)
    for animal in ("lapinoua", "cochinia"):  # They wander, so they aren't in the way for long.
        g.action("remove_npc", f"spyder_scoop_{animal}")
    g.step(5)
    for goal in ((19, 2), (0, 4)):
        for avoid in ([], *([n] for n in events), list(events)):
            tiles = [t for n in avoid for t in events[n]]
            path = g.find_path([goal], avoid=tiles) if tiles else g.find_path([goal])
            print("to", goal, "without", avoid, "->", path)
if mode == "gone":
    # Everybody beaten, and the animals dealt with upstairs.
    for slug in ("lanth", "paine", "rubid", "berys", "turner"):
        g.action("set_battle", "player", "won", f"spyder_scoop_{slug}")
    g.set_variables({"scooplapinoua": "yes", "scoopcochinia": "yes", "scooplandrace": "yes"})
    enter()
    g.shot("gone")
    print("arrives", g.tile, people(), "exits", g.exits(g.tile), "to the front door", g.find_path([(0, 4)]), "to the stairs", g.find_path([(19, 2)]))
if mode == "through":
    # From the front door to the stairs, by the shortest way, with real keys. Whoever is met is beaten.
    enter()
    met, route = [], [g.tile]
    while g.map == HOME and len(route) < 90 and g.frame < 12000:
        if g.combat():
            g.wait_turn()
            print("met at", g.tile, flush=True)
            met.append((g.tile, [(m["slug"], m["level"]) for m in g.combat()["enemy"]["party"]], g.play_battle()))
        elif g.dialog():
            g.read_dialogs()
        elif g.is_free():
            path = g.find_path([(19, 2)])
            if not path:
                print("no way now from", g.tile, flush=True)
                g.step(60)  # An animal is in the way.
                continue
            g.walk_one(path[0])
            route.append(g.tile)
        else:
            g.step(3)
        if g.tile == (19, 2) and g.is_free():
            g.key("up", True)
            g.step(30)
            g.key("up", False)
    print("route", route)
    print("met", met, "arrives", g.map, g.tile, "money", g.state()["money"])
print("errors", sorted(set(g.errors)))
