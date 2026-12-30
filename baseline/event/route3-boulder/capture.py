"""capture.py sides | use <below|left|right|above> | elsewhere: the boulder on the steps of Route 3 and the sledgehammer. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import look

signal.alarm(280)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
SIDES = {"below": ((32, 8), "up"), "left": ((31, 7), "right"), "right": ((33, 7), "left"), "above": ((32, 6), "down")}
g = Game(map="spyder_route3", tile=(32, 9), facing="up", items={"sledgehammer": 1})
g.wait_free()


def put(tile: tuple[int, int], facing: str, place: str = "spyder_route3") -> None:
    g.teleport(place, tile, facing)
    g.wait_free()
    g.client.map_manager.events[:] = [e for e in g.client.map_manager.events if e.name != "encounter 3"]


def boulder() -> list:
    return [(n["x"], n["y"]) for n in g.npcs() if n["slug"] == "spyder_boulder"]


def hammer(name: str = "") -> None:
    g.open_bag()
    g.choose("sledgehammer")
    g.step(30)
    print("  menu", g.menu(), g.client.current_state.name, g.dialog())
    if name:
        g.shot(name)
    mark = len(g.sound_log)
    if g.menu():
        g.press("a", after=30)
    for _ in range(12):
        if g.is_free():
            break
        if g.dialog() is not None and g.client.current_state.name == "DialogState":
            g.finish_text()
            print("  text", repr(g.dialog()))
            g.press("a", after=30)
        else:
            g.press("b", after=30)
    print("  sounds", [s["sound"] for s in g.sound_log[mark:]], "boulder", boulder(), "var", g.variables().get("spyder_boulder"), "bag", g.items())


put((32, 9), "up")
if which == "sides":
    for side, (tile, facing) in SIDES.items():
        put(tile, facing)
        g.press("a")
        print(side, g.read_dialogs(shot=f"text-{side}" if side == "below" else None), "can walk on", "blocked" if {"up": "u", "down": "d", "left": "l", "right": "r"}[facing] not in g.exits(tile) else "open")
if which == "use":
    side = sys.argv[2]
    put(*SIDES[side])
    g.shot(f"before-{side}")
    hammer(f"bag-{side}")
    g.step(30)
    g.shot(f"after-{side}")
    print("exits", g.tile, g.exits(g.tile))
    if side == "below":
        for _ in range(3):
            g.walk_one("u")
        print("walked up to", g.tile)
    put((7, 3), "up", "spyder_leather_town")
    put((32, 9), "up")
    print("after another map", boulder(), g.variables().get("spyder_boulder"))
    print("used again, no boulder:")
    hammer()
if which == "elsewhere":
    for what, tile, facing in (("nothing in front", (32, 10), "down"), ("two tiles away", (32, 9), "up"), ("next to it, facing away", (31, 7), "left"),
                               ("a miner", (36, 15), "right"), ("a rock of the map", (31, 19), "right")):
        put(tile, facing)
        print(what, tile, facing)
        hammer("refused" if what.startswith("nothing") else "")
print("errors", g.errors)
