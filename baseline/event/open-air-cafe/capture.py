"""capture.py yes|no|loss|sides: Eula heals in the open air. See BASELINE.md."""

import sys

from driver import Game
from timeline import follow

which = sys.argv[1]
TOWN = "spyder_leather_town"
g = Game(map=TOWN, tile=(6, 14), facing="up", party=[("rockitten", 5), ("nut", 5)])
g.wait_free()
g.action("set_teleport_faint", "player", "spyder_cotton_cafe.tmx", 1, 10)


def show(what: str) -> None:
    print(what, "hp", [(m["hp"], m["max_hp"], m["status"]) for m in g.party()], "money", g.state()["money"],
          "faint point", vars(g.player.teleport_faint), "chooses", g.variables().get("chooses"))


def ask(answer: str, name: str = "") -> None:
    g.player.monsters[0].current_hp = 3
    g.player.monsters[1].current_hp = 0
    show("before")
    g.walk_to(6, 12)
    g.turn("up") if g.player.facing.value != "up" else None
    if name:
        g.shot(f"{name}-before")
    g.sound_log.clear()
    g.press("a")
    follow(g, name and f"{name}-ask")
    print(" menu", g.menu())
    g.step(20)
    g.choose(answer)
    follow(g, name)
    print(" sounds", [s["sound"] for s in g.sound_log if "menu" not in s["sound"]])
    show("after")


if which == "sides":
    from room import report_presses, walkable

    report_presses(g, [t for t in walkable(g) if t[0] < 12 and 6 < t[1] < 16])
else:
    ask("no" if which == "no" else "yes", which if which == "yes" else "")
    if which != "loss":
        ask("yes" if which == "no" else "no")
if which == "loss":
    g.start_wild("aardorn", 40)
    print(g.play_battle())
    g.step(240)
    g.wait_free(60)
    print("wakes", g.map, g.tile, g.player.facing.value)
    show("then")
    g.shot("wakes")
    print("npcs", g.npcs(), "exits", g.exits(g.tile))
print("errors", g.errors)
