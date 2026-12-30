import sys

from driver import Game

# One Game per process: no argument for the bag in the world, "battle" for the bag in a battle.
battle = "battle" in sys.argv
items = {
    "tuxeball": 5, "potion": 3, "revive": 1, "restoration": 1, "cureall": 1, "tea": 1,
    "friendship_scroll": 1, "book_wishes": 1, "boost_ranged": 1, "tm_blossom": 1,
    "miaow_milk": 1, "super_potion": 2, "imperial_potion": 1, "sledgehammer": 1, "fishing_rod": 1,
}  # fmt: skip
g = Game(party=[("rockitten", 20), ("budaye", 20)], items=items, scale=5)


def refuse(name: str) -> None:
    g.choose(name)
    g.step(30)
    print("refuse", name, "->", g.dialog(), g.menu())
    g.next_page()
    g.step(20)


if battle:
    g.start_wild("pairagrin", 5)
    print("battle, full HP", g.open_bag())
    g.press("b")
    g.wait_turn()
    g.player.monsters[0].current_hp = 5
    print("battle, hurt", g.open_bag())
    g.shot("battle")
    g.choose("potion")
    g.wait_menu()
    print("battle targets", g.menu())
    g.press("b", after=30)
    print("battle, after cancel", g.menu())
else:
    g.press("menu")
    print("world menu", g.wait_menu())
    g.choose("bag")
    print("page 1", g.wait_menu())
    g.step(60)
    g.shot("page1")
    g.press("up")
    print("up from the first row", g.menu()["selected"])
    g.press("down")
    print("down from the last row", g.menu()["selected"])
    g.press("left")
    print("left on page 1", g.menu()["options"][0])
    g.press("right")
    g.step(60)
    print("page 2", g.menu())
    g.shot("page2")
    g.press("right")
    print("right on page 2", g.menu()["options"][0])
    g.press("left")
    g.step(60)
    for name in ("potion", "revive", "tuxeball", "book of wishes", "boost ranged", "miaow milk"):
        refuse(name)
    g.choose("potion")
    g.step(30)
    g.finish_text()
    g.shot("refused")
    g.next_page()
    g.step(20)
    g.player.monsters[0].current_hp = 5
    g.choose("potion")
    g.step(30)
    print("confirm", g.menu())
    g.shot("confirm")
    g.choose("cancel")
    print("after cancel", g.menu()["state"], g.items()["potion"])
    g.choose("potion")
    g.choose("use")
    print("targets", g.wait_menu())
    g.shot("target")
    g.press("down")
    print("cursor after down", g.menu()["selected"])
    g.press("a", after=20)
    print("after use", g.dialog(), g.state()["states"], g.items()["potion"], g.party()[0]["hp"])
    g.finish_text()
    g.shot("used")
    g.next_page()
    g.step(30)
    print("after the dialog", g.state()["states"], "free", g.is_free())
    for name in list(g.items()):
        if name != "friendship_scroll":
            g.action("add_item", name, -g.items()[name])
    print("only a hidden item left", g.items())
    g.press("menu")
    print("world menu", g.wait_menu()["options"])
    g.choose("bag")
    g.step(60)
    print("empty bag", g.state()["states"][0], g.menu())
    g.shot("empty")
print("errors", g.errors)
