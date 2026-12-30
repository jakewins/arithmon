"""capture.py <x> <y> <step>: Billie comes when the player looks at the wall in the art shop. See BASELINE.md."""

import sys

from driver import Game
from timeline import follow

x, y, step = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
side = {"l": "left", "r": "right", "u": "up", "d": "down"}[step]
g = Game(map="spyder_cotton_artshop", tile=(x, y), facing=side)
g.wait_free()
g.key(side, True)
g.wait_until(lambda: g.client.current_state.name != "WorldState", "the scene", 5)
g.key(side, False)
print("stopped on", g.tile, "music", g.state()["music"])
follow(g, "billie" if step == "u" else "")
print("artshop_billie", g.variables().get("artshop_billie"), "npcs", [n["slug"] for n in g.npcs() if n["slug"] == "spyder_billie"], "music", g.state()["music"])
g.walk_one("d")
g.walk_one("u")
g.step(120)
print("again on", g.tile, "free", g.is_free())
print("errors", g.errors)
