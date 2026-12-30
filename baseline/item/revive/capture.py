import sys

from driver import Game

# One Game per process: no argument for the world, "battle" for a battle, and "sell" with the slug of
# a shopkeeper in Cotton Town's scoop to buy a Revive and sell it to them.
selling = "sell" in sys.argv
g = Game(
    party=[("rockitten", 20), ("budaye", 20)],
    items={"potion": 3} if selling else {"revive": 3, "potion": 3},
    scale=5,
    **({"map": "spyder_cotton_scoop", "tile": (3, 6), "facing": "left"} if selling else {}),
    variables={"visitcottonmart": "yes"},
)
second = g.player.monsters[1]


def trade(keeper: str, option: str) -> None:
    """Choose BUY or SELL at a shopkeeper behind the counter, then one Revive."""
    g.walk_to(3, {"spyder_shopkeeper": 6, "spyder_wayfarer1_norm": 4}[keeper])
    g.turn("left")
    g.press("a", after=20)
    g.read_dialogs()
    g.choose(option)
    g.choose("revive")
    g.step(20)
    if keeper == "spyder_wayfarer1_norm":
        g.shot("sell")
    g.press("a", after=40)
    print(option, keeper, "money", g.state()["money"], g.items())
    while not g.is_free():
        g.press("b", after=30)


def faint() -> None:
    second.current_hp = 0
    second.status.apply_faint(g.session, second)


if selling:
    print("money", g.state()["money"], g.items())
    trade("spyder_shopkeeper", "buy")
    trade(sys.argv[2], "sell")
elif "battle" in sys.argv:
    faint()
    g.start_wild("pairagrin", 5)
    print("bag", g.open_bag())
    g.choose("revive")
    print("targets", g.wait_menu())
    g.choose("budaye")
    g.wait_turn()
    print("revived", g.combat()["player"]["party"][1], g.items())
    for line in g.dialog_log[-4:]:
        print("log", line)
    print("bag when nobody has fainted", g.open_bag())
else:
    g.open_bag()
    g.choose("revive")
    g.step(30)
    print("nobody has fainted:", g.dialog(), g.items())
    g.next_page()
    g.step(20)
    faint()
    print("fainted", g.party()[1])
    g.choose("revive")
    g.choose("use")
    print("targets", g.wait_menu())
    g.shot("target")
    g.choose("budaye")
    print("used", g.dialog(), g.party()[1], g.items())
    g.finish_text()
    g.shot("used")
print("errors", g.errors)
