"""capture.py yes|no|back [x,y]: Hillary and the two florists. See BASELINE.md."""

import signal
import sys

from driver import DriverError, Game
from timeline import follow, look

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
at = tuple(map(int, sys.argv[2].split(","))) if len(sys.argv) > 2 else (10, 5)
face = {(10, 5): "up", (9, 4): "right", (11, 4): "left", (10, 3): "down"}[at]
HOME, WHO = "spyder_timber_cafe", "spyder_cottoncafe_hillary"
g = Game(map=HOME, tile=at, facing=face, party=[("rockitten", 60)], scale=2)
g.wait_free()


def stand() -> None:
    now = look(g)
    print("now", {k: now[k] for k in ("player", "tint", "text", "npcs")}, {k: g.variables().get(k) for k in ("florists_cafe", "flashback")}, "free", g.is_free())


def ask() -> None:
    g.wait_free()
    try:
        g.talk(WHO)
        g.step(20)
        print("from", g.tile, g.read_dialogs(), (g.menu() or {}).get("options"), "at", (g.menu() or {}).get("selected"))
    except DriverError as error:
        print("cannot speak:", error)


stand()
g.press("a")
g.step(20)
print("from", g.tile, g.read_dialogs(), (g.menu() or {}).get("options"), "at", (g.menu() or {}).get("selected"))
g.step(20)
if mode == "back":
    g.press("b", after=60)
else:
    g.choose(mode)
    follow(g, "scene" if mode == "yes" and at == (10, 5) else "")
g.step(200)
stand()
print("walks", [(k, g.walk_one(k), g.tile) for k in "lrd"])
ask()
if mode != "back":
    g.finish_text() if g.dialog() else None
    g.teleport("spyder_timber_town", (11, 19))
    g.wait_free()
    g.teleport(HOME, (8, 10), "up")
    g.wait_free()
    ask()
print("errors", sorted(set(g.errors)))
