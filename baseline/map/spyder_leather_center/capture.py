"""capture.py room|hurt <money>|loss: the cathedral of Leather Town. See BASELINE.md."""

import sys

from driver import Game
from room import map_picture, report_doors, report_presses
from timeline import follow

which = sys.argv[1]
TOWN, CENTER = "spyder_leather_town", "spyder_leather_center"
g = Game(map=TOWN, tile=(23, 11), facing="up", party=[("rockitten", 5), ("nut", 5)],
         money=int(sys.argv[2]) if which == "hurt" else 500)
g.wait_free()
g.action("set_teleport_faint", "player", "spyder_cotton_cafe.tmx", 1, 10)
if which == "hurt":
    g.player.monsters[0].current_hp -= 20
    g.player.monsters[1].current_hp = 0
    g.press("menu", after=30)  # The price is counted only while a menu is open.
    g.press("b", after=30)


def show(what: str) -> None:
    bills = {k: vars(b) for k, b in g.player.money_controller.money_manager.bills.items()}
    print(what, g.map, g.tile, g.player.facing.value, "hp", [(m["hp"], m["max_hp"]) for m in g.party()], "money",
          g.state()["money"], "bills", bills, "faint point", vars(g.player.teleport_faint))


show("outside")
g.walk_one("u")
g.walk_one("u")
g.wait_until(lambda: g.map == CENTER, "the door", 10)
g.wait_free()
show("inside")
print("music", g.state()["music"], "npcs", g.npcs())
if which == "room":
    map_picture(g, "map")
    for name, tile in (("sign", (1, 3)), ("computer", (10, 4))):
        g.walk_to(*tile)
        g.turn("up")
        g.press("a", after=20)
        print(name, g.menu(), g.read_dialogs(shot=name))
        if g.menu():
            g.shot(name)
            g.choose("log off")
        g.wait_free()
    report_presses(g)
    report_doors(g)
if which == "hurt":
    g.walk_to(5, 6)
    g.turn("up")
    g.press("a")
    print(g.read_dialogs(shot=f"hurt-{sys.argv[2]}-ask"), g.menu())
    g.choose("yes")
    follow(g, f"hurt-{sys.argv[2]}")
    show("healed")
    print("npcs", g.npcs())
if which == "loss":
    g.walk_to(6, 9)
    g.walk_one("d")
    g.wait_until(lambda: g.map == TOWN, "the door", 10)
    g.wait_free()
    show("out again")
    g.start_wild("aardorn", 40)
    print(g.play_battle())
    g.step(240)
    g.wait_free(60)
    show("wakes")
    g.shot("wakes")
    g.walk_to(5, 6)
    g.turn("up")
    g.press("a")
    print(g.read_dialogs(), g.menu())
    while g.menu():  # The second arrival has doubled the nurse's events.
        g.step(20)
        g.choose("yes")
        follow(g)
        show("after a yes")
    g.walk_to(6, 9)
    g.walk_one("d")
    g.step(240)
    g.wait_free(60)
    show("out")
print("errors", g.errors)
