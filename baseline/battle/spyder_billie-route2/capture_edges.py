"""capture_edges.py grass|leave: a wild monster on Billie's tile, or the player leaves as Billie walks away."""

import sys

from driver import Game

mode = sys.argv[1]
g = Game(map="spyder_route2", tile=(2, 8), facing="left", party=[("rockitten", 40)])
events = g.client.map_manager.events


def billie() -> list:
    return [(n["x"], n["y"]) for n in g.npcs() if n["slug"] == "spyder_billie"]


if mode == "grass":
    for action in [a for e in events if e.name.startswith("random battle") for a in e.acts]:
        if action.type == "random_encounter":
            action.parameters[1] = "100"
else:
    events[:] = [e for e in events if not e.name.startswith("random battle")]
g.key("left", True)
g.wait_until(lambda: g.tile != (2, 8), "the step", 3)
g.key("left", False)

if mode == "grass":
    was = None
    for frame in range(1200):
        now = ([s.name for s in g.client.active_states][:2], g.tile, billie())
        if now != was:
            print(frame, now)
        was = now
        if g.dialog() is not None:
            break
        g.step()
    combat = g.combat()
    print("dialog", g.dialog(), "battle", combat and [(m["slug"], m["level"]) for m in combat["enemy"]["party"]])
else:
    g.wait_until(lambda: g.dialog() is not None, "Billie's words", 10)
    print("page", g.read_dialogs())
    g.wait_turn()
    print("result", g.play_battle())
    g.wait_until(lambda: g.dialog() is not None, "the words after the battle", 20)
    g.finish_text()
    while g.dialog() is not None:
        g.press("a")
    g.key("left", True)
    g.wait_until(lambda: g.state()["map"] != "spyder_route2", "the next map", 10)
    g.key("left", False)
    print("on", g.state()["map"], "route2billie", g.variables().get("route2billie"))
print("errors", g.errors)
