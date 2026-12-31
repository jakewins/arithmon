"""capture.py map | press | ways [won|landrace] | haf | exit: Scoop's top floor. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game
from trainers import fights

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, args = sys.argv[1], sys.argv[2:]
HOME, START, GOAL = "spyder_scoop4", (9, 21), (11, 3)
g = Game(map=HOME, tile=START, facing="up", party=[("propellercat", 90), ("possessun", 90)], variables={"timberdantewarn": "yes", "timbermom": "yes"})
g.wait_free()
SIGHTS = {"weaver": [(7, 7), (7, 8)], "arachne": [(9, 5), (11, 6)]}


def people() -> list:
    return [(n["slug"].removeprefix("spyder_scoop_"), n["x"], n["y"], n["facing"]) for n in g.npcs()]


if mode == "map":
    print("npcs", people(), "music", g.state()["music"])
    width, height = g.client.map_manager.map_size
    for y in range(height):
        print(f"{y:2d} " + " ".join(f"{g.exits((x, y), ignore_npcs=True) or '#':4}" for x in range(width)))
    floor.picture(g, "map", 20)
if mode == "press":
    for slug in ("orba", "weaver", "arachne"):
        g.action("set_battle", "player", "won", f"spyder_scoop_{slug}")
    animals = [f"scoop{a}" for a in ("lapinoua", "lapinoub", "lapinouc", "cochinia", "cochinib", "cochinic", "landrace")]
    g.set_variables(dict.fromkeys(animals, "yes"))
    g.teleport(HOME, START, "up")
    g.wait_free()
    events = g.client.map_manager.events
    events[:] = [e for e in events if "Teleport" not in e.name]  # A turn on a door's tile leads away.
    floor.press(g)
if mode == "ways":
    if args:
        for slug in ("orba", "weaver", "arachne"):
            g.action("set_battle", "player", "won", f"spyder_scoop_{slug}")
        if args[0] == "landrace":
            g.set_variables({"scooplandrace": "yes"})
        g.teleport(HOME, START, "up")
        g.wait_free()
    print("people", people())
    for animal in ("lapinoua", "lapinoub", "lapinouc", "cochinia", "cochinib", "cochinic"):  # They wander.
        g.action("remove_npc", f"spyder_scoop_{animal}")
    print("sight", {slug: fight["sight"] for slug, fight in fights(g).items()})
    beside = {"landrace": [(10, 9), (9, 8), (11, 8), (10, 7)], "exit": [GOAL], "stairs": [START], "weaver": [(7, 7)], "arachne": [(11, 5), (10, 4)], "haf": [(11, 13), (10, 12)], "orba": [(3, 12), (2, 13)]}
    for name, goals in beside.items():
        for avoid in ([], ["weaver"], ["arachne"], ["weaver", "arachne"]):
            print("to", name, goals, "without", avoid, "->", g.find_path(goals, avoid=[t for n in avoid for t in SIGHTS[n]]))
if mode == "haf":
    g.teleport(HOME, (9, 20), "up")  # On the stairs a turn leads away.
    g.wait_free()
    floor.talk(g, ["spyder_scoop_nash"])
if mode == "exit":
    g.set_variables({"scooplandrace": "yes"})
    g.teleport(HOME, (10, 3), "right")
    g.wait_free()
    g.key("right", True)
    g.wait_until(lambda: g.map != HOME, "the town", 10)
    g.key("right", False)
    g.wait_free()
    print("out", g.map, g.tile, g.player.facing.value)
print("errors", sorted(set(g.errors)))
