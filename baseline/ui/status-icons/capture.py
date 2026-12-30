"""Where upstream shows the status of a monster: in battle, in the party and in the information."""

import sys

from driver import Game

part = sys.argv[1]
g = Game(party=[("rockitten", 10), ("budaye", 10), ("budaye", 9)])
g.start_wild("rockat", 10)

# The driver has to start upstream first.
from tuxemon.status.status import Status  # noqa: E402
from tuxemon.technique.technique import Technique  # noqa: E402

(mine, *_), (foe, *_) = [player.monsters for player in g.client.combat_session.players]
mine.moves.moves[:] = [Technique.create("scope")]


def give(monster, slug):
    monster.status.apply_status(g.session, Status.create(slug, monster, monster.steps))


if part == "battle":
    give(mine, "poison")
    give(foe, "hardshell")
    g.use_technique("Scope")
    g.step(30)
    g.shot("battle-poison-and-hardshell")
    g.choose("tuxemon")
    g.wait_menu()
    g.step(30)
    g.shot("choose-monster")

elif part == "party":
    give(mine, "poison")
    foe.current_hp = 1
    mine.moves.moves[:] = [Technique.create("ram")]
    while g.combat() is not None and g.use_technique("Ram"):
        pass
    g.wait_free()
    g.press("menu")
    g.choose("tuxemon")
    g.wait_menu()
    g.step(60)
    g.shot("party-poison")
    print(g.menu())

print("errors", g.errors)
