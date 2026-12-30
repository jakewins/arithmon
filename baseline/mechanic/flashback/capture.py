"""python capture.py grandma|tv|tv-after-package [scale]: the flashbacks of the rival's house."""

import sys

from driver import Game
from timeline import watch

which = sys.argv[1]
scale = int(sys.argv[2]) if len(sys.argv) > 2 else 5
tile, facing = {"grandma": ((7, 9), "right"), "tv": ((5, 8), "up"),
                "tv-after-package": ((5, 8), "up")}[which]
g = Game(map="spyder_paper_rival_downstairs", tile=tile, facing=facing, scale=scale,
         variables={"billie_grandma": "done"} if which == "tv-after-package" else None)
g.shot(f"{which}-before")
g.press("a")
print(g.read_dialogs())
print(g.menu())
g.choose("yes")
watch(g, which)
g.shot(f"{which}-after")
print("after", g.state())
print("template", g.player.appearance_manager.state)
print("variables", {k: v for k, v in g.variables().items() if k in ("billie_grandma", "billie_tv", "flashback")})
print("moves", [d for d in "udlr" if d in g.exits(g.tile)], g.walk_one(g.exits(g.tile)[0]), g.tile)
print("events", [(e["frame"], e["name"]) for e in g.event_log][-20:])
print("errors", g.errors)
