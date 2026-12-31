"""capture.py heal yes|no | pc [kernel] | loss: what the cafe of Timber Town does. Its room: `capture.py cafe ...` of spyder_timber_center. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, args = sys.argv[1], sys.argv[2:]
g = Game(map="spyder_timber_cafe", tile=(8, 10), facing="up", party=[("rockitten", 5), ("nut", 5)],
         variables={"kernelquest": "yes"} if args == ["kernel"] else {}, items={"potion": 1})
g.wait_free()


def show(what: str) -> None:
    print(what, g.map, g.tile, [(m["slug"], m["hp"], m["status"]) for m in g.party()], "money", g.state()["money"], "faint point", vars(g.player.teleport_faint),
          "chooses", g.variables().get("chooses"))


show("before")
if mode in ("heal", "loss"):
    g.player.monsters[0].current_hp = 1
    for _ in range(2 if mode == "heal" else 1):
        g.walk_to(1, 6) if g.find_path([(1, 6)]) is not None else g.walk_to(1, 5)
        g.turn("up")
        g.sound_log.clear()
        g.press("a")
        follow(g)
        print("menu", g.menu())
        g.step(20)
        g.choose(args[0] if args else "yes")
        follow(g)
        print("sounds", [s["sound"] for s in g.sound_log if "menu" not in s["sound"]])
        show("after")
if mode == "loss":
    g.start_wild("aardorn", 40)
    print(g.play_battle())
    g.step(240)
    g.wait_free(60)
    show("wakes")
if mode == "pc":
    g.walk_to(10, 4) if g.find_path([(10, 4)]) is not None else print("no way to (10, 4)", g.find_path([(9, 3)]), g.find_path([(11, 3)]))
    for tile, facing in (((9, 3), "right"), ((11, 3), "left"), ((10, 4), "up")):
        if g.find_path([tile]) is None:
            print("not reached", tile)
            continue
        g.walk_to(*tile)
        g.turn(facing)
        g.press("a", after=30)
        print("from", tile, g.menu(), g.read_dialogs())
        g.press("b", after=30)
print("errors", sorted(set(g.errors)))
