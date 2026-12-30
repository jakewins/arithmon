"""capture.py room | kernel | pc: the bedroom after the intro, and its computer."""

import sys

from driver import Game
from room import map_picture, report_doors, report_events, report_presses

which = sys.argv[1]
MAP = "spyder_bedroom"

if which == "room":
    g = Game(map=MAP, tile=(4, 4), party=[("rockitten", 5), ("budaye", 5)])
    map_picture(g, "map")
    print("music", g.state()["music"], "npcs", g.npcs())
    report_presses(g)

    from tuxemon.status.status import Status

    first, second = g.player.monsters
    first.current_hp, second.current_hp = 1, 0
    first.status.add_status(Status.create("poison", first))
    print("before bed", [(m["slug"], m["hp"], m["status"]) for m in g.party()], g.player.teleport_faint)
    g.walk_to(1, 3)
    g.turn("left")
    start = g.frame
    g.press("a", after=0)
    last = None
    while g.dialog() is None:
        g.step()
        now = g.is_free(), g.session.world.transition_manager.in_transition
        if now != last:
            print("  bed: frame", g.frame - start, "free, fading", now)
        if g.frame - start == 30:
            g.shot("bed-30")
        last = now
    print("  bed: text after", g.frame - start, "frames")
    print("  hp while the text is open", [m["hp"] for m in g.party()])
    print("bed", g.read_dialogs(shot="bed-text"))
    print("after bed", [(m["slug"], m["hp"], m["status"]) for m in g.party()], g.player.teleport_faint)
    print("bed again", (g.press("a"), g.read_dialogs())[1])
    g.teleport("spyder_route1", (13, 17))
    first.current_hp = second.current_hp = 0
    g.wait_until(lambda: g.map == MAP, "the way home")
    g.wait_free()
    g.step(60)
    print("fainted on Route 1 ->", g.map, g.tile, g.player.facing.value, [m["hp"] for m in g.party()], g.dialog())
    report_doors(g)
    report_events(g)
elif which == "kernel":
    g = Game(map=MAP, tile=(3, 2), facing="up", variables={"kernelquest": "yes"})
    g.press("a")
    print("computer", g.read_dialogs(shot="computer-kernel"))
    for value in ("done", None):
        g.set_variables({"kernelquest": value})
        g.press("a")
        g.step(30)
        print("kernelquest", value, g.menu())
        g.choose("log off")
else:
    g = Game(map=MAP, tile=(3, 2), facing="up", party=[], scale=5)

    def computer(what: str, shot: bool = False) -> None:
        g.wait_free()
        g.press("a")
        print("computer,", what, g.wait_menu())
        if shot:
            g.shot(f"computer-{what.split(',')[0].replace(' ', '-')}")

    computer("empty", shot=True)
    g.press("b")
    g.step(30)
    print("  after cancel", g.client.current_state.name)
    g.press("menu")
    g.step(30)
    print("  after menu", g.client.current_state.name)
    g.choose("multiplayer")
    print("  multiplayer", g.read_dialogs(), g.client.current_state.name)
    g.choose("log off")
    print("  log off", g.client.current_state.name, g.is_free())
    for slug in ("rockitten", "budaye"):
        g.action("add_monster", slug, 5)
        computer(f"{len(g.party())} monsters")
        g.choose("log off")
    g.action("add_item", "potion", 1)
    computer("one kind of item")
    g.choose("log off")
    g.action("add_item", "revive", 1)
    computer("two kinds of item", shot=True)
    g.choose("log off")
print("errors", g.errors)
