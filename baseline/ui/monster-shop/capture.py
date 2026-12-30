"""One Game per process: capture.py buy | side | poor | full-party"""

import sys

from driver import Game
from screens import keys, look

part = sys.argv[1]
g = Game(
    map="spyder_flower_petshop",
    tile=(9, 4) if part == "side" else (7, 6),
    facing="left" if part == "side" else "up",
    scale=5,
    money=300 if part == "poor" else 1200 if part == "buy" else 5000,
    party=[("rockitten", 5)] * (6 if part == "full-party" else 1),
)
me = g.player


def open_shop() -> None:
    g.press("a")
    print("says:", g.read_dialogs(), [n for n in g.npcs() if "titus" in n["slug"]])
    g.step(30)


def result() -> None:
    boxes = me.monster_boxes.monster_boxes
    print(f"  = money {me.money_controller.money_manager.get_money()} party {[(m.name, m.level) for m in me.monsters]}")
    print("    boxes", {k: [(m.name, m.level) for m in v] for k, v in boxes.items()})
    print("    stock", {k: v.quantity for k, v in g.client.shop_manager.get_stock_data().items()})
    print("    acquired", me.monsters[-1].acquisition, "hp", me.monsters[-1].current_hp, me.monsters[-1].hp)
    print("    tuxepedia", {k: str(v.status) for k, v in me.tuxepedia.data.entries.items()})


open_shop()
if part == "side":
    look(g, "side", shot=False)

if part == "buy":
    look(g, "buy", shot=False)
    g.shot("buy-full", full=True)
    keys(g, "down", "down", "down", "down", "down", "up")
    look(g, "buy-last", shot=False)
    keys(g, "a", "right", "right")
    look(g, "amount", shot=False, places=True)
    result()
    keys(g, "b", "a", "a")
    result()
    look(g, "bought", shot=False)
    keys(g, "a", "a")
    result()
    print("no money for a third:")
    keys(g, "a")
    look(g, "third", shot=False, places=True)
    keys(g, "a")
    result()
    keys(g, "b")
    print("free:", g.is_free())
    g.teleport("spyder_flower_city", (10, 28))
    g.teleport("spyder_flower_petshop", (7, 6), "up")
    g.step(30)
    print("after leaving and coming back:")
    open_shop()
    print(g.menu())

if part == "poor":
    keys(g, "a")
    look(g, "poor", shot=False, places=True)
    keys(g, "a")
    result()

if part == "full-party":
    keys(g, "a", "a")
    result()
    print("dialog:", g.dialog())
    look(g, "full-party", shot=False)
    keys(g, "a", "a", "a", "a", "a", "a", "a", "a")
    result()
    print("menu:", g.menu())
    g.shot("sold-out")
    keys(g, "a")
    keys(g, "b")
    print("free:", g.is_free())
    g.press("a")
    for _ in range(4):
        g.step(30)
        if g.dialog():
            print("says:", g.dialog())
            g.finish_text()
            g.press("a")
    print("empty shop:", g.client.current_state.name, g.menu())
    g.shot("empty")
    keys(g, "b")

print("errors", sorted(set(g.errors)))
