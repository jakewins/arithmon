"""One Game per process: capture.py one | six | move | sort | release | last | items"""

import sys

from driver import Game
from screens import keys, look, where

part = sys.argv[1]
SIX = [("rockitten", 5), ("budaye", 12), ("lambert", 20), ("nut", 7), ("agnite", 9), ("tweesher", 3)]
party = {"one": SIX[:1], "release": SIX[:3], "last": SIX[:2], "items": SIX[:3]}.get(part, SIX)
items = {"feather": 1, "toy_bear": 1, "potion": 1} if part == "items" else {}
g = Game(scale=5, party=party, items=items)
mine = g.player.monsters


def order() -> list[str]:
    return [m.name for m in g.player.monsters]


def held() -> tuple[list[str | None], dict[str, int]]:
    return [m.held_item and m.held_item.slug for m in mine], g.items()


def states() -> list[str]:
    return [s.name for s in g.client.active_states][:-2]


g.press("menu")

if part == "one":
    g.choose("tuxemon")
    look(g, "one")
    keys(g, "down", "up", "left", "right", "a")
    look(g, "one-menu")
    keys(g, "down", "down", "up", "b", "b", "b")

if part == "six":
    mine[1].current_hp = 0
    mine[2].current_hp = 30
    mine[0].name = "W" * 15
    mine[0].set_level(100, 5)
    mine[0].current_hp = mine[0].hp
    g.choose("tuxemon")
    look(g, "six")
    look(g, "six-full", full=True)
    keys(g, "down")
    look(g, "six-second")
    keys(g, *["down"] * 5, "up", "left", "right", "a")
    look(g, "six-menu")
    keys(g, *["down"] * 5, "left", "right")
    for option in ("info", "tech"):
        g.choose(option)
        print(option, "->", where(g), states())
        keys(g, "b", "a")

if part == "move":
    g.choose("tuxemon")
    keys(g, "a")
    g.choose("move")
    print(order())
    look(g, "move")
    for button in ("down", "down", "a"):
        keys(g, button)
        print("   ", order())
    look(g, "moved", shot=False)
    print("cancel in the middle of a move:")
    keys(g, "a")
    g.choose("move")
    for button in ("down", "b"):
        keys(g, button)
        print("   ", order())
    print("open it again, and only look:")
    g.choose("tuxemon")
    for button in ("down", "down", "a", "a"):
        keys(g, button)
        print("   ", order())
    keys(g, "b", "b")
    print("in and out of a save:")
    g.action("save_game", 1)
    g.action("load_game", 1)
    g.step(120)
    print("   ", [m.name for m in g.session.player.monsters])

if part == "sort":
    mine[1].current_hp = 0
    mine[2].current_hp = 30
    g.choose("tuxemon")
    keys(g, "a")
    g.choose("sort")
    look(g, "sort")
    for option in ("level", "hit points", "name", "id"):
        g.choose(option)
        print(option, [(m.name, m.level, round(m.hp_ratio, 2), m.txmn_id) for m in mine], states())
    keys(g, "b", "b", "b")

if part == "release":
    g.choose("tuxemon")
    keys(g, "a")
    g.choose("release")
    look(g, "release")
    print(g.dialog())
    keys(g, "b", "a")
    print("no:", order())
    keys(g, "up", "a")
    g.choose("release")
    g.choose("yes")
    look(g, "released")
    print(g.dialog())
    keys(g, "b", "a")
    print("yes:", order())

if part == "last":
    # Only the first can fight. Upstream lets the player release it.
    mine[1].current_hp = 0
    g.action("set_teleport_faint", "player", "spyder_bedroom.tmx", 6, 5)
    g.choose("tuxemon")
    keys(g, "a")
    g.choose("release")
    g.choose("yes")
    keys(g, "a", "b", "b")
    print("left:", [(m.name, m.current_hp) for m in g.player.monsters])
    g.step(300)
    print(g.brief())
    if g.dialog():
        print(g.read_dialogs())
    print([(m.name, m.current_hp) for m in g.player.monsters])
    g.press("menu")
    print(where(g))

if part == "items":
    g.choose("tuxemon")
    keys(g, "a")
    look(g, "equip-menu")
    g.choose("equip")
    look(g, "equip")
    keys(g, "b", "a")
    g.choose("equip")
    keys(g, "a")
    print("equipped:", held())
    look(g, "held")
    keys(g, "a")
    look(g, "held-menu", shot=False)
    g.choose("equip")
    keys(g, "a")
    print("equipped another:", held())
    keys(g, "down", "a")
    look(g, "swap-menu")
    g.choose("swap item")
    look(g, "swap")
    keys(g, "b")
    keys(g, "a")
    g.choose("swap item")
    keys(g, "a")
    print("swapped:", held())
    keys(g, "a")
    g.choose("unequip")
    print("unequipped:", held(), where(g))
    keys(g, "a")
    g.choose("equip")
    keys(g, "a", "a")
    g.choose("release")
    g.choose("yes")
    keys(g, "a")
    print("released with an item:", held())

print("errors", len(g.errors), sorted(set(g.errors)))
