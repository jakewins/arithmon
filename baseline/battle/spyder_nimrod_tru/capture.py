"""capture.py win|lose|side <trainer> | talk <trainer> <x> <y> | guard: Tru, Rebel and Bowie of Nimrod's ground floor. See BASELINE.md."""

import signal
import sys

from driver import Game
from trainers import begin, fights, main_modes, quiet, team, where

signal.alarm(110)  # SDL swallows a plain kill of a run that hangs.
mode, name = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "tru"
slug = f"spyder_nimrod_{name}"
START = {"rebel": (10, 16), "bowie": (2, 15), "tru": (2, 19)}[name]
g = Game(map="spyder_nimrod_bottom", tile=START, party=[("rockitten", 5)] if mode == "lose" else [("rockitten", 80), ("nut", 80)])
g.wait_free()
if mode == "win":
    main_modes(g, ["win", slug, *([name] if name == "tru" else [])])
if mode == "lose":
    main_modes(g, ["lose", slug])
if mode == "talk":
    # From beside, where the trainer does not see the player.
    quiet(g, slug)
    g.teleport("spyder_nimrod_bottom", (int(sys.argv[3]), int(sys.argv[4])), "up")
    g.wait_free()
    quiet(g, slug)
    g.talk(slug)
    g.step(20)
    print("from", g.tile, g.read_dialogs(), [(t[0], t[1]) for t in team(g, slug)])
if mode == "guard":
    print("before: guard", where(g, "spyder_nimrod_jake"), "exits of (6, 19)", g.exits((6, 19)), "of (8, 19)", g.exits((8, 19)))
    begin(g, g.map, slug, fights(g)[slug]["sight"])
    g.read_dialogs()
    g.wait_turn()
    print(g.play_battle(120))
    from timeline import follow

    follow(g)
    g.step(300)
    print("after: guard", where(g, "spyder_nimrod_jake"), "exits of (6, 19)", g.exits((6, 19)), "of (8, 19)", g.exits((8, 19)))
    g.teleport(g.map, (6, 19), "right")
    g.wait_free()
    print("walks from (6, 19)", [g.walk_one("r") and g.tile for _ in range(4)], g.map)
    g.teleport("spyder_flower_city", (9, 14), "down")
    g.wait_free()
    g.step(60)
    print("barriers in the town", [n for n in g.npcs() if "barrier" in n["slug"] or n["y"] == 16], g.exits((6, 15)), g.exits((7, 15)))
    g.teleport("spyder_nimrod_bottom", (2, 17), "left")
    g.wait_free()
    g.step(60)
    print("on the next visit: guard", where(g, "spyder_nimrod_jake"), "Tru", where(g, slug))
print("errors", sorted(set(g.errors)))
