"""capture.py yes|no|cancel|tiles: the shop assistant's story in the Scoop of Flower City. See BASELINE.md."""

import signal
import sys

from driver import Game
from room import walkable
from timeline import follow

signal.alarm(280)  # SDL swallows a plain kill of a run that hangs.
SCOOP = "spyder_flower_scoop"
which = sys.argv[1]
g = Game(map=SCOOP, tile=(5, 9), facing="up")
g.wait_free()


def arrive(tile: tuple[int, int], step: str) -> None:
    print("on", g.tile, "step", step, "exits", g.exits(tile))
    g.walk_one(step)
    follow(g, "ask" if which == "yes" else None)


if which == "tiles":
    print("walkable", sorted(walkable(g)))
    for y in (7, 8, 9, 10):
        g.set_variables({"ocaptain": None})
        g.teleport(SCOOP, (5, y), "left")
        g.wait_free()
        if "l" not in g.exits((5, y)):
            print(5, y, "no step left")
            continue
        g.key("left", True)
        g.step(20)
        g.key("left", False)
        g.step(150)
        print("from", (5, y), "to", g.tile, "text", g.dialog(), "npcs", g.npcs())
        for _ in range(12):
            if g.is_free():
                break
            g.press("a", after=30)
else:
    g.key("left", True)
    g.step(20)
    g.key("left", False)
    follow(g, "ask")
    print("menu", g.menu(), g.tile, g.npcs(), "ocaptain", g.variables().get("ocaptain"))
    g.step(20)
    g.shot("menu")
    if which == "cancel":
        g.press("b", after=30)
        print("cancel: menu", g.menu(), "ocaptain", g.variables().get("ocaptain"))
        follow(g, "again")
        print("then: menu", g.menu(), "text", g.dialog())
    if g.menu():
        g.choose("yes" if which == "yes" else "no")
    follow(g, "story")
    print("then", {k: g.variables().get(k) for k in ("ocaptain", "flashback")}, g.tile, g.npcs(), "free", g.is_free(), "music", g.state()["music"])
    g.shot("after")
    g.teleport("spyder_flower_city", (25, 24), "up")
    g.wait_free()
    g.walk_one("u")
    g.wait_until(lambda: g.map == SCOOP and g.is_free(), "the shop", 10)
    g.walk_to(5, 9)
    g.key("left", True)
    g.step(20)
    g.key("left", False)
    g.step(100)
    print("second visit on", g.tile, "text", g.dialog(), "ocaptain", g.variables().get("ocaptain"))
print("errors", g.errors)
