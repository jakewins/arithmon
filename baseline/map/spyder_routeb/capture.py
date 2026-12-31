"""capture.py <mode> [args] [--begin]: the route. See BASELINE.md.

The modes of baseline/tools/tour.py, and billie | sign | seen <trainer> <x,y> <key>.
--begin: Mom and the hacker have told of the data centre (kernelquestbegin)."""

import signal
import sys

from driver import Game
from floor import calm
from timeline import follow, look
from tour import main
from trainers import quiet, where

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
args = [a for a in sys.argv[1:] if a != "--begin"]
HOME, START = "spyder_routeb", (1, 37)
variables = {"kernelquest": "yes", "kernelquestbegin": "yes"} if "--begin" in sys.argv else {}
g = Game(map=HOME, tile=START, facing="right", party=[("rockitten", 5)] if args[0] == "lose" else [("rockitten", 100), ("nut", 100)], variables=variables)  # fmt: skip
g.action("set_teleport_faint", "player", "spyder_timber_center.tmx", 6, 7)
g.wait_free()

if args[0] == "seen":
    slug = f"{HOME}_{args[1]}"
    quiet(g, slug)
    g.teleport(HOME, tuple(map(int, args[2].split(","))), "down")
    g.wait_free()
    g.walk(args[3])
    follow(g)
    g.wait_turn() if g.combat() else None
    print("trainer", where(g, slug), "player", g.tile, g.play_battle() if g.combat() else "no battle", g.read_dialogs())
    print("way on", {goal: g.find_path([goal]) for goal in [(6, 4), (1, 36)]})
elif args[0] in ("stop", "billie"):
    g.walk_to(*((6, 11) if args[0] == "stop" else (2, 37)))
    for turn in range(2):
        g.walk_one("d" if args[0] == "stop" else "r")
        follow(g, args[0] if turn == 0 else "")
        print("after", look(g)["player"], "free", g.is_free(), g.variables().get("routebbillie"))
        if args[0] == "stop":
            g.walk_to(6, 11)
elif args[0] == "sign":
    g.teleport(HOME, (7, 7), "up")
    g.wait_free()
    calm(g)
    g.press("a", after=20)
    print(g.read_dialogs())
elif not main(g, START, [(6, 4), (1, 36)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
