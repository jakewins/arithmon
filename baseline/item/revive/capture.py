import sys

from driver import Game

# One Game per process: no argument for the world, "battle" for a battle.
g = Game(party=[("rockitten", 20), ("budaye", 20)], items={"revive": 3, "potion": 3}, scale=5)
second = g.player.monsters[1]


def faint() -> None:
    second.current_hp = 0
    second.status.apply_faint(g.session, second)


if "battle" in sys.argv:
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
