"""capture.py list | win <trainer> | lose <trainer>: the six trainers of the tunnel and below it. See BASELINE.md."""

import signal
import sys

from driver import DriverError, Game
from trainers import main_modes, quiet

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, name = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "greta"
slug = f"spyder_tunnelb_{name}"
below = name in ("meitner", "lute", "beryll")
g = Game(map="spyder_tunnel_below" if below else "spyder_tunnel", tile=(7, 1) if below else {"iris": (6, 17), "tommy": (12, 5)}.get(name, (14, 1)), party=[("rockitten", 5)] if mode == "lose" else [("rockitten", 80), ("nut", 80)])
quiet(g, slug)
g.wait_free()
for _ in range(6):
    try:
        main_modes(g, [mode, slug])
        break
    except DriverError as error:  # They walked into the way.
        if g.combat() or "blocked" not in str(error):
            raise
        g.step(120)
print("errors", sorted(set(g.errors)))
