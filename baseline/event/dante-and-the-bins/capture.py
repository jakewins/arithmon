"""capture.py met | not-met | end: Dante opens the bins. `end`: the player comes from the east end of the row."""

import sys

from driver import Game
from timeline import follow

NAMES = ("dantefirst", "dantebin", "firstfightdue")
ROW = [(x, 13) for x in range(23, 32)]
which = sys.argv[1]
variables = {"dantebin": None, "firstfightdue": None, "firstfightend": None, "mymonchoice": None}
if which == "not-met":
    variables["dantefirst"] = None
g = Game(map="spyder_paper_town", tile=(20, 13), facing="right", variables=variables, party=[])


def values() -> dict:
    return {k: g.variables().get(k) for k in NAMES}


print("before", values(), "music", g.state()["music"])
sides = {"lambert": (22, 13), "rockitten": (22, 8), "nut": (27, 10), "tweesher": (29, 10), "agnite": (29, 11)}
print("on foot without a step on the row:", {k: g.find_path([v], ROW) for k, v in sides.items()})
if which == "end":
    print("the player is put at (31,14)")
    g.teleport(g.map, (31, 14), "up")
    g.walk_one("u")
else:
    g.walk("rr")
    print("at (22,13)", g.busy_events())
    g.walk_one("r")
print("steps on", g.tile, g.busy_events())
follow(g, which if which != "end" else "")
print("after", values(), "npcs", [n["slug"] for n in g.npcs()], "sounds", g.sound_log)
g.step(30)
if which == "met":
    g.shot("after")
g.walk("rrr" if which != "end" else "lll")
g.step(30)
print("walks on along the row to", g.tile, "events", g.busy_events())
print("errors", g.errors)
