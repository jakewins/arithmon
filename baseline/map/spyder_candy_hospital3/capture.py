"""capture.py <mode> [args]: the hospital's third floor. screen; cure <won|lost> [up|down|side|leave|block]; the modes of baseline/tools/tour.py, with the word item for the aardant. See BASELINE.md."""

import signal
import sys

from driver import Game
from floor import calm
from timeline import follow, look
from tour import main

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
args = sys.argv[1:]
item = "item" in args or args[0] == "cure"
args = [a for a in args if a != "item"]
HOME, START = "spyder_candy_hospital3", (5, 17)
g = Game(map=HOME, tile=START, facing="up", party=[("rockitten", 5)] if "lost" in args else [("rockitten", 100), ("nut", 100)], items={"aardant": 1} if item else {}, variables={"billie_choice": "budaye"}, money=500)  # fmt: skip
g.action("set_teleport_faint", "player", "spyder_candy_center.tmx", 6, 7)
g.wait_free()


def screen() -> None:
    """Up to the screen on both columns, without the aardant, then with it, and back out again."""
    for x in (5, 6):
        g.teleport(HOME, (x, 17), "up")
        g.wait_free()
        g.key("up", True)
        g.step(60)
        g.key("up", False)
        print("without", x, [n for n in g.npcs() if n["slug"] == "spyder_screen"], follow(g, f"without-{x}"), "at", g.tile, g.player.facing.value)
    g.shot("screen", full=True)
    g.action("add_item", "aardant")
    g.step(120)
    print("got it here:", [n for n in g.npcs() if n["slug"] == "spyder_screen"], "way", g.find_path([(5, 13)]))
    g.teleport("spyder_candy_hospital2", (17, 3), "up")
    g.wait_free()
    g.walk("uu")
    g.wait_free()
    print("in again", g.map, g.tile, [n["slug"] for n in g.npcs()], "way", g.find_path([(5, 13)]))
    for x in (5, 6):
        g.teleport(HOME, (x, 16), "up")
        g.wait_free()
        g.walk_one("u")
        print("with", x, follow(g, f"with-{x}"), "at", g.tile, g.player.facing.value)
        g.shot(f"open-{x}", full=True)
        g.walk_one("d")
        print("  back down:", follow(g), "at", g.tile, g.player.facing.value)
        g.walk_one("d")
        g.wait_free()
        print("  once more down:", follow(g), "at", g.tile, g.player.facing.value)


def cure(how: str, side: str) -> None:
    """The cure and Billie."""
    tile, facing = {"up": ((5, 7), "up"), "down": ((5, 5), "down"), "side": ((4, 6), "right")}.get(side, ((5, 7), "up"))
    g.teleport(HOME, tile, facing)
    g.wait_free()
    for m in g.player.monsters:
        m.plague.infect("spyderbite")
    g.press("a", after=30)
    g.shot(f"cure-{side}-0")
    print("says", g.dialog(), g.variables().get("hospitalcure"))
    seen, walks = None, 0
    for _ in range(60 * 60):
        g.step()
        if g.combat() is not None:
            break
        now = next(((n["x"], n["y"], n["facing"]) for n in g.npcs() if n["slug"] == "spyder_billie"), None)
        if now != seen:
            seen = now
            print("  billie", now, "player", g.tile, "frame", g.frame, "cure", g.variables().get("hospitalcure"))
        if g.dialog() is not None:
            g.finish_text()
            print("  says", repr(g.dialog()))
            walks += 1
            g.shot(f"cure-{side}-{walks}")
            g.press("a", after=20)
        elif side == "leave" and seen and g.is_free():
            g.key("down", True)
        elif side == "block" and seen and g.is_free() and g.tile == (5, 7):
            g.walk_one("d")
    g.key("down", False)
    if g.combat() is None:
        print("no battle", look(g))
        return
    g.wait_turn()
    g.shot("battle")
    print("battle", [(m["slug"], m["level"], m["hp"], m["gender"] if "gender" in m else "") for m in g.combat()["enemy"]["party"]], [[t.slug for t in m.moves.get_moves()] for m in g.client.combat_session.players[1].monsters])
    if how == "won":
        for m in g.client.combat_session.players[1].monsters:
            m.current_hp = 1
    money = g.state()["money"]
    print("ends", g.play_battle(200), "money", money, "->", g.state()["money"], [(m.slug, m.level, m.current_hp, [v.value for v in m.plague.current_plagues.values()]) for m in g.player.monsters])
    print("after", follow(g, f"after-{how}"), g.map, g.tile, [(n["slug"], n["x"], n["y"], n["facing"]) for n in g.npcs()])
    print("sick", [[v.value for v in m.plague.current_plagues.values()] for m in g.player.monsters], "cure", g.variables().get("hospitalcure"), "outcome", g.variables().get("battle_last_result"), "free", g.is_free())
    if g.map != HOME:
        for m in g.player.monsters:
            m.current_hp = m.hp
        g.step(120)
        g.walk_to(13, 5)
        g.turn("up")
        g.press("a", after=20)
        g.wait_menu()
        g.choose(g.menu()["options"][1])
        g.step(200)
        print("lift", g.map, g.tile, "in transition", g.session.world.transition_manager.in_transition, g.brief())
        g.teleport(HOME, (5, 9), "up")
        g.step(180)
        print("back", g.map, [(n["slug"], n["x"], n["y"]) for n in g.npcs()])
        g.walk_to(5, 7)
        g.turn("up")
        g.press("a", after=40)
        print("the table again:", g.dialog(), g.combat())
        return
    g.shot("billie-stays", full=True)
    print("way out", g.find_path([(5, 18)]))
    try:
        g.talk("spyder_billie")
        print("talk to billie", g.read_dialogs())
    except Exception as error:
        print("talk:", str(error)[:120])
    g.wait_free()
    g.walk_to(5, 18)
    g.wait_free()
    print("out", g.map, g.tile)
    g.teleport(HOME, (5, 7), "up")
    g.wait_free()
    g.press("a", after=40)
    print("in again", [n["slug"] for n in g.npcs()], "the table:", g.dialog())


if args[0] == "screen":
    screen()
elif args[0] == "cure":
    cure(args[1], args[2] if len(args) > 2 else "up")
elif not main(g, START, [(5, 7)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
