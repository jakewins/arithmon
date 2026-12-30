"""capture.py yes|no|cancel|night|side <x> <y> <facing>: Sarah tells of her talk. See BASELINE.md."""

import sys

from driver import Game
from timeline import follow, look

which = sys.argv[1]
TOWN = "spyder_leather_town"
SARAH = "spyder_leathermuseum_visitor"
g = Game(map=TOWN, tile=(10, 5), facing="up", party=[("rockitten", 5)],
         hour=22 if which == "night" else 12)
g.wait_free()


def ask(answer: str, name: str = "") -> None:
    print("at", g.tile, "npcs", g.npcs())
    g.press("a")
    print(" says", g.read_dialogs(shot=name and f"{name}-ask"), "menu", g.menu())
    if not g.menu():
        return
    g.step(20)
    if answer == "cancel":
        g.press("b", after=20)
    else:
        g.choose(answer)
    g.sound_log.clear()
    print(" tint", look(g)["tint"])
    follow(g, name)
    print(" after", look(g), {k: v for k, v in g.variables().items() if "flash" in k}, "music", g.state()["music"],
          "sounds", [s["sound"] for s in g.sound_log if "menu" not in s["sound"]], "free", g.is_free())


if which == "side":
    g.teleport(TOWN, (int(sys.argv[2]), int(sys.argv[3])), sys.argv[4])
    g.wait_free()
    ask("yes", f"side-{sys.argv[2]}-{sys.argv[3]}")
else:
    g.walk_to(10, 3)
    g.shot("before") if which == "yes" else None
    ask("yes" if which == "night" else which, which)
    g.walk_to(10, 3)
    g.turn("up")
    ask("no", "again" if which != "cancel" else "")
    if which == "no":
        ask("no")
    if which == "yes":
        g.teleport("spyder_leather_house1", (4, 6), "up")
        g.teleport(TOWN, (10, 3), "up")
        g.wait_free()
        print("after another map")
        ask("no")
print("errors", g.errors)
