"""capture.py scene <x>|again: the hacker at the south gate of Cotton Town. See BASELINE.md."""

import sys

from driver import Game
from timeline import follow

x = int(sys.argv[2]) if sys.argv[1] == "scene" else 26
g = Game(map="spyder_route1", tile=(x, 1), facing="up")
g.sound_log.clear()
g.key("up", True)
g.wait_until(lambda: g.map == "spyder_cotton_town" and g.client.current_state.name == "SinkState", "the scene", 20)
g.key("up", False)
print("stopped on", g.tile, "music", g.state()["music"])
follow(g, "hacker" if x == 26 else "")
print("spokencottonhacker", g.variables().get("spokencottonhacker"), "npcs", [n["slug"] for n in g.npcs() if "hacker" in n["slug"]])
if x == 26:
    print("music", g.state()["music"], "sounds", [s["sound"] for s in g.sound_log])
g.walk_one("d")
g.walk_one("u")
g.step(120)
print("again on", g.tile, "free", g.is_free(), "npcs", [n["slug"] for n in g.npcs() if "hacker" in n["slug"]])
print("errors", g.errors)
