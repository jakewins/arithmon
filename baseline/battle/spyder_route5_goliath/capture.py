"""capture.py list | win|lose <trainer> | goliath [side] | held: Goliath and the others of Route 5. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow
from trainers import begin, fights, main_modes, quiet, step_on, team, where

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, name = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "goliath"
slug = f"spyder_route5_{name if mode not in ('goliath', 'held') else 'goliath'}"
START = {"goliath": (37, 9), "sara": (25, 8), "cleo": (20, 7), "tryphaena": (18, 7), "edith": (18, 15), "hunter": (4, 6)}
# Goliath is met on the first step from Flower City, before anything of Route 5 can be spoken to.
g = Game(map="spyder_route5", tile=START.get(name, (37, 9)), facing="left", party=[("rockitten", 5)] if mode == "lose" else [("rockitten", 80), ("nut", 80)])
quiet(g, slug)
g.wait_free()
if name == "hunter":  # Hunter walks about. The capture needs them to stand still.
    g.action("char_wander", slug, 0)
    g.step(60)
if mode in ("list", "win", "lose"):
    main_modes(g, [mode, slug, *([name] if name == "tryphaena" else [])])
if mode == "goliath":
    # Come through the door from the city, and see what Goliath does after the fight.
    g.teleport("spyder_flower_city", (0, 9), "left")
    g.wait_free()
    g.key("left", True)
    g.wait_until(lambda: g.map == "spyder_route5", "Route 5")
    g.key("left", False)
    quiet(g, slug)
    print("arrives", g.tile, g.player.facing.value, "free", g.is_free())
    g.wait_free()
    print("one step", g.walk_one("l"), g.tile)
    follow(g, "goliath")
    g.wait_turn()
    g.shot("goliath-battle")
    print("battle", [(t[0], t[1]) for t in team(g, slug)])
    print(g.play_battle(120), "player", g.tile)
    if name == "side":  # The player walks while Goliath goes.
        print("says", g.read_dialogs())
        print("walks", [g.walk_one(c) and g.tile for c in "ll"], "goliath", where(g, slug), g.busy_events())
        g.step(600)
    else:
        follow(g, "goliath-after")
    g.step(200)
    print("goliath", where(g, slug), "player", g.tile, "free", g.is_free(), "exits", g.exits(g.tile))
    g.teleport("spyder_route5", (39, 9), "left")
    g.wait_free()
    print("next visit", where(g, slug), [g.walk_one("l") and g.tile for _ in range(4)], "free", g.is_free(), "exits of (35, 6)", g.exits((35, 6)))
if mode == "held":  # The key never comes up.
    g.teleport("spyder_flower_city", (0, 9), "left")
    g.wait_free()
    g.key("left", True)
    g.wait_until(lambda: g.map == "spyder_route5", "Route 5")
    quiet(g, slug)
    seen = None
    for frame in range(200):
        now = (g.tile, where(g, slug))
        if now != seen:
            print(frame, *now)
        seen = now
        g.step(1)
print("errors", sorted(set(g.errors)))
