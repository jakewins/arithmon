"""capture.py <mode> [args]: the first room of the Walled Garden. The modes of baseline/tools/tour.py, and later: when both rooms are beaten. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow, look
from tour import main

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
args = sys.argv[1:]
HOME, START = "spyder_timber_walledgarden1", (8, 10)
weak = args[0] in ("lose", "loss")
g = Game(map=HOME, tile=START, facing="up", party=[("rockitten", 5)] if weak else [("rockitten", 100), ("nut", 100)],
         items={"gold_pass": 1}, variables={"kernelquest": "done", "datacenterbillie": "yes"})  # fmt: skip
g.action("set_teleport_faint", "player", "spyder_timber_center.tmx", 6, 7)
g.wait_free()

if args[0] == "later":
    for slug in ("musa", "augustus", "midas"):
        g.action("set_battle", "player", "won", f"spyder_walled_{slug}")
    g.set_variables({"walledbillie": "yes"})
    g.teleport(HOME, START, "up")
    g.wait_free()
    print(look(g))
elif not main(g, START, [(7, 3), (2, 3), (13, 3)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
