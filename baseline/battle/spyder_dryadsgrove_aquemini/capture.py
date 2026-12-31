"""capture.py list | win|lose <trainer> [seed]: the five nymphs of Dryad's Grove. See BASELINE.md."""

import signal
import sys

from driver import Game
from trainers import main_modes, quiet

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, name = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "aquemini"
slug = f"spyder_dryadsgrove_{name}"
START = {"aquemini": (34, 17), "ignatia": (26, 7), "petra": (16, 7), "sylvia": (13, 16), "ferris": (36, 9)}[name]
g = Game(map="spyder_dryadsgrove", tile=START, party=[("rockitten", 5)] if mode == "lose" else [("rockitten", 100), ("nut", 100)],
         seed=int(sys.argv[3]) if len(sys.argv) > 3 else 0)
quiet(g, slug)
g.wait_free()
if name == "sylvia":  # Sylvia walks about. The capture needs them to stand still.
    g.action("char_wander", slug, 0)
    g.step(60)
try:
    main_modes(g, [mode, slug] if mode != "win" or name != "aquemini" else [mode, slug, name])
except RecursionError:
    # The fault of `baseline/map/spyder_route5`: the giver of Lifeleech has fainted.
    fight = g.combat()
    print("CRASH", [(who, [(m["slug"], m["hp"], m["status"]) for m in fight[who]["party"]]) for who in ("player", "enemy")])
print("errors", sorted(set(g.errors)))
