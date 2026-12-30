"""One Game per process: capture.py few | many | party-full | two | boxes | drop-off | last | full"""

import sys

from driver import Game
from screens import keys, look, where

part = sys.argv[1]
SIX = [("rockitten", 5), ("budaye", 12), ("lambert", 20), ("nut", 7), ("agnite", 9), ("tweesher", 3)]
g = Game(
    map="spyder_bedroom",
    tile=(4, 4),
    scale=5,
    party=SIX if part == "party-full" else SIX[:3] if part in ("drop-off", "last") else SIX[:2],
)
me = g.player
boxes = me.monster_boxes


def pc(option: str) -> None:
    g.run_event("access_pc player")
    g.step(30)
    g.choose(option)
    g.step(30)


def store(slug: str, level: int = 5, box: str = "Kennel", name: str | None = None) -> None:
    from tuxemon.monster.monster import Monster

    monster = Monster.spawn_base(slug, level)
    if name:
        monster.name = name
    boxes.add_monster(box, monster)


def stock() -> str:
    party = [m.name for m in me.monsters]
    return f"party {party} boxes { {k: [m.name for m in v] for k, v in boxes.monster_boxes.items()} }"


if part == "few":
    store("tweesher", 7)
    store("nut", 9)
    store("agnite", 11)
    boxes.get_monsters("Kennel")[1].current_hp = 0
    boxes.get_monsters("Kennel")[0].current_hp = 20
    pc("pick up tuxemon")
    look(g, "boxes-one", places=True)
    keys(g, "down", "up", "b")
    print("after cancel:", where(g))
    pc("pick up tuxemon")
    keys(g, "a")
    look(g, "few", places=True)
    g.shot("few-full", full=True)
    keys(g, "down", "down", "down", "up", "right", "right", "right", "left")
    keys(g, "a")
    look(g, "few-menu")
    keys(g, "down", "down", "b")
    print("on the name:")
    keys(g, "down", "a")
    look(g, "few-name-menu")
    for option in ("info", "tech"):
        g.choose(option)
        print(option, "->", where(g))
        keys(g, "right", "b", "a")
    keys(g, "b", "up", "a")
    g.choose("release")
    look(g, "few-release")
    keys(g, "b")
    print("cancel:", stock(), where(g))
    if g.menu()["state"] == "ChoiceState":
        g.choose("release")
    else:
        keys(g, "a")
        g.choose("release")
    g.choose("yes")
    print("released:", g.dialog(), stock())
    keys(g, "b", "a")
    pc("pick up tuxemon")
    keys(g, "a", "a")
    g.choose("pick")
    look(g, "picked")
    print("picked:", g.dialog(), stock())
    keys(g, "a")

if part == "many":
    names = ["W" * 15, None, "Pantherafira"]
    for i in range(30):
        store(("rockitten", "ampystoma", "pantherafira")[i % 3], 100 if i < 3 else 5, name=names[i] if i < 3 else None)
    pc("pick up tuxemon")
    look(g, "boxes-full")
    keys(g, "a")
    look(g, "many", check=False)
    g.shot("many-full", full=True)
    keys(g, *["down"] * 32)
    look(g, "many-lower", check=False)
    keys(g, "right", "up", "b")

if part == "party-full":
    store("tweesher", 7)
    pc("pick up tuxemon")
    keys(g, "a", "a")
    look(g, "party-full")
    keys(g, "b", "b")

if part == "two":
    # As in the campaign with an ill monster: the shelter and one more box.
    g.action("create_kennel", "player", "Second")
    for slug in ("tweesher", "nut", "agnite"):
        store(slug)
    pc("pick up tuxemon")
    look(g, "two", places=True)
    g.highlight("shelter: 3/30")
    keys(g, "a", "a")
    look(g, "two-menu", shot=False)
    g.choose("move")
    look(g, "two-moved")
    print("moved:", stock())
    keys(g, "a")
    try:
        g.choose("move")
        print("the same again:", where(g), stock())
    except Exception as error:
        print("the same again:", repr(error))

if part == "boxes":
    g.action("create_kennel", "player", "Second", "false", 3)
    g.action("create_kennel", "player", "Third")
    g.action("create_kennel", "player", "Secret", "true")
    for slug in ("tweesher", "nut"):
        store(slug)
    store("lambert", box="Secret")
    pc("pick up tuxemon")
    look(g, "boxes-more", places=True)
    print("all boxes:", boxes.get_box_ids("monster"))
    g.choose("second: 0/30")
    look(g, "box-empty")
    print(g.dialog())
    keys(g, "b", "a")
    g.highlight("shelter: 2/30")
    keys(g, "a", "a")
    g.choose("move")
    look(g, "move-to")
    keys(g, "b")
    g.choose("move")
    g.choose("second")
    print("moved:", where(g), stock())
    for i in range(3):
        store("nut", box="Second")
    print("three more in a box for three:", stock())
    pc("pick up tuxemon")
    look(g, "boxes-over", shot=False)
    g.highlight("shelter: 1/30")
    keys(g, "a", "a")
    g.choose("move")
    print("a box over its limit is offered:", g.menu()["options"])

if part == "drop-off":
    g.action("create_kennel", "player", "quarantine")
    me.monsters[1].current_hp = 0
    pc("drop off tuxemon")
    look(g, "drop-off-boxes")
    keys(g, "a")
    look(g, "drop-off")
    keys(g, "down", "down", "up", "a")
    print(where(g), stock())
    pc("drop off tuxemon")
    keys(g, "a", "b")
    print("cancel:", where(g), stock())
    print("a monster with an item and little health:")
    me.monsters[0].current_hp = 5
    from tuxemon.item.item import Item

    me.monsters[0].equip_item(Item.create("feather"))
    pc("drop off tuxemon")
    keys(g, "a", "a")
    kept = boxes.get_monsters("Kennel")[-1]
    print(kept.name, kept.current_hp, kept.held_item and kept.held_item.slug, stock())
    g.run_event("access_pc player")
    g.step(30)
    print("one left:", g.menu()["options"])

if part == "last":
    me.monsters[1].current_hp = 0
    me.monsters[2].current_hp = 0
    pc("drop off tuxemon")
    keys(g, "a")
    look(g, "last")
    keys(g, "down", "down", "a")
    print(stock())
    pc("pick up tuxemon")
    print("the last that can fight and one fainted:", [(m.name, m.current_hp) for m in me.monsters])

if part == "full":
    for i in range(30):
        store("nut")
    pc("drop off tuxemon")
    look(g, "kennel-full", shot=False)
    keys(g, "a")
    look(g, "kennel-full")
    print(g.dialog())
    keys(g, "a", "b")

print("errors", sorted(set(g.errors)))
