"""capture.py yes|no|sides: the note on the inn's counter, and the enforcers' meeting. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import look

signal.alarm(280)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
MAP = "spyder_wayfarer_inn1"
g = Game(map=MAP, tile=(9, 6), facing="right")
g.wait_free()
print("exits", g.exits((9, 6)), "looks like", g.player.template.slug if hasattr(g.player, "template") else None)
if which == "sides":
    for tile, facing in (((10, 8), "up"), ((11, 8), "up"), ((9, 6), "right")):
        g.teleport(MAP, tile, facing)
        g.wait_free()
        g.press("a")
        print(tile, facing, g.read_dialogs())
        if g.menu():
            g.choose("no")
            g.step(60)
else:
    g.press("a")
    print("note", g.read_dialogs(shot="note"), g.menu())
    g.shot("choice")
    g.sound_log.clear()
    first = g.frame
    g.choose(which)
    was, shots = None, 0
    while g.frame - first < 60 * 60:
        text = g.dialog()
        if text is not None and g.client.current_state.name == "DialogState":
            g.finish_text()
            shots += 1
            g.shot(f"meeting-{shots}")
            now = look(g)
            print(g.frame - first, repr(g.dialog()), "npcs", now["npcs"])
            g.press("a")
        g.step()
        now = {k: v for k, v in look(g).items() if k in ("map", "npcs", "tint", "player")}
        if now["map"] != MAP or (was and was["map"] != MAP):
            if now != was:
                print(" ", g.frame - first, now)
        was = now
        if g.is_free() and g.frame - first > 60 and g.variables().get("enforcers_response") in ("done", "no"):
            break
    g.step(60)
    print("sounds", [(s["frame"] - first, s["sound"]) for s in g.sound_log])
    print("after", g.frame - first, g.map, g.tile, g.player.facing.value, "music", g.state()["music"], {k: v for k, v in g.variables().items() if k in ("enforcers_response", "flashback")})
    g.shot(f"after-{which}")
    print("looks", look(g)["player"])
    g.walk_one("l") if "l" in g.exits(g.tile) else g.walk_one("d")
    g.shot(f"after-{which}-step")
    g.teleport(MAP, (9, 6), "right")
    g.wait_free()
    g.press("a")
    print("again", g.read_dialogs(), g.menu())
print("errors", g.errors)
