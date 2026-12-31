"""capture.py ways | egg | eggless: the gardener's egg in the third house. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
g = Game(map="spyder_candy_house3", tile=(6, 6), facing="up", party=[("rockitten", 30)], variables={"luckgiveegg": "9" if mode == "egg" else "3"})
g.wait_free()
path = g.find_path([(3, 1)])
print("way to the back door", path)
for tile in ((4, 6), (3, 2)):
    try:
        g.walk_to(*tile)
    except Exception as error:
        print("  stopped:", str(error)[:120])
    follow(g, "")
    g.step(60)
    print("at", g.tile, "bag", g.items(), {k: v for k, v in g.variables().items() if "egg" in k}, "npcs", [n["slug"] for n in g.npcs()], "free", g.is_free())
print("errors", sorted(set(g.errors)))
