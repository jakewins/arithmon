"""capture.py <mode> [args] [--screens]: Omnichannel's second floor. See BASELINE.md.

The modes of baseline/tools/tour.py, and pc | grass | dempsey <x,y> <key>. --screens: they are lowered already."""

import signal
import sys

import floor
from driver import Game
from timeline import follow, look
from tour import main
from trainers import quiet, where

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
flags = {a for a in sys.argv[1:] if a.startswith("--")}
args = [a for a in sys.argv[1:] if a not in flags]
HOME, START = "spyder_omnichannel2", (2, 12)
variables = {"hospitalcure": "yes", **({"omnichannel1wall": "yes"} if "--screens" in flags else {})}
party = [("rockitten", 5)] if args[0] == "lose" else [("rockitten", 90), ("nut", 90)]
g = Game(map=HOME, tile=START, facing="up", party=party, variables=variables)
g.wait_free()
if args[0] == "pc":
    for tile in ((1, 18), (2, 18)):
        g.teleport(HOME, tile, "up")
        g.wait_free()
        floor.calm(g)
        for _ in range(2):
            g.press("a", after=20)
            print("at", g.tile, g.read_dialogs(shot="pc" if tile == (1, 18) else None), g.variables().get("omnichannel1wall"))
elif args[0] == "grass":
    floor.grass(g, "rl")
elif args[0] == "seen":
    # Onto one tile of somebody's sight, with a real key.
    slug = f"spyder_omnichannel_{args[1]}"
    quiet(g, slug)
    g.teleport(HOME, tuple(map(int, args[2].split(","))), "down")
    g.wait_free()
    g.walk(args[3])
    follow(g)
    print("trainer", where(g, slug), "player", g.tile)
    if g.wait_turn():
        for m in g.client.get_npc(slug).monsters:
            m.current_hp = 1  # Else Sludgehog's Blood Nets can crash the game: baseline/battle/status-damage.
    money = g.state()["money"]
    print(g.play_battle(), "says", g.read_dialogs(), "money", g.state()["money"] - money)
    g.wait_free()
    print("after", look(g)["npcs"], g.tile, "ways", {goal: g.find_path([goal]) for goal in (START, (1, 10), (1, 18))})
elif not main(g, START, [(1, 10), (1, 18)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
