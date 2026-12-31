"""capture.py before | after: the guard of Dragon's Cave, before and after the cure. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
SLUG = "spyder_searoutec_nigel"
g = Game(map="spyder_routec", tile=(12, 26), facing="up", party=[("propellercat", 90)], variables={"hospitalcure": "yes"} if mode == "after" else {})
g.wait_free()


def show(label: str) -> None:
    print(label, "Nigel", [(n["x"], n["y"], n["facing"]) for n in g.npcs() if n["slug"] == SLUG], "player", g.map, g.tile, "way to the cave", g.find_path([(12, 23)]))


show("at first")
g.shot(mode)
for _ in range(2):
    g.talk(SLUG)
    follow(g, "")
    if g.combat():
        print("battle", [(m["slug"], m["level"]) for m in g.combat()["enemy"]["party"]], g.play_battle())
        follow(g, "")
    g.wait_free()
show("then")
if g.find_path([(12, 24)]) is not None:
    g.walk_to(12, 24)
    g.key("up", True)
    g.step(120)
    g.key("up", False)
    print("beyond the door", g.brief(), g.dialog())
    show("up")
if mode == "before":
    # The cure comes while the player is elsewhere.
    g.action("set_variable", "hospitalcure:yes")
    g.teleport("spyder_paper_town", (6, 14), "down")
    g.wait_free()
    g.teleport("spyder_routec", (12, 26), "up")
    g.wait_free()
    show("after the cure")
print("errors", sorted(set(g.errors)))
