"""One Game per process: capture.py start | full | long"""

import sys

from driver import Game
from screens import keys, look

part = sys.argv[1]
SIX = [("rockitten", 5), ("budaye", 12), ("lambert", 20), ("nut", 7), ("agnite", 9), ("tweesher", 3)]
g = Game(
    scale=5,
    name="W" * 15 if part == "long" else "Red",
    money=999_999_999 if part == "long" else 500,
    party={"start": [], "full": SIX[:1]}.get(part, SIX),
)
me = g.player


def open_card() -> None:
    g.press("menu")
    g.choose("player")


if part == "start":
    open_card()
    look(g, "start", places=True)
    keys(g, "right", "left", "up", "down", "a")
    for button in ("b", "menu"):
        g.choose("player")
        keys(g, button)

if part == "full":
    open_card()
    look(g, "card-one", places=True)
    keys(g, "right")
    look(g, "party-one", places=True)
    keys(g, "right", "up", "down", "left", "left", "right", "a")
    keys(g, "b")
    for name, result in (("spyder_papertown_mom", "won"), ("spyder_billie", "lost"), ("npc_red", "draw")):
        g.action("set_battle", "player", result, name)
    g.action("add_item", "friendship_scroll")
    g.walk("rrll")
    open_card()
    look(g, "card-walked", places=True)
    keys(g, "right")
    look(g, "party-walked", places=True)
    keys(g, "b", "b")

if part == "long":
    for i, monster in enumerate(me.monsters):
        monster.name = "W" * 15
        monster.set_level(100, 5)
        monster.steps = 123456 - i
        monster.bond_handler.bond = 100 - 20 * i
    me.steps = 1234567
    for i in range(100):
        g.action("set_battle", "player", ("won", "lost", "draw")[i % 3], f"somebody_{i}")
    for slug in ("agnidon", "anu", "aardorn"):
        g.action("set_tuxepedia", "player", slug, "seen")
    g.session._total_playtime = 3600 * 123 + 45 * 60
    g.action("add_item", "friendship_scroll")
    open_card()
    look(g, "card-long", places=True)
    g.shot("card-long-full", full=True)
    keys(g, "right")
    look(g, "party-long", places=True)
    g.shot("party-long-full", full=True)
    g.client.config.update_attribute("gameplay", "unit_measure", "imperial")
    keys(g, "left", "right")
    look(g, "party-imperial", shot=False, places=True)

print("errors", g.errors)
