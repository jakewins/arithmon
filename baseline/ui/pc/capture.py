"""One Game per process: capture.py grow | full"""

import sys

from driver import Game
from screens import keys, look, where

part = sys.argv[1]
g = Game(
    map="spyder_bedroom",
    tile=(4, 4),
    scale=5,
    party=[] if part == "grow" else [("rockitten", 5), ("budaye", 5)],
)
boxes = g.player.monster_boxes


def pc() -> list[str]:
    g.run_event("access_pc player")
    g.step(30)
    return g.menu()["options"]


if part == "grow":
    print("nothing", pc())
    look(g, "nothing", places=True)
    keys(g, "b", "menu", "up", "down", "left", "right")
    g.choose("log off")
    print(where(g), "boxes:", boxes.get_box_ids("monster"), g.player.item_boxes.get_box_ids("item"))
    for what, action in (
        ("one monster", ("add_monster", "rockitten", 5)),
        ("two monsters", ("add_monster", "budaye", 5)),
        ("one item", ("add_item", "potion", 5)),
        ("two kinds of item", ("add_item", "tuxeball", 5)),
        ("a monster in storage", ("store_monster",)),
    ):
        if action[0] == "store_monster":
            boxes.add_monster("Kennel", g.player.monsters[1])
        else:
            g.action(*action)
        print(what, pc())
        g.choose("log off")

if part == "full":
    from tuxemon.item.item import Item

    g.action("add_monster", "nut", 5)
    g.player.party.transfer_monster_to_box(g.player.monsters[2], "Kennel")
    g.action("add_item", "potion", 5)
    g.action("add_item", "tuxeball", 5)
    g.player.item_boxes.add_item("Locker", Item.create("tea"))
    pc()
    look(g, "full", places=True)
    keys(g, *["down"] * 6, "up")
    for option in ("pick up tuxemon", "drop off tuxemon", "pick up item", "drop off item"):
        g.choose(option)
        print(option, "->", where(g))
        keys(g, "b")
        if not g.menu():
            pc()
    g.choose("multiplayer")
    look(g, "multiplayer")
    keys(g, "b", "a", "a")
    g.step(30)
    print(where(g))

print("errors", g.errors)
