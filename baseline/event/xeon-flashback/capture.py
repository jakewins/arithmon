"""capture.py yes [x,y] | no | back | soldier: Dr. Elara and the presentation of Xeon. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow, look
from walkability import take_control

signal.alarm(110)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
at = tuple(map(int, sys.argv[2].split(","))) if len(sys.argv) > 2 else (5, 11)
face = {(5, 11): "left", (3, 11): "right", (4, 10): "down", (4, 12): "up"}[at]
g = Game(map="spyder_nimrod_bottom", tile=at, party=[("rockitten", 60)], variables={"dojothrimonster": "yes"})
g.wait_free()


def stand() -> None:
    now = look(g)
    print("now", {k: now[k] for k in ("player", "tint", "camera", "text")}, "xeon_creation", g.variables().get("xeon_creation"), "flashback", g.variables().get("flashback"), "free", g.is_free())


def ask() -> None:
    g.teleport("spyder_nimrod_bottom", at, face)
    g.wait_free()
    g.press("a")
    g.step(20)
    print(g.read_dialogs(), g.menu())


stand()
ask()
if mode in ("yes", "soldier"):
    g.shot("question") if at == (5, 11) else None
    g.choose("YES")
    pages = follow(g, "scene", most=0) if mode == "yes" and at == (5, 11) else follow(g)
    g.step(120)
    stand()
    print("walks", [(g.walk_one(k), g.tile) for k in "rl"])
    ask()
if mode == "no":
    g.choose("NO")
    g.step(120)
    print("says", g.read_dialogs())
    stand()
    ask()
if mode == "back":
    g.wait_menu()
    g.press("b", after=120)
    print(g.menu(), g.dialog())
    stand()
    ask()
if mode == "soldier":
    take_control(g)
    g.client.event_engine.resume()
    for _ in range(2):
        g.teleport("spyder_flower_house2", (6, 6))
        g.wait_free()
        g.step(60)
        print("house 2:", [n["slug"] for n in g.npcs()])
        if any(n["slug"] == "spyder_flowerhouse2_pip" for n in g.npcs()):
            for _ in range(2):
                g.talk("spyder_flowerhouse2_pip")
                g.step(20)
                print("soldier", g.read_dialogs(), "soldier_on_mission", g.variables().get("soldier_on_mission"))
        g.teleport("spyder_flower_city", (23, 19))
        g.wait_free()
print("errors", sorted(set(g.errors)))
