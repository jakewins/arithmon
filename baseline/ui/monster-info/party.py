"""The page of a monster in the party. One Game per process: party.py plain | long | origins"""

import sys

from driver import Game
from screens import keys, look

part = sys.argv[1]
g = Game(scale=5, party=[("rockitten", 5), ("nut", 12), ("cardiwing", 30)])
mine = g.player.monsters


def show(name: str) -> None:
    g.press("menu")
    g.choose("tuxemon")
    g.choose(name)
    g.choose("info")


if part == "plain":
    show("rockitten")
    look(g, "party-first", places=True)
    g.shot("party-first-full", full=True)
    for button in ("right", "right", "right", "left", "up", "down"):
        keys(g, button)
        print("    now", g.client.current_state._monster.slug)
    look(g, "party-two-types", places=True)
    g.shot("party-two-types-full", full=True)
    keys(g, "a")
    for button in ("b", "menu"):
        keys(g, "a", "a", button)

if part == "long":
    g.client.config.update_attribute("gameplay", "unit_measure", "imperial")
    show("rockitten")
    look(g, "party-imperial", shot=False, places=True)
    keys(g, "b", "b", "b")
    g.client.config.update_attribute("gameplay", "unit_measure", "metric")
    first = mine[0]
    first.name = "W" * 15
    first.set_level(99, 5)
    first.moves.replace_all_moves(first.moves.get_moves()[:4])
    handler = first.experience_handler
    first.set_total_experience(first.total_experience + handler.experience_for_next_level - 1)
    first.weight, first.height = 9999, 999
    first.taste_warm, first.taste_cold = "refined", "flakey"
    g.action("add_item", "friendship_scroll")
    show("w" * 15)
    look(g, "party-long", places=True)
    g.shot("party-long-full", full=True)

if part == "origins":
    from tuxemon.db import Acquisition

    for origin in Acquisition:
        mine[0].acquisition = origin
        print(origin.value, "->", mine[0].acquisition_string)

print("errors", g.errors)
