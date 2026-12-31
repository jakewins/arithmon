"""capture.py <mode> [args] [--pass]: Omnichannel's fourth floor. See BASELINE.md.

The modes of baseline/tools/tour.py, and lift | film <1 or 2> <yes, no or cancel>. --pass: with the Spyder Pass."""

import signal
import sys

from driver import Game
from floor import calm
from timeline import follow
from tour import main

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
args = [a for a in sys.argv[1:] if a != "--pass"]
HOME, START = "spyder_omnichannel4", (2, 12)
g = Game(map=HOME, tile=START, facing="up", party=[("rockitten", 90)], items={"spyder_pass": 1} if "--pass" in sys.argv else {},
         variables={"hospitalcure": "yes"})  # fmt: skip
g.wait_free()
calm(g)
if args[0] == "lift":
    for x in (10, 11):
        g.teleport(HOME, (x, 2), "up")
        g.wait_free()
        for key in ("left", "right") if x == 11 else ("left",):
            g.turn(key)
            g.press("a", after=20)
            print("A at", g.tile, key, g.read_dialogs())
        g.key("up", True)
        g.step(60)
        g.key("up", False)
        g.step(60)
        print("up from", (x, 2), "->", g.map, g.tile, g.player.facing.value, "free", g.is_free())
elif args[0] == "film":
    number, answer = args[1:]
    y = {"1": 6, "2": 16}[number]
    path = g.find_path([(12, y + 1), (11, y), (12, y - 1)])
    print("way", path)
    g.walk(path)
    g.turn({(11, y): "right", (12, y + 1): "up", (12, y - 1): "down"}[g.tile])
    for turn in range(2):
        g.press("a", after=20)
        print("asks at", g.tile, g.read_dialogs(shot="ask" if turn == 0 and answer == "yes" else None), g.menu() and (g.menu()["options"], g.menu()["selected"]))
        g.step(40)
        if answer == "cancel":
            g.press("b", after=60)
        else:
            g.choose(answer)
        print(answer, "->", g.variables().get(f"cut_scenes{number}"))
        follow(g, f"film{number}" if turn == 0 and answer == "yes" else "")
        g.step(120)
        print("free", g.is_free(), "menu", g.menu() and g.menu()["options"], g.variables().get(f"cut_scenes{number}"), g.client.active_state_names)
        if not g.is_free():
            break
elif not main(g, START, [(1, 10), (10, 2), (3, 3)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
