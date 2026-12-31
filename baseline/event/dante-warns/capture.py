"""capture.py warn | from <x,y> <keys> | away <x,y> <keys> <keys>: Dante's warning at the door of the Scoop HQ. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, args = sys.argv[1], sys.argv[2:]
HOME = "spyder_timber_town"
at = tuple(map(int, args[0].split(","))) if args else (29, 25)
g = Game(map=HOME, tile=at, facing="up", party=[("rockitten", 60)], items={"nu_phone": 1})
g.wait_free()


def facts(what: str) -> None:
    contacts = {str(slug): str(vars(c) if hasattr(c, "__dict__") else c) for slug, c in g.player.relationships.connections.items()}
    print(what, "bag", g.items(), "contacts", contacts, "warned", g.variables().get("timberdantewarn"), "at", g.tile, g.map, "free", g.is_free(),
          "dante", [(n["x"], n["y"], n["facing"]) for n in g.npcs() if n["slug"] == "spyder_dante"])


facts("before")
for key in args[1] if len(args) > 1 else "uu":
    print("step", key, g.walk_one(key), g.tile)
if mode == "away":  # Goes on while Dante is on the way.
    for key in args[2]:
        print("goes", key, g.walk_one(key), g.tile, g.map)
pages = follow(g, "dante" if mode == "warn" else "")
g.step(120)
facts("after")
if mode == "warn":
    print("steps off and on", [g.walk_one(k) and g.tile for k in "du"], g.dialog())
    g.step(60)
    facts("second time")
    g.talk("spyder_dante")
    print("dante says", g.read_dialogs())
    g.press("menu", after=40)
    print("menu", g.menu())
    g.press("b", after=40)
print("errors", sorted(set(g.errors)))
