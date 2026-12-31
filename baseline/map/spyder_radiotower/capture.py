"""capture.py <mode> [args]: Omnichannel's radio tower and the last battle. See BASELINE.md.

The modes of baseline/tools/tour.py, and last [x] | loss | later [x] | after | fainted | mash <frames>. later: leave between the battle and the announcement."""

import signal
import sys

from driver import Game
from timeline import follow, look
from tour import main

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
args = sys.argv[1:]
HOME, START = "spyder_radiotower", (2, 17)
BOSS = "spyder_omnichannel_beaverbrook"
g = Game(map=HOME, tile=START, facing="up", party=[("rockitten", 5)] if args[0] == "loss" else [("rockitten", 100), ("nut", 100)],
         items={"spyder_pass": 1}, variables={"hospitalcure": "yes", "omnichannel1wall": "yes"})  # fmt: skip
g.action("set_teleport_faint", "player", "spyder_cotton_cafe.tmx", 1, 6)
g.wait_free()


def show(what: str) -> None:
    now = look(g)
    print(what, g.map, now["player"], now["npcs"], "free", g.is_free(), "running", g.busy_events(), "music", g.state()["music"],
          {k: g.variables().get(k) for k in ("kernelquest", "omnichannelradioannounce")})  # fmt: skip


def battle(x: int = 0) -> None:
    if x:
        g.teleport(HOME, (x, 17), "up")
        g.wait_free()
    first = g.frame
    print("step", g.walk_one("u"), g.tile)
    follow(g, "before" if not x else "")
    if not g.combat():
        print("no battle", look(g))
        return
    g.wait_turn()
    print("fight after", (g.frame - first) // 60, "s", [(m["slug"], m["level"], m["max_hp"], m["techniques"]) for m in g.combat()["enemy"]["party"]], "music", g.state()["music"])
    if not x:
        g.shot("battle")
    money = g.state()["money"]
    print(g.play_battle(120), "money", g.state()["money"] - money)
    if args[0] != "loss":
        follow(g, "after" if not x else "")


def door(key: str, tile, to: str) -> None:
    g.walk_to(*tile)
    g.key(key, True)
    g.wait_until(lambda: g.map == to, to, 10)
    g.key(key, False)
    g.wait_free()
    show("through the door:")


def announce() -> None:
    path = g.find_path([(9, 5), (8, 5), (3, 5)])
    print("way to the studio", path)
    for letter in path:
        if not g.is_free():
            break
        g.walk_one(letter)
        g.step(3)
    follow(g, "radio")
    g.step(120)
    show("after the announcement:")


if args[0] == "last":
    show("arrives")
    battle(int(args[1]) if len(args) > 1 else 0)
    g.step(60)
    show("after the battle:")
    if len(args) == 1:
        announce()
        g.shot("end")
        door("down", (2, 17), "spyder_omnichannel4")
elif args[0] == "loss":
    battle()
    show("after the loss:")
    for _ in range(8):
        follow(g)
        g.step(150)
    show("in the end:")
    print("hp", [m["hp"] for m in g.party()], "won or lost", [(b.fighter, b.opponent, str(b.outcome)) for b in g.player.battle_handler.get_battles()])
    g.teleport(HOME, START, "up")
    g.wait_free()
    show("back in the tower:")
    g.action("add_monster", "nut", 100)
    battle()
elif args[0] == "later":
    battle(int(args[1]) if len(args) > 1 else 0)
    door("down", (2, 17), "spyder_omnichannel4")
    door("up", (10, 2), HOME)
    announce()
elif args[0] == "mash":
    # How fast the scene goes when a child keeps tapping A.
    every = int(args[1])
    g.walk_one("u")
    first, talk, last, seen = g.frame, 0, None, []
    while not g.combat() and g.frame - first < 60 * 60:
        g.press("a", hold=2, after=every - 2)
        text = g.dialog()
        talk += every if text else 0
        if text and text != last:
            seen.append((round((g.frame - first) / 60, 1), text[:25]))
        last = text
    print("tap every", every, "frames: fight after", round((g.frame - first) / 60, 1), "s, with a text open", round(talk / 60, 1), "s", seen)
elif args[0] == "fainted":
    # Nobody in the party can fight, as after a loss that led to a clinic.
    for monster in g.player.party.monsters:
        monster.current_hp = 0
    print("fainted", [m["hp"] for m in g.party()])
    print("step", g.walk_one("u"), g.tile)
    g.step(60)
    show("on the line:")
    announce()
elif args[0] == "after":
    # What stands there when all is over.
    g.action("set_battle", "player", "won", BOSS)
    g.set_variables({"omnichannelradioannounce": "yes", "kernelquest": "yes"})
    g.teleport("spyder_omnichannel4", (10, 2), "down")
    g.wait_free()
    g.teleport(HOME, START, "up")
    g.wait_free()
    show("later:")
    main(g, START, [], ["press"])
elif not main(g, START, [(9, 5), (9, 2)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
