"""capture.py list | turner | win <trainer> | lose <trainer>: the five trainers of Scoop's ground floor. See BASELINE.md."""

import signal
import sys

from driver import Game
from trainers import main_modes, quiet, team, where

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
name = sys.argv[2] if len(sys.argv) > 2 else "turner" if mode == "turner" else "berys"
slug = f"spyder_scoop_{name}"
g = Game(map="spyder_scoop1", tile=(4, 3), party=[("rockitten", 5)] if mode == "lose" else [("rockitten", 80), ("nut", 80)])
quiet(g, slug)
for animal in ("lapinoua", "cochinia"):  # They wander into the way.
    g.wait_until(lambda a=animal: g.client.get_npc(f"spyder_scoop_{a}") is not None, animal)
    g.action("remove_npc", f"spyder_scoop_{animal}")
    g.set_variables({f"scoop{animal}": "yes"})
g.wait_free()
if mode == "turner":
    # The way into Turner's sight is from below only, so step onto its first tile.
    g.teleport(g.map, (1, 13), "up")
    g.wait_free()
    print("step", g.walk_one("u"), g.tile)
    print("says", g.read_dialogs(), "Turner", where(g, slug), "player", g.tile)
    print("team", team(g, slug))
    print(g.play_battle(120), "says", g.read_dialogs(), "money", g.state()["money"])
    g.wait_free()
    g.talk(slug)
    print("again", g.read_dialogs(), "battle", g.combat() is not None)
else:
    main_modes(g, [mode, slug])
print("errors", sorted(set(g.errors)))
