"""One Game per process: capture.py buy | sell | poor | stock | full-bag | many | hold | timber"""

import re
import sys
from pathlib import Path

from driver import Game
from screens import keys, look, where

part = sys.argv[1]
UPSTREAM = Path(__file__).resolve().parents[3] / "upstream"
KINDS = [
    "tuxeball", "potion", "revive", "restoration", "cureall", "tea", "book_wishes", "boost_ranged", "tm_blossom",
    "miaow_milk", "super_potion", "imperial_potion", "sledgehammer", "fishing_rod", "feather", "toy_bear", "flute",
    "marble", "horseshoe", "antidote_grapes", "tm_water", "tm_metal", "tm_earth", "boost_melee", "boost_speed",
    "boost_dodge", "boost_armour", "xp_feeder", "xp_transmitter", "open_hand",
]  # fmt: skip
TECH = part == "stock"
ITEM_FILES = sorted((UPSTREAM / "mods/tuxemon/db/item").glob("*.yaml"))
ALL_KINDS = [s for f in ITEM_FILES for s in re.findall(r"^slug: (\w+)", f.read_text(), re.M)]
BAGS = {
    "buy": {"potion": 1},
    "sell": {"potion": 3, "tea": 2, "sledgehammer": 1, "tuxeball_noble": 1, "miaow_milk": 1, "tm_blossom": 1},
    "stock": {},
    "full-bag": dict.fromkeys([k for k in ALL_KINDS if k != "revive"][:99], 1),
    "many": dict.fromkeys(KINDS, 2),
}
g = Game(
    map="spyder_timber_scoop" if part == "timber" else "spyder_cotton_scoop",
    tile=(3, 4) if TECH else (3, 6),
    facing="left",
    scale=5,
    money=30 if part == "poor" else 5000,
    items=BAGS.get(part, {"potion": 1}),
    variables={"visitcottonmart": "yes"},
)
me = g.player


def open_shop() -> None:
    g.press("a")
    print("says:", g.read_dialogs())
    g.step(30)


def stock() -> None:
    kept = {k: v.quantity for k, v in g.client.shop_manager.get_stock_data().items() if v.quantity != -1}
    locker = me.item_boxes.get_items("Locker") if me.item_boxes.has_box("Locker", "item") else []
    print(f"  = money {me.money_controller.money_manager.get_money()} bag {g.items() if len(g.items()) < 40 else len(g.items())}")
    print(f"    stock {kept} locker { {i.slug: i.quantity for i in locker} }")


open_shop()
if part == "buy":
    look(g, "choice", places=True)
    keys(g, "down", "up", "a")
    look(g, "buy", shot=False)
    g.shot("buy-full", full=True)
    keys(g, "down", "down", "down", "up")
    look(g, "buy-last", shot=False)
    keys(g, "down", "a")
    look(g, "amount", shot=False, places=True)
    g.shot("amount-full", full=True)
    keys(g, "left", "up", "down", "right", "right")
    look(g, "amount-3", shot=False)
    keys(g, "b")
    stock()
    print("again: the number starts at 1, and A buys at once")
    keys(g, "a", "right", "a")
    stock()
    look(g, "bought", shot=False)
    keys(g, "a", "a")
    stock()
    keys(g, "b", "b")
    print("free:", g.is_free())
    print("A pressed fast, twice in a row, on the list:")
    open_shop()
    keys(g, "a")
    before = me.money_controller.money_manager.get_money()
    keys(g, "a", "a", "a", "a", "a", "a", after=1)
    print("money spent by 6 fast presses:", before - me.money_controller.money_manager.get_money())

if part == "hold":
    keys(g, "a", "a")
    print("max", g.client.current_state.max_value)
    state = g.client.current_state
    g.key("right", True)
    seen = []
    for _ in range(60):
        g.step(1)
        seen.append(state.current_value)
    g.key("right", False)
    print("held for 60 frames:", seen)
    g.key("a", True)
    g.step(60)
    g.key("a", False)
    print("A held for 60 frames:", where(g))
    stock()

if part == "sell":
    keys(g, "down", "a")
    look(g, "sell", shot=False)
    g.shot("sell-full", full=True)
    keys(g, "down", "a", "right")
    look(g, "sell-amount", shot=False)
    keys(g, "right", "right", "right", "a")
    stock()
    look(g, "sold", shot=False)
    print("sell all that is left:")
    for _ in range(8):
        if g.client.current_state.name != "ShopItemSellMenuState" or not g.menu():
            break
        keys(g, "a", "right", "right", "right", "a")
        stock()
    look(g, "sold-all")
    keys(g, "a")
    keys(g, "b")
    look(g, "choice-after", shot=False)
    keys(g, "b")
    print("with nothing in the bag:")
    for slug in list(g.items()):
        g.action("add_item", slug, -g.items()[slug])
    print("bag", g.items())
    open_shop()
    look(g, "choice-empty-bag")

if part == "poor":
    keys(g, "a", "down")
    look(g, "poor", shot=False)
    keys(g, "a")
    look(g, "poor-amount", places=True)
    keys(g, "right", "a")
    stock()
    keys(g, "up", "a", "right", "a")
    stock()

if part == "stock":
    keys(g, "a")
    look(g, "tech")
    keys(g, "down", "down", "down", "a", "right")
    look(g, "tech-amount", shot=False)
    keys(g, "a")
    stock()
    look(g, "tech-sold-out")
    keys(g, "a", "a")
    stock()
    keys(g, "b", "b")
    g.teleport("spyder_cotton_town", (30, 35))
    g.teleport("spyder_cotton_scoop", (3, 4), "left")
    g.step(30)
    print("after leaving the shop and coming back:")
    open_shop()
    keys(g, "a")
    print(g.menu())
    keys(g, "b", "down", "a")
    look(g, "tech-sell", shot=False)
    keys(g, "a", "a")
    stock()
    keys(g, "b", "up", "a")
    print("after selling to the shop:", g.menu())

if part == "full-bag":
    print("kinds:", len(g.items()))
    keys(g, "a")
    keys(g, "down", "a", "right", "a")
    print("in the bag:", g.items().get("revive"), "kinds:", len(g.items()))
    stock()
    print("dialog:", g.dialog(), where(g))
    print("a kind that is in the bag:")
    keys(g, "up", "a", "a")
    stock()

if part == "many":
    keys(g, "down", "a")
    look(g, "many")
    keys(g, *["down"] * 12)
    keys(g, "right")
    look(g, "many-2")
    keys(g, "right", "right", "right")
    look(g, "many-3", shot=False)
    keys(g, "left")

if part == "timber":
    print("started inside, daytime:", g.variables().get("daytime"))
    keys(g, "a")
    print(g.menu()["options"])
    keys(g, "b", "b")
    for hour in (12, 20, 20, 12):
        g.walk_to(5, 9)
        g.go_through(next(d for d in g.teleports() if "timber_town" in d["to_map"]))
        g.set_time(hour)
        g.go_through(next(d for d in g.teleports() if "timber_scoop" in d["to_map"]))
        g.walk_to(3, 6)
        g.turn("left")
        print(f"came in through the door at {hour}, daytime:", g.variables().get("daytime"))
        open_shop()
        keys(g, "a")
        print(g.menu()["options"])
        look(g, f"timber-{hour}")
        keys(g, "b", "b")

print("errors", sorted(set(g.errors)))
