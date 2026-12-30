"""One Game per process: capture.py use | many | long-name | full-bag"""

import sys

from driver import Game
from screens import keys, look, where

part = sys.argv[1]
KINDS = [
    "tuxeball", "potion", "revive", "restoration", "cureall", "tea", "book_wishes", "boost_ranged", "tm_blossom",
    "miaow_milk", "super_potion", "imperial_potion", "sledgehammer", "fishing_rod", "feather", "toy_bear", "flute",
    "marble", "horseshoe", "antidote_grapes", "tm_water", "tm_metal", "tm_earth", "boost_melee", "boost_speed",
    "boost_dodge", "boost_armour", "xp_feeder", "xp_transmitter", "open_hand", "die", "cure_festering",
]  # fmt: skip
g = Game(
    map="spyder_bedroom",
    tile=(4, 4),
    scale=5,
    items={"potion": 12, "tea": 1, "tuxeball": 3} if part == "use" else dict.fromkeys(KINDS[:30], 1) if part == "full-bag" else {"potion": 1},
)  # fmt: skip
me = g.player


def pc(option: str) -> None:
    g.run_event("access_pc player")
    g.step(30)
    g.choose(option)
    g.step(30)


def store(slug: str, count: int) -> None:
    from tuxemon.item.item import Item

    item = Item.create(slug)
    item.set_quantity(count)
    me.item_boxes.add_item("Locker", item)


def stock() -> str:
    return f"bag {g.items()} locker { {i.slug: i.quantity for i in me.item_boxes.get_items('Locker')} }"


if part == "use":
    pc("drop off item")
    look(g, "locker-empty", places=True)
    keys(g, "a")
    look(g, "bag")
    g.choose("potion")
    look(g, "how-many")
    g.shot("how-many-full", full=True)
    keys(g, "left", "right", "right", "up", "down", "b")
    print("cancel:", stock())
    if g.menu() and g.menu()["state"] == "ItemDropOff":
        g.choose("potion")
    else:
        pc("drop off item")
        keys(g, "a")
        g.choose("potion")
    keys(g, *["right"] * 12)
    print("the most is", g.client.current_state.current_value)
    keys(g, "left", "a")
    print("eleven of twelve:", where(g), stock())
    pc("drop off item")
    keys(g, "a")
    g.choose("potion")
    keys(g, "a")
    print("the last one:", where(g), stock())
    pc("drop off item")
    keys(g, "a")
    g.choose("tea")
    keys(g, "a")
    print(where(g), stock())
    g.run_event("access_pc player")
    g.step(30)
    print("one kind in the bag:", g.menu()["options"])
    g.choose("pick up item")
    look(g, "locker", places=True)
    keys(g, "a")
    look(g, "items", places=True)
    keys(g, "down", "a", "up", "right", "a")
    look(g, "item-menu")
    g.choose("take")
    keys(g, "right")
    look(g, "take")
    keys(g, "a")
    look(g, "taken")
    print("took:", g.dialog(), stock())
    keys(g, "b", "a")
    pc("pick up item")
    keys(g, "a", "a")
    g.choose("disband")
    keys(g, "a")
    print("disband:", g.dialog(), stock())
    keys(g, "a")

if part == "many":
    for kind in KINDS:
        if not kind.startswith("tm_"):
            store(kind, 99)
    pc("pick up item")
    look(g, "locker-many", places=True)
    keys(g, "a")
    look(g, "items-many", check=False)
    g.shot("items-many-full", full=True)
    keys(g, *["down"] * 18)
    look(g, "items-many-lower", check=False)
    keys(g, "b")

if part == "long-name":
    from tuxemon.item.item import Item

    store("potion", 1)
    store("tm_blossom", 1)
    pc("pick up item")
    keys(g, "a")
    print(Item.create("tm_blossom").name, "->", where(g))
    keys(g, "b")
    me.item_boxes.get_items("Locker").pop()
    store("tm_water", 1)
    pc("pick up item")
    keys(g, "a", "a")
    look(g, "long-name")
    print(Item.create("tm_water").name, "->", where(g))
    keys(g, "b")
    print("Names too long for the locker, with x1:")
    from tuxemon.locale.locale import T
    from pathlib import Path

    slugs = sorted(p.stem for p in Path("mods/tuxemon/db/item").glob("*.yaml"))
    print([T.translate(s) for s in slugs if len(T.translate(s)) + 3 > 21])

if part == "full-bag":
    store("cure_festering", 2)
    store("die", 1)
    print("kinds in the bag:", len(g.items()))
    pc("pick up item")
    look(g, "bag-full")
    print(g.dialog())
    keys(g, "a", "a")
    g.action("add_item", "die", 1)
    print("kinds in the bag:", len(g.items()))
    g.choose("pick up item")
    print("with one more:", g.dialog())

print("errors", sorted(set(g.errors)))
