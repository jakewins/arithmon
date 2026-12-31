"""capture.py <mode> [args]: Greenwash's ground floor. The modes of baseline/tools/tour.py, and scenes. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game
from timeline import follow
from tour import main

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
args = sys.argv[1:]
HOME, START = "spyder_greenwash", (14, 19)
lost = args[0] == "lose" or "lost" in args
g = Game(map=HOME, tile=START, facing="left", party=[("rockitten", 5)] if lost else [("rockitten", 90), ("nut", 90)], variables={})  # fmt: skip
g.action("set_teleport_faint", "player", "spyder_candy_center.tmx", 6, 7)
if "bare" not in args:
    g.action("set_environment", "grass")  # as it comes along from Candy Town
g.wait_free()


def door(tile: tuple, key: str) -> None:
    g.teleport(HOME, tile, "down")
    g.wait_free()
    g.key(key, True)
    g.step(60)
    g.key(key, False)
    g.step(150)
    g.wait_free()
    print("  from", tile, key, "->", g.map, g.tile, g.player.facing.value, [(n["slug"], n["x"], n["y"]) for n in g.npcs()] if g.map == "spyder_candy_town" else "")


if args[0] == "front":
    # The front door before and after Looten, from both sides.
    if "beaten" in args:
        g.action("set_battle", "player", "won", "spyder_greenwash_looten")
    floor.calm(g)
    for x in (5, 6, 7):
        door((x, 30), "down")
        if g.map == "spyder_candy_town":
            for key in ("down", "left", "right", "up"):
                g.key(key, True)
                g.step(40)
                g.key(key, False)
                g.step(100)
                g.wait_free()
                print("    then", key, g.map, g.tile)
                if g.map != "spyder_candy_town":
                    break
    g.teleport("spyder_candy_town", (24, 25), "up")
    g.wait_free()
    g.shot("front-beaten" if "beaten" in args else "front", full=True)
    print("in the town", [(n["slug"], n["x"], n["y"]) for n in g.npcs() if "guard" in n["slug"]], "way to the door", g.find_path([(25, 23)]))
elif args[0] == "lobby":
    # Where one gets from the front door, from Looten and from the holes.
    g.action("set_battle", "player", "won", "spyder_greenwash_looten") if "beaten" in args else None
    floor.calm(g)
    for start in ((6, 31), (3, 27), (6, 29), (8, 29), (10, 29), (14, 19)):
        g.teleport(HOME, start, "up")
        g.wait_free()
        print(start, {str(t): g.find_path([t]) for t in ((6, 30), (6, 29), (8, 30), (9, 29), (14, 19), (3, 27), (1, 3))})
    for start, key in (((8, 29), "right"), ((9, 28), "down"), ((9, 30), "up"), ((10, 29), "left")):
        g.teleport(HOME, start, key)
        g.step(30)
        g.key(key, True)
        g.step(40)
        g.key(key, False)
        g.step(60)
        print("onto (9,29) from", start, "->", g.tile, g.player.facing.value, "free", g.is_free())
elif args[0] == "looten":
    # looten [lost]: the talk, twice
    for _ in range(2):
        g.teleport(HOME, (7, 29), "down")
        g.wait_free()
        if "loaded" in args:
            g.action("save_game", 1)
            g.step(30)
            g.press("a", after=30)
            g.action("load_game", 1)
            g.player = g.session.player
            g.step(150)
            g.wait_free()
            print("saved and loaded", g.map, g.tile)
        g.press("a", after=30)
        print("says", g.read_dialogs(shot="looten"))
        if g.combat() is None:
            print("no battle; bag", [(i.slug, i.quantity) for i in g.player.items])
            continue
        g.wait_turn()
        print("  battle", [(m["slug"], m["level"], m["hp"]) for m in g.combat()["enemy"]["party"]], [[t.slug for t in m.moves.get_moves()] for m in g.client.combat_session.players[1].monsters])
        for m in g.player.monsters if lost else g.client.combat_session.players[1].monsters:
            m.current_hp = 1
        money = g.state()["money"]
        print("  ends", g.play_battle(200), "money", g.state()["money"] - money)
        print("after", follow(g, "looten-after"), g.map, g.tile, "bag", [(i.slug, i.quantity) for i in g.player.items])
        if lost:
            break
elif not main(g, START, [(1, 3), (6, 29), (8, 30), (4, 27)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
