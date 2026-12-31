"""capture.py list | win <trainer> | lose <trainer>: the twelve trainers of Route C. See BASELINE.md."""

import signal
import sys

from driver import DriverError, Game
from trainers import main_modes, quiet

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, name = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "more"
slug = f"spyder_searoutec_{name}"
START = {"nigel": (13, 26), "river": (6, 9), "beech": (9, 16), "leek": (29, 12), "stafford": (28, 34), "maurice": (7, 31), "carstair": (24, 7), "wade": (14, 13)}
g = Game(map="spyder_routec", tile=START.get(name, (34, 35)), party=[("rockitten", 5)] if mode == "lose" else [("propellercat", 90), ("possessun", 90)],
         variables={"swimming": "yes", **({"hospitalcure": "yes"} if name == "nigel" else {})}, items={"surfboard": 1})
g.action("update_tile_properties", "surfable", 1)
quiet(g, slug)
g.wait_free()
if mode == "win" and name == "sandy":  # The tool steps from Sandy's own tile, on land, from where the water is shut.
    from timeline import follow
    from trainers import team

    for turn in (1, 2):
        g.teleport("spyder_routec", (5, 18), "up")
        g.wait_free()
        g.action("update_tile_properties", "surfable", 1)
        g.key("up", True)
        g.step(20)
        g.key("up", False)
        follow(g, "")
        print("turn", turn, "Sandy", [(n["x"], n["y"]) for n in g.npcs() if n["slug"] == slug], "player", g.tile, "combat", bool(g.combat()))
        if g.combat():
            money = g.state()["money"]
            print("team", team(g, slug), g.play_battle())
            follow(g, "")
            g.wait_free()
            print("money", g.state()["money"] - money)
    raise SystemExit
for _ in range(6):
    try:
        main_modes(g, [mode, slug])
        break
    except DriverError as error:  # They swam into the way.
        if g.combat() or "blocked" not in str(error) and "next to" not in str(error):
            raise
        g.step(120)
print("errors", g.errors)
