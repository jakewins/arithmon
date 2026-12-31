"""capture.py places | swim | win: Volcoli on its island in Dryad's Grove. The fight's ends: `baseline/mechanic/scripted-wild-battle`. See BASELINE.md."""

import signal
import sys

from driver import DIR_NAMES, Game, neighbor
from floor import calm

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
HOME, ROUND = "spyder_dryadsgrove", [(6, 18), (7, 18), (6, 19), (7, 19)]
g = Game(map=HOME, tile=(33, 16), party=[("rockitten", 100)], items={"surfboard": 1}, variables={"swimming": "no" if mode == "swim" else "yes"})
calm(g)
g.wait_free()
SIDES = [(at, DIR_NAMES[k]) for x, y in ROUND for k in "udlr" for at in [neighbor((x, y), {"u": "d", "d": "u", "l": "r", "r": "l"}[k])] if at not in ROUND]
if mode == "places":
    from walkability import take_control

    for at, facing in SIDES:
        take_control(g)
        g.client.event_engine.resume()
        g.set_variables({"dryadsgrovevolcoli": None})
        g.teleport(HOME, at, facing)
        g.step(60)
        calm(g)
        g.press("a")
        g.step(10)
        print("from", at, facing, g.dialog(), "exits", g.exits(at))
if mode == "swim":
    print("on foot from the east", g.find_path([(8, 20)]))
if mode == "win":
    at, facing = (6, 20), "up"
    g.teleport(HOME, at, facing)
    g.wait_free()
    calm(g)
    g.shot("volcoli")
    g.press("a")
    print("says", g.read_dialogs())
    g.wait_turn()
    print("foe", [(m["slug"], m["level"], m["hp"], m["techniques"]) for m in g.combat()["enemy"]["party"]])
    print(g.play_battle())
    g.wait_free()
    g.step(120)
    print("after", g.tile, "npcs", [n["slug"] for n in g.npcs() if "volcoli" in n["slug"]], "variable", g.variables().get("dryadsgrovevolcoli"),
          "tiles", {t: g.exits(t) for t in ROUND}, "from here", g.exits(g.tile))
    g.shot("island-after")
    g.press("a")
    print("A again", g.dialog())
    g.teleport("spyder_cotton_town", (12, 20))
    g.wait_free()
    g.teleport(HOME, at, facing)
    g.wait_free()
    g.step(60)
    print("next visit", "npcs", [n["slug"] for n in g.npcs() if "volcoli" in n["slug"]], "tiles", {t: g.exits(t) for t in ROUND}, "steps", g.walk_one("u"), g.tile)
print("errors", sorted(set(g.errors)))
