"""capture.py <x> up|down | timing: Shaft hands over an egg near the inn. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import look, watch

signal.alarm(280)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
x = 4 if which == "timing" else int(sys.argv[1])
way = sys.argv[2] if len(sys.argv) > 2 else "down"
g = Game(map="spyder_route3", tile=(x, 5 if way == "down" else 7), facing=way)
g.wait_free()


def off() -> None:
    g.client.map_manager.events[:] = [e for e in g.client.map_manager.events if e.name != "encounter 3"]


off()
print("start", g.npcs()[:2], g.state()["music"])
g.sound_log.clear()
if which == "timing":
    g.key("down", True)
    g.step(20)
    g.key("down", False)
    was, begun, since = None, g.frame, 0
    while not (g.is_free() and g.variables().get("shaftscheme")):
        if g.dialog() is not None:
            g.finish_text()
            g.press("a")
        g.step()
        now = {k: v for k, v in look(g).items() if k in ("npcs", "text", "states")}
        now["npcs"] = [n for n in now["npcs"] if n[0].endswith(("zoolander", "ryland"))]
        if now != was:
            print(g.frame - begun, now)
        was = now
        since = since + 1 if g.dialog_log and "uh!" in g.dialog_log[-1]["text"] and g.dialog() is None else 0
        if since in (5, 60, 100, 140, 180, 220, 260, 300, 340):
            g.shot(f"egg-{since:03}")
else:
    g.walk_one("d" if way == "down" else "u")
    watch(g, f"plan-{x}-{way}")
g.wait_free()
print("sounds", [(s["frame"], s["sound"]) for s in g.sound_log])
print("after", g.tile, g.player.facing.value, g.variables().get("shaftscheme"), "zoolander", [n for n in g.npcs() if "zoolander" in n["slug"] or "ryland" in n["slug"]])
if which == "timing":
    g.shot("after")
for step in ("u", "d", "u"):
    g.walk_one(step)
    g.step(30)
print("again", g.tile, g.dialog(), "free", g.is_free())
g.teleport("spyder_leather_town", (7, 3), "up")
g.wait_free()
g.teleport("spyder_route3", (7, 38), "up")
g.wait_free()
print("after another map, zoolander", [n for n in g.npcs() if "zoolander" in n["slug"]])
print("errors", g.errors)
