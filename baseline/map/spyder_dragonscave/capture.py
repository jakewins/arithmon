"""capture.py <mode> [args]: the Dragon's Cave. The modes of baseline/tools/tour.py, and scenes. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow, look
from tour import main

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
args = sys.argv[1:]
HOME, START = "spyder_dragonscave", (12, 38)
lost = args[0] in ("lose",) or "lost" in args
g = Game(map=HOME, tile=START, facing="up", party=[("rockitten", 5)] if lost else [("rockitten", 100), ("nut", 100)], items={"tuxeball": 5}, variables={})  # fmt: skip
g.action("set_teleport_faint", "player", "spyder_candy_center.tmx", 6, 7)
g.wait_free()
STORY = ("dragonscavebenden2", "dragonscavedrokoro", "dragonscavemal", "battle_last_result")


def beaten(*slugs: str) -> None:
    for slug in slugs:
        g.action("set_battle", "player", "won", slug)


def who() -> list:
    return [(n["slug"].rsplit("_", 1)[1], n["x"], n["y"], n["facing"]) for n in g.npcs()]


def story() -> dict:
    return {k: g.variables()[k] for k in STORY if k in g.variables()}


def fight() -> None:
    """End the battle that is open: all foes with 1 HP, or the player's party if it is to be lost."""
    g.wait_turn()
    print("  battle", [(m["slug"], m["level"], m["hp"]) for m in g.combat()["enemy"]["party"]], [[t.slug for t in m.moves.get_moves()] for m in g.client.combat_session.players[1].monsters])
    for m in g.player.monsters if lost else g.client.combat_session.players[1].monsters:
        m.current_hp = 1
    money = g.state()["money"]
    print("  ends", g.play_battle(200), "money", g.state()["money"] - money)


if args[0] == "benden":
    # By sight, with a wounded party, then the scene that follows the win.
    g.teleport(HOME, (5, 16), "up")
    g.wait_free()
    g.player.monsters[1].current_hp = 7
    g.walk_one("u")
    print("before", g.read_dialogs(shot="benden"))
    fight()
    if "ray" in args:
        beaten("spyder_dragonscave_ray")
    follow(g, "benden-scene", 90)
    if g.combat() is not None:
        print("a battle in the scene:", g.map, g.tile, story())
        fight()
        follow(g, "benden-ray", 60)
    print("then", g.map, g.tile, story(), "hp", [(m.current_hp, m.hp) for m in g.player.monsters], g.busy_events())
    print("who", who())
    g.shot("inner", full=True)
    if g.map == HOME:
        ways = lambda: {name: g.find_path(tiles) for name, tiles in {"out": [(12, 39)], "Drokoro": [(12, 5), (13, 5), (14, 5), (15, 5)], "Mal": [(11, 9)], "nurse": [(17, 13)]}.items()}
        print("ways", ways())
        for _ in range(3):
            for key in "udlr":
                g.walk_one(key) if g.is_free() else None
        print("after some steps", g.tile, ways(), who()[5:])
        for slug in ("spyder_dragonscave_benden", "spyder_dragonscave_ray"):
            npc = next(n for n in g.npcs() if n["slug"] == slug)
            for tile, facing in (((npc["x"], npc["y"] + 1), "up"), ((npc["x"] - 1, npc["y"]), "right"), ((npc["x"] + 1, npc["y"]), "left")):
                if g.find_path([tile]) is not None:
                    g.walk_to(*tile)
                    g.turn(facing)
                    g.press("a", after=30)
                    print("talk to", slug, "from", tile, g.read_dialogs())
        if "reload" in args:
            g.action("save_game", 1)
            g.step(30)
            g.press("a", after=30)
            g.action("load_game", 1)
            g.step(200)
            g.player = g.session.player
            g.wait_free()
            print("saved and loaded", g.map, g.tile, who()[5:], ways())
        if "back" in args:
            # Out of the cave and in again.
            beaten("spyder_dragonscave_tomas", "spyder_dragonscave_griffin", "spyder_dragonscave_daenny")
            g.walk_to(12, 38)
            g.walk_one("d")
            g.step(150)
            g.wait_free()
            print("outside", g.map, g.tile, g.player.facing.value)
            g.walk_one("u")
            g.step(150)
            g.wait_free()
            print("inside", g.map, g.tile, who()[5:], ways())
elif args[0] == "sight":
    # sight <slug> <x> <y> <key> [lost]: walk onto the tile from which this trainer sees, once more afterwards.
    if args[1] in ("mal", "lucille", "ray", "tru"):
        beaten("spyder_dragonscave_benden")
        g.set_variables({"dragonscavebenden2": "yes"})
        g.teleport(HOME, (5, 16), "up")
        g.wait_free()
    x, y, key = int(args[2]), int(args[3]), args[4]
    dx, dy = {"u": (0, 1), "d": (0, -1), "l": (1, 0), "r": (-1, 0)}[key]
    g.teleport(HOME, (x + dx, y + dy), {"u": "up", "d": "down", "l": "left", "r": "right"}[key])
    g.wait_free()
    g.walk_one(key)
    print("on", g.tile, "says", g.read_dialogs())
    fight()
    print("after", follow(g, f"{args[1]}-after"), g.map, g.tile, story(), who()[5:])
elif args[0] == "inner":
    # Who can't be avoided behind Benden: from (17,11) to Drokoro, without the tiles of one trainer each.
    beaten("spyder_dragonscave_benden")
    g.set_variables({"dragonscavebenden2": "yes"})
    g.teleport(HOME, (16, 13), "right")
    g.wait_free()
    sights = {"ray": [(17, 11), (18, 11)], "mal": [(11, 9), (11, 10)], "lucille": [(4, 7), (5, 7)], "tru": [(10, 4)]}
    for name, tiles in sights.items():
        print("without", name, g.find_path([(12, 5), (13, 5), (14, 5), (15, 5)], avoid=tiles))
elif args[0] == "to-drokoro":
    # Everything between the nurse and Drokoro, on foot, with a win over Tru before.
    from tour import through

    beaten("spyder_dragonscave_benden", "spyder_nimrod_tru")
    g.set_variables({"dragonscavebenden2": "yes"})
    g.teleport(HOME, (16, 13), "right")
    g.wait_free()
    through(g, (13, 5))
elif args[0] == "grass":
    from floor import grass

    if "after" in args:
        beaten("spyder_dragonscave_benden")
        g.set_variables({"dragonscavebenden2": "yes"})
    g.teleport(HOME, (13, 28), "right")
    grass(g, "rl", 600)
elif args[0] == "tru":
    # tru <wins at Nimrod> [lost]
    for _ in range(int(args[1])):
        beaten("spyder_nimrod_tru")
    beaten("spyder_dragonscave_benden", "spyder_dragonscave_ray")
    g.set_variables({"dragonscavebenden2": "yes", "dragonscavemal": "yes"})
    g.teleport(HOME, (11, 4), "left")
    g.wait_free()
    print("who", who())
    g.key("left", True)
    g.step(20)
    g.key("left", False)
    g.step(60)
    print("on", g.tile, g.busy_events(), "says", g.dialog())
    if g.dialog() is not None:
        g.read_dialogs(shot="tru")
    if g.combat() is not None:
        fight()
        print("after", follow(g, "tru-after"), g.map, g.tile, story(), "who", who())
    if g.is_free() and g.map == HOME:
        try:
            g.talk("spyder_nimrod_tru")
            print("talk", g.read_dialogs())
        except Exception as error:
            print("talk:", str(error)[:150])
        g.teleport(HOME, (11, 4), "left")
        g.wait_free()
        g.walk_one("l")
        g.step(60)
        print("again", g.tile, g.dialog(), g.combat(), who())
elif args[0] == "drokoro":
    # drokoro <won|lost|run|caught> : and the way to the tunnel
    beaten("spyder_dragonscave_benden", "spyder_dragonscave_ray")
    g.set_variables({"dragonscavebenden2": "yes", "dragonscavemal": "yes"})
    g.teleport(HOME, (13, 6), "up")
    g.wait_free()
    g.walk_to(*next(t for t in [(13, 5), (14, 5), (15, 5), (12, 5)] if g.find_path([t]) is not None))
    g.turn("up")
    g.shot("drokoro", full=True)
    print("at", g.tile, "who", who(), "the way to the tunnel", g.find_path([(16, 2)]))
    g.press("a", after=30)
    print("says", g.read_dialogs(shot="drokoro"))
    if args[1] in ("won", "lost"):
        fight()
    elif args[1] == "caught":
        g.wait_turn()
        for m in g.client.combat_session.players[1].monsters:
            m.current_hp, m.catch_rate = 1, 255
        print("  caught", g.use_item("tuxeball"))
        g.step(600)
    else:
        g.wait_turn()
        g.choose("run")
        g.wait_until(lambda: g.combat() is None, "the end of the battle", 60)
    print("then", follow(g, f"drokoro-{args[1]}"), g.map, g.tile, story(), [(m.slug, m.level) for m in g.player.monsters])
    if g.map == HOME:
        print("who", who(), "the way to the tunnel", g.find_path([(16, 2)]))
        g.shot("drokoro-gone", full=True)
        g.walk_to(16, 2)
        g.walk_one("u")
        g.step(120)
        print("up", g.map, g.tile, g.player.facing.value, who())
        g.wait_free()
        g.shot("tunnel", full=True)
elif not main(g, START, [(5, 15), (17, 13), (13, 5), (16, 2)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
