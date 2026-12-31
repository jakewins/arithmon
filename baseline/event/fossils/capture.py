"""capture.py shammer | rhincus: the two fossils below the tunnel. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
name = sys.argv[1]
HOME, AT = "spyder_tunnel_below", {"shammer": (1, 38), "rhincus": (16, 34)}[name]
g = Game(map=HOME, tile=AT, party=[("rockitten", 60)])
g.wait_free()
floor.calm(g)
slug = f"spyder_tunnelb_{name}"
g.shot(name)
print("stands", [(n["slug"], n["x"], n["y"]) for n in g.npcs() if n["slug"] == slug], "beside", g.tile)
g.talk(slug)
print("text", g.read_dialogs(shot=f"{name}-text"), "bag", g.items(), "sets", {k: v for k, v in g.variables().items() if "tunnelb" in k}, "sounds", g.sound_log)
g.wait_free()
print("there", any(n["slug"] == slug for n in g.npcs()))
g.press("a")
print("A again:", g.read_dialogs() if g.dialog() else "nothing")
g.teleport("spyder_tunnel", (14, 1))
g.wait_free()
g.teleport(HOME, AT)
g.wait_free()
g.step(20)
print("next visit", any(n["slug"] == slug for n in g.npcs()), "bag", g.items())
# From which stairs can it be reached on foot?
for x, y in ((7, 2), (13, 14), (14, 25)):
    g.teleport(HOME, (x, y), "up")
    g.wait_free()
    path = g.find_path([AT])
    print("from the stairs at", (x, y), "way of", path if path is None else len(path))
print("errors", sorted(set(g.errors)))
