"""capture.py yes|no|early: the barmaid of the café heals. See BASELINE.md."""

import sys

from driver import Game
from timeline import follow

which = sys.argv[1]
g = Game(map="spyder_cotton_cafe", tile=(3, 9), facing="up", party=[("rockitten", 5), ("nut", 5)],
         variables={"visitedcottoncafe": None if which == "early" else "yes", "spokenmomcotton": "yes", "spokencottonhacker": "yes"})
g.wait_free()
g.action("set_teleport_faint", "player", "spyder_bedroom.tmx", 3, 4)


def show(what: str) -> None:
    print(what, "hp", [(m["hp"], m["max_hp"], m["status"]) for m in g.party()], "money", g.state()["money"],
          "faint point", vars(g.player.teleport_faint), {k: g.variables().get(k) for k in ("chooses", "introdcottoncafe2")})


def ask(tile: tuple, answer: str, name: str = "") -> None:
    g.player.monsters[0].current_hp = 3
    show("before")
    g.walk_to(*tile)
    g.turn("up")
    g.sound_log.clear()
    g.press("a")
    print(" at", tile)
    follow(g, name and f"{name}-ask")
    print(" menu", g.menu())
    if g.menu():
        g.step(20)
        g.choose(answer)
        follow(g, name)
    print(" sounds", [s["sound"] for s in g.sound_log if "menu" not in s["sound"]])
    show("after")


if which == "early":
    ask((0, 6), "yes")
else:
    ask((0, 6), which, "first" if which == "yes" else "")
    ask((0, 6), which, "again" if which == "yes" else "")
print("errors", g.errors)
