"""capture.py win|lose <trainer> | talk <trainer> <x,y>: the trainers of Nimrod's upper floors. See BASELINE.md."""

import signal
import sys

from driver import Game
from trainers import main_modes, quiet, where

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, name = sys.argv[1], sys.argv[2]
slug = f"spyder_nimrod_{name}"
top = name in ("justice", "mace", "zircon", "maverick")
g = Game(map="spyder_nimrod_top" if top else "spyder_nimrod_middle", tile=(1, 18) if top else (2, 3), party=[("rockitten", 5)] if mode == "lose" else [("rockitten", 90), ("nut", 90)])
g.wait_free()
if name == "argon":  # Zircon comes back after the win: baseline/event/argon-versus-zircon.
    g.action("set_variable", "zircon_argon:done")
    g.action("set_variable", "zircon_vs_argon:done")
neighbor = {"chromerobo": "xeon", "antimony": "archer"}.get(name)
if neighbor:  # Sees the player on the way to this one.
    g.action("set_battle", "player", "won", f"spyder_nimrod_{neighbor}")
if mode == "win":
    main_modes(g, ["win", slug, *([name] if name in ("xeon", "chromerobo") else [])])
if mode == "lose":
    main_modes(g, ["lose", slug])
if mode == "talk":  # From a tile where the trainer does not see the player.
    x, y = map(int, sys.argv[3].split(","))
    quiet(g, slug)
    g.teleport(g.map, (x, y), "up")
    g.wait_free()
    quiet(g, slug)
    g.talk(slug)
    g.step(20)
    print("from", g.tile, "says", g.read_dialogs(shot=f"{name}-spoken-to"))
    g.step(300)
    print("enemy", g.combat() and [(m["slug"], m["level"]) for m in g.combat()["enemy"]["party"]], g.brief())
    if name == "xeon":
        print("Xeon", where(g, slug), "free", g.is_free(), "log", [d["text"] for d in g.dialog_log])
        for tile in ((11, 14), (10, 14)):  # Then as anybody else does it: into Xeon's sight.
            g.teleport(g.map, tile, "left")
            g.step(200)
            print("at", tile, "says", g.dialog(), g.brief())
        print("Xeon", where(g, slug), "battles", [(b.opponent, b.outcome.value) for b in g.player.battle_handler.get_battles()])
print("errors", sorted(set(g.errors)))
