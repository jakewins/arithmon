"""capture.py yes|no|cancel <x>: the free tuxeballs in the Scoop of Cotton Town. See BASELINE.md."""

import sys

from driver import Game
from timeline import follow

answer, x = sys.argv[1], int(sys.argv[2])
g = Game(map="spyder_cotton_scoop", tile=(5, 10), facing="up", money=500)
g.wait_free()
before = g.items()
g.sound_log.clear()
g.walk_to(x, 9)
g.walk_one("u")
print("stopped on", g.tile, "npcs", g.npcs())
name = f"{answer}" if x == 5 else ""
follow(g, name and f"{name}-ask")
print("menu", g.menu())
g.step(20)
if name == "yes":
    g.shot("choice")
if answer == "cancel":
    g.press("b", after=60)
    print("after B", g.client.current_state.name)
else:
    g.choose(answer)
follow(g, name)
print("new", {k: v for k, v in g.items().items() if before.get(k) != v}, "money", g.state()["money"],
      {k: g.variables().get(k) for k in ("heardcapture", "visitcottonmart")}, "sounds", [s["sound"] for s in g.sound_log if "menu" not in s["sound"]])
print("npcs", g.npcs())
g.walk_one("d")
g.walk_one("u")
g.step(90)
print("again on", g.tile, "free", g.is_free())
g.talk("spyder_shopassistant")
print("assistant", g.read_dialogs())
print("errors", g.errors)
