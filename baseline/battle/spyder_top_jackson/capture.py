"""capture.py list <floor> | win <trainer> | lose <trainer> | ubuntu <x>: the trainers of the mansion. See BASELINE.md."""

import signal
import sys

from driver import Game
from trainers import fights, main_modes, quiet, step_on, where

signal.alarm(110)  # SDL swallows a plain kill of a run that hangs.
mode, arg = sys.argv[1], sys.argv[2]
FLOORS = {"mansion": ("spyder_mansion", (10, 16)), "basement": ("spyder_mansion_basement", (7, 20)), "top": ("spyder_mansion_top", (1, 16))}
floor = "top" if mode == "ubuntu" else arg.split("_")[1] if "_" in arg else arg
g = Game(map=FLOORS[floor][0], tile=FLOORS[floor][1], party=[("rockitten", 5)] if mode == "lose" else [("rockitten", 70), ("nut", 70)])
g.wait_free()
main_modes(g, [mode, arg, *(["jackson"] if mode == "win" and "jackson" in arg else [])])
if mode == "ubuntu":
    # The technique in the corner behind Mickey, when the fight starts on (x, 10).
    slug = "spyder_top_mickey"
    quiet(g, slug)
    print("before", where(g, slug), "way to the technique", g.find_path([(1, 10)]))
    step_on(g, g.map, (int(arg), 10), slug, fights(g)[slug]["sight"])
    g.read_dialogs()
    g.wait_turn()
    print(g.play_battle(), g.read_dialogs())
    g.wait_free()
    g.step(60)
    g.shot(f"ubuntu-{arg}")
    print("after", where(g, slug), "way", g.find_path([(1, 10)]))
    g.teleport("spyder_mansion", (1, 2), "up")
    g.wait_free()
    g.teleport("spyder_mansion_top", (1, 16), "up")
    g.wait_free()
    g.step(60)
    print("after another floor", where(g, slug), "way", g.find_path([(1, 10)]))
print("errors", sorted(set(g.errors)))
