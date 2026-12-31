"""capture.py list | win <trainer> | lose <trainer>: the nine trainers of Route 6. See BASELINE.md."""

import signal
import sys

from driver import DriverError, Game
from trainers import main_modes, quiet

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, name = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "gunner"
slug = f"spyder_route6_{name}"
start = {"maxwell": (6, 7), "rigel": (28, 14), "gunner": (29, 16)}.get(name, (27, 7))
g = Game(map="spyder_route6", tile=start, party=[("rockitten", 5)] if mode == "lose" else [("propellercat", 90), ("possessun", 90)], variables={"route6billie": "yes"})
quiet(g, slug)
g.wait_free()
events = g.client.map_manager.events
for other in {"frances", "ping"} - {name}:  # They wander into the way.
    events[:] = [e for e in events if e.name != f"Create {other.title()}"]
    g.action("remove_npc", f"spyder_route6_{other}")
for _ in range(6):
    try:
        main_modes(g, [mode, slug])
        break
    except DriverError as error:  # They walked into the way.
        if g.combat() or "blocked" not in str(error):
            raise
        g.step(120)
print("errors", g.errors)
