"""One Game per process: capture.py few | many"""

import sys

from driver import Game
from screens import keys, look

part = sys.argv[1]
g = Game(scale=5, party=[("rockitten", 5), ("budaye", 12)])
mine = g.player.monsters


def show(monster: str) -> None:
    g.press("menu")
    g.choose("tuxemon")
    g.choose(monster)
    g.choose("tech")


if part == "few":
    print([(m.name, m.max_moves, [t.slug for t in m.moves.get_moves()]) for m in mine])
    show("rockitten")
    look(g, "one", places=True)
    look(g, "one-full", full=True)
    keys(g, "down", "up", "right")
    look(g, "next", places=True)
    keys(g, "down")
    look(g, "next-second")
    keys(g, "a", "right", "left", "left", "a", "b")
    g.choose("rockitten")
    g.choose("tech")
    keys(g, "menu")

if part == "many":
    from tuxemon.technique.technique import Technique

    slugs = (
        "ten_thousand_feathers", "power_theft", "hallucinogen_spore", "electric_multibite",
        "venomous_tentacle", "inner_power",
    )  # fmt: skip
    mine[0].name = "W" * 15
    for count in (4, 6):
        mine[0].moves.replace_all_moves([Technique.create(s) for s in slugs[:count]])
        show("w" * 15)
        look(g, f"moves-{count}", places=True)
        g.shot(f"moves-{count}-full", full=True)
        keys(g, *["down"] * count)
        keys(g, "down")
        look(g, f"moves-{count}-second", places=True)
        keys(g, "up", "up")
        look(g, f"moves-{count}-last", shot=False)
        keys(g, "b", "b", "b")
    print([(t.slug, t.power, t.potency, t.accuracy) for t in mine[0].moves.get_moves()])

print("errors", g.errors)
