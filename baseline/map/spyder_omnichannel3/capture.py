"""capture.py <mode> [args]: Omnichannel's third floor. The modes of baseline/tools/tour.py, and seen <trainer> <x,y> <key>. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow
from tour import main
from trainers import quiet, where

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
args = sys.argv[1:]
HOME, START = "spyder_omnichannel3", (1, 12)
g = Game(map=HOME, tile=START, facing="up", party=[("rockitten", 5)] if args[0] == "lose" else [("rockitten", 90), ("nut", 90)],
         variables={"hospitalcure": "yes"})  # fmt: skip
g.wait_free()
if args[0] == "seen":
    slug = f"spyder_omnichannel_{args[1]}"
    quiet(g, slug)
    g.teleport(HOME, tuple(map(int, args[2].split(","))), "down")
    g.wait_free()
    g.walk(args[3])
    follow(g)
    print("trainer", where(g, slug), "player", g.tile, g.play_battle(), g.read_dialogs())
    print("ways", {goal: g.find_path([goal]) for goal in (START, (1, 10), (9, 19), (4, 18))})
elif not main(g, START, [(1, 10), (5, 17)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
