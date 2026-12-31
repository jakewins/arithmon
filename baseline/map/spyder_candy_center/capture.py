"""capture.py <mode> [args]: the clinic of Candy Town. The modes of baseline/tools/tour.py, and lifts. See BASELINE.md."""

import signal
import sys

from driver import Game
from floor import calm
from timeline import follow, look
from tour import main

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
args = sys.argv[1:]
HOME, START = "spyder_candy_center", (6, 8)
g = Game(map=HOME, tile=START, facing="up", party=[("rockitten", 5)] if args[0] == "lose" else [("rockitten", 90), ("nut", 90)], variables={})  # fmt: skip
g.action("set_teleport_faint", "player", "spyder_candy_center.tmx", 6, 7)
g.wait_free()


def lifts(at: list[tuple[int, int]]) -> None:
    """Each answer at each door of the lifts."""
    calm(g)
    for x, y in at:
        for choice in range(3):
            g.teleport(HOME, (x, y), "up")
            g.wait_free()
            g.press("a", after=20)
            menu = g.wait_menu()
            option = menu["options"][choice]
            g.shot("lift") if (x, y) == at[0] and choice == 0 else None
            g.choose(option)
            g.step(150)
            g.wait_free()
            print("lift", (x, y), menu["options"], "at", menu["selected"], option, "->", g.map, g.tile, g.player.facing.value, g.variables().get("choice_floor"))


if args[0] == "lifts":
    lifts([(13, 5), (14, 5), (17, 5), (18, 5)])
elif not main(g, START, [(13, 5), (17, 5)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
