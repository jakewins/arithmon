"""capture.py <x> <y> <step>|open|back: the hacker stops the player before Route 2. See BASELINE.md."""

import sys

from driver import Game
from timeline import follow

free, back = sys.argv[1] == "open", sys.argv[1] == "back"
start, step = ((0, 8), "l") if back else ((37, 28), "r") if free else ((int(sys.argv[1]), int(sys.argv[2])), sys.argv[3])
side = {"l": "left", "r": "right", "u": "up", "d": "down"}[step]
g = Game(map="spyder_route2" if back else "spyder_cotton_town", tile=start, facing=side,
         variables={"spokencottonhacker": "yes", "visitedcottoncafe": "yes" if free else None})
g.key(side, True)
if free:
    g.wait_until(lambda: g.map == "spyder_route2", "Route 2", 20)
    g.key(side, False)
    g.step(60)
    print("arrived", g.map, g.tile, "npcs", [n["slug"] for n in g.npcs()])
else:
    g.wait_until(lambda: g.client.current_state.name == "SinkState", "the scene", 5)
    g.key(side, False)
    print("stopped on", g.tile)
    follow(g, "stop" if start == (37, 28) else "")
    print("visitedcottoncafe", g.variables().get("visitedcottoncafe"), "npcs", [n["slug"] for n in g.npcs() if "hacker" in n["slug"]])
    g.walk_to(37, 28)
    g.key("right", True)
    g.wait_until(lambda: g.client.current_state.name == "SinkState", "the scene again", 10)
    g.key("right", False)
    print("again on", g.tile)
    follow(g)
print("errors", g.errors)
