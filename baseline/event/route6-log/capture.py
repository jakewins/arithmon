"""capture.py log | gunner [south] | rigel: what closes the ways of Route 6, and whether it opens for good. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game
from timeline import follow

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, args = sys.argv[1], sys.argv[2:]  # `gunner south`: from Candy Town's side.
HOME = "spyder_route6"
START = {"log": (12, 13), "gunner": (30, 15), "rigel": (28, 15)}[mode]
if args:
    START = (30, 18)
g = Game(map=HOME, tile=START, facing="up", party=[("propellercat", 90), ("possessun", 90)], variables={"route6billie": "yes"})
g.wait_free()
floor.calm(g)


def stands(name: str) -> list:
    return [(n["x"], n["y"], n["facing"]) for n in g.npcs() if n["slug"].endswith(name)]


def ways() -> dict:
    return {goal: (path := g.find_path([goal])) and len(path) for goal in ((1, 14), (14, 13), (16, 19), (30, 19))}


if mode == "log":
    print("log", stands("log"), "ways from", g.tile, ways())
    before = dict(g.variables())
    for key in ("right",):
        g.key(key, True)
        g.step(40)
        g.key(key, False)
        g.press("a")
        g.step(60)
    print("player", g.tile, "text", g.dialog(), "log", stands("log"), "sets", {k: v for k, v in g.variables().items() if before.get(k) != v})
    g.shot("log")
else:
    slug = f"spyder_route6_{mode}"
    print(mode, stands(mode), "ways from", g.tile, ways())
    g.shot(f"{mode}-before")
    g.talk(slug)
    follow(g)
    print("result", g.play_battle())
    follow(g, "")
    g.wait_free()
    print(mode, stands(mode), "player", g.tile, "ways", ways(), "money", g.state()["money"])
    g.talk(slug)
    print("again", g.read_dialogs() if g.dialog() else "nothing", "combat", bool(g.combat()))
    for label, tile, facing in (("next visit, from the north", START, "up"), ("next visit, from Candy Town", (30, 18), "up")):
        g.teleport("spyder_tunnel", (18, 34), "right")
        g.wait_free()
        g.teleport(HOME, tile, facing)
        g.wait_free()
        g.step(30)
        print(label, mode, stands(mode), "at", g.tile, "ways", ways())
        if stands(mode) and g.find_path([(stands(mode)[0][0], stands(mode)[0][1] + 1), (stands(mode)[0][0], stands(mode)[0][1] - 1)]) is not None:
            g.talk(slug)
            g.step(60)
            print("  spoken to:", g.read_dialogs() if g.dialog() else "nothing", "combat", bool(g.combat()), stands(mode))
print("errors", g.errors)
