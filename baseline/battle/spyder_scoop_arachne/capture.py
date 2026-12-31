"""capture.py list | win <trainer> | lose <trainer> | early <x,y>: Arachne, Weaver, Orba, and floor 3's Alyssa, Taggart and Donald. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow
from trainers import main_modes, quiet

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
name = sys.argv[2] if len(sys.argv) > 2 and mode != "early" else "arachne"
slug = f"spyder_scoop_{name}"
home, tile = ("spyder_scoop3", (1, 11)) if name in ("alyssa", "taggart", "donald") else ("spyder_scoop4", (9, 21))
animals = {f"scoop{a}": "yes" for a in ("lapinoua", "lapinoub", "lapinouc", "cochinia", "cochinib", "cochinic")}
g = Game(map=home, tile=tile, facing="up", party=[("rockitten", 5)] if mode == "lose" else [("rockitten", 80), ("nut", 80)], variables=animals)
g.wait_free()
if mode == "early":
    # Landrace first: Arachne leaves, and was never beaten. Then onto the tiles that Arachne watches.
    g.set_variables({"scooplandrace": "yes"})
    g.teleport(home, tile, "up")
    g.wait_free()
    quiet(g, slug)
    x, y = map(int, sys.argv[2].split(","))
    g.teleport(home, (x, y + 1), "up")
    g.wait_free()
    print("people", [(n["slug"], n["x"], n["y"]) for n in g.npcs()], "at", g.tile, "exits", g.exits(g.tile))
    print("step", g.walk_one("u"), g.tile)
    follow(g, "")
    g.step(300)
    print("then", g.brief(), "free", g.is_free())
    if g.combat():
        g.wait_turn()
        print("battle", [(m["slug"], m["level"]) for m in g.combat()["enemy"]["party"]], g.play_battle(120), g.read_dialogs())
        g.step(120)
        print("after", g.brief(), "free", g.is_free(), "list", [(b.opponent, str(b.outcome)) for b in g.player.battle_handler.get_battles()])
else:
    main_modes(g, [mode, slug])
print("errors", sorted(set(g.errors)))
