"""capture.py <mode> [args] [--early] [--screens]: Omnichannel's hall. See BASELINE.md.

The modes of baseline/tools/tour.py, and nurse | enter | screen. --early: before the cure of the hospital. --screens: they are lowered."""

import signal
import sys

from driver import Game
from timeline import follow, look
from tour import main

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
flags = {a for a in sys.argv[1:] if a.startswith("--")}
args = [a for a in sys.argv[1:] if a not in flags]
HOME, START = "spyder_omnichannel1", (2, 12)
variables = {} if "--early" in flags else {"hospitalcure": "yes"}
if "--screens" in flags:
    variables["omnichannel1wall"] = "yes"
weak = args[0] in ("lose", "weak")
party = [("rockitten", 5)] if weak else [("rockitten", 90), ("nut", 90)]
if args[0] in ("enter", "weak"):
    # From the town, by the real door.
    g = Game(map="spyder_cotton_town", tile=(17, 11), facing="up", party=party, variables=variables)
    g.action("set_teleport_faint", "player", "spyder_cotton_cafe.tmx", 1, 6)
    g.wait_free()
    g.key("up", True)
    g.wait_until(lambda: g.map == HOME, "the hall", 10)
    print("arrives", look(g))
    if args[0] == "enter":
        g.step(40)
        g.key("up", False)
        follow(g, "enter")
        for _ in range(3):
            g.step(120)
            print("then", look(g), "free", g.is_free())
        print("wakes at", vars(g.player.teleport_faint))
        raise SystemExit
    g.step(40)
    g.key("up", False)
    g.wait_free()
else:
    g = Game(map=HOME, tile=START, facing="up", party=party, variables=variables)
    g.wait_free()
if args[0] == "weak":
    # On to the sight of the Enforcer, and lose.
    for _ in range(4):
        if g.is_free():
            g.walk_one("u")
        g.step(10)
    follow(g, "")
    print("fight", g.combat() and [(m["slug"], m["level"]) for m in g.combat()["enemy"]["party"]], look(g))
    for m in g.player.monsters:
        m.current_hp = 1
    print(g.play_battle())
    for _ in range(4):
        g.step(150)
        print("after the loss", look(g), g.dialog(), "free", g.is_free(), "hp", [m["hp"] for m in g.party()])
        if g.dialog():
            print(g.read_dialogs())
elif args[0] == "enforcer":
    g.walk("uu")
    follow(g, "enforcer")
    g.wait_turn()
    print("fight", [(m["slug"], m["level"], m["max_hp"], m["techniques"]) for m in g.combat()["enemy"]["party"]], g.play_battle(), "money", g.state()["money"])
    follow(g)
    g.wait_free()
    print("then", look(g))
    print("path on", g.find_path([(2, 10)]), g.find_path([(1, 16)]))
    g.walk_to(2, 11) if g.tile != (2, 11) else None
    print("steps on it again", g.walk("u"), g.is_free(), look(g))
elif args[0] == "nurse":
    g.teleport(HOME, (2, 16), "down")
    g.wait_free()
    for _ in range(2):
        g.talk("spyder_omnichannel_danita")
        print("says", g.read_dialogs(shot="nurse"), "bag", g.items(), g.variables().get("nurse_spyder"))
elif not main(g, START, [(1, 9), (2, 9), (9, 5), (2, 16), (8, 18), (11, 11), (2, 3)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
