"""capture.py <x> <y> <facing>: the hacker's talk on the first visit to the café. See BASELINE.md."""

import sys

from driver import Game
from timeline import follow

x, y, facing = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
g = Game(map="spyder_cotton_cafe", tile=(8, 11), facing="up", variables={"spokencottonhacker": "yes", "spokenmomcotton": "yes"})
g.wait_free()
before = g.items()
g.sound_log.clear()
g.walk_to(x, y)
g.turn(facing)
g.press("a")
follow(g, "talk" if (x, y) == (10, 5) else "")
print("new", {k: v for k, v in g.items().items() if before.get(k) != v}, "visitedcottoncafe", g.variables().get("visitedcottoncafe"),
      "sounds", [s["sound"] for s in g.sound_log])
print("npcs", g.npcs())
g.step(300)
print("5 s later", [n for n in g.npcs() if "town" in n["slug"]])
g.talk("spyder_cottontown_hacker")
print("again", g.read_dialogs())
g.wait_free()
g.teleport("spyder_cotton_cafe", (8, 11), "up")
g.wait_free()
print("next visit", [n for n in g.npcs() if "town" in n["slug"]], "errors", g.errors)
