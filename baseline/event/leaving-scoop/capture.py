"""capture.py yes | no | cancel | weak | upstairs: the way out of Scoop, and where a loss leads. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, args = sys.argv[1], sys.argv[2:]
KNOWN = {"timberdantewarn": "yes", "timbermom": "yes"}
OFFICE, HALL = "spyder_scoop2", "spyder_scoop1"


def at() -> str:
    return f"{g.map} {g.tile} {g.player.facing.value} free {g.is_free()} leavescoophq {g.variables().get('leavescoophq')} party {[(m['slug'], m['level'], m['hp']) for m in g.party()]}"


if mode == "weak":
    # The front door, then whoever is in the way, with a party that can't win.
    g = Game(map=HALL, tile=(4, 3), party=[("rockitten", 5)], variables=KNOWN)
    g.action("set_teleport_faint", "player", "spyder_timber_center.tmx", 6, 7)
    g.wait_free()
    path = g.find_path([(6, 4), (6, 5)])
    print("before", at(), "to Paine", path)
    for letter in path:
        if g.is_free():
            g.walk_one(letter)
    follow(g, "")
    print("says", [d["text"] for d in g.dialog_log[-3:]])
    if not g.combat():
        g.read_dialogs()
        g.wait_turn()
    print("battle", [(m["slug"], m["level"]) for m in g.combat()["enemy"]["party"]])
    print(g.play_battle())
    g.wait_free()
    g.step(120)
    print("after the loss", at())
elif mode == "upstairs":
    # Up to floor 3 by the real door, lose against the first trainer there, then out by the side door.
    g = Game(map=OFFICE, tile=(6, 4), facing="right", party=[("rockitten", 5), ("nut", 5)], variables=KNOWN)
    g.action("set_teleport_faint", "player", "spyder_timber_center.tmx", 6, 7)
    g.wait_free()
    g.walk_one("r")
    g.key("up", True)
    g.wait_until(lambda: g.map == "spyder_scoop3", "floor 3", 10)
    g.key("up", False)
    g.wait_free()
    point = lambda: (g.player.teleport_faint.map_name, g.player.teleport_faint.x, g.player.teleport_faint.y)  # noqa: E731
    print("floor 3", at(), "wakes at", point(), "exits", g.exits(g.tile))
    for goal in ((4, 11), (4, 10), (4, 9)):
        path = g.find_path([goal])
        print("  to", goal, path)
        if path:
            break
    for letter in path:
        if not g.is_free():
            break
        g.walk_one(letter)
    g.wait_until(lambda: g.dialog() is not None, "the trainer's words", 10)
    print("says", g.read_dialogs())
    g.wait_turn()
    print("battle", [(m["slug"], m["level"]) for m in g.combat()["enemy"]["party"]], g.play_battle())
    g.step(150)
    g.wait_free()
    print("after the loss", at(), "money", g.state()["money"])
    print("steps", [g.walk_one(c) and g.tile for c in "lu"])
    print("asks", g.read_dialogs(), g.menu() and g.menu()["options"])
    g.step(40)
    g.choose("yes")
    g.step(240)
    print("outside", at(), "wakes at", point())
    # The place to wake stays, so the next loss anywhere leads back into the office.
    g.teleport("spyder_route5", (20, 12))
    g.wait_free()
    g.start_wild("tweesher", 26)
    print("a loss on Route 5:", g.play_battle())
    g.step(150)
    g.wait_free()
    print("wakes", at())
else:
    g = Game(map=OFFICE, tile=(1, 4), facing="right", party=[("rockitten", 80)], variables=KNOWN)
    g.wait_free()
    print("before", at(), "npcs", [(n["slug"], n["x"], n["y"]) for n in g.npcs()], "exits", {t: g.exits(t) for t in ((2, 4), (3, 4), (4, 4), (3, 3), (4, 3), (5, 4))})
if mode in ("yes", "no", "cancel"):
    for letter in "rru":
        if not g.walk_one(letter):
            break
    print("steps on it", g.tile, "text", g.read_dialogs(shot="leave" if mode == "yes" else None), g.menu())
    if mode == "cancel":
        g.step(40)
        g.press("b", after=30)
        print("back", g.client.current_state.name, at())
        g.step(60)
        print("then", g.read_dialogs() if g.dialog() else "nothing", g.menu(), at())
    else:
        g.step(40)
        g.choose(mode)
        g.step(240)
        print("then", at(), g.menu())
print("errors", sorted(set(g.errors)))
