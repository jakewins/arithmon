"""capture.py begin|not: Mom and the hacker in front of the cathedral, late in the story. See BASELINE.md."""

import sys

from driver import Game
from timeline import follow

begin = sys.argv[1] == "begin"
g = Game(map="spyder_healing_center", tile=(6, 9), facing="down",
         variables={"spokencottonhacker": "yes", "kernelquest": "yes", "bumpintomom": "yes" if begin else None})
g.wait_free()
g.sound_log.clear()
g.key("down", True)
g.wait_until(lambda: g.map == "spyder_cotton_town", "the town", 20)
g.key("down", False)
follow(g, "kernel" if begin else "")
print("kernelquestbegin", g.variables().get("kernelquestbegin"), "npcs", [n["slug"] for n in g.npcs()], "music", g.state()["music"])
g.walk_one("d")
g.walk_one("u")
g.step(120)
print("again on", g.tile, "free", g.is_free())
print("errors", g.errors)
