"""One Game per process: capture.py old | new | keys | held | battle | two | six | save"""

import sys

from driver import Game
from screens import keys, where

part = sys.argv[1]


def level_up(g: Game, monster) -> None:
    level = monster.level
    while monster.level == level:
        monster.give_experience(10)
    print(monster.slug, "level", monster.level, "knows", moves(monster))


def moves(monster) -> list[str]:
    return [t.slug for t in monster.moves.get_moves()]


def states(g: Game) -> list[str]:
    return [s.name for s in g.client.active_states]


def to_page(g: Game, shot: bool = False) -> None:
    """Read the question until the page with the techniques is open."""
    g.wait_until(lambda: g.dialog() is not None or g.client.current_state.name == "MonsterMovesState", "the question")
    while g.client.current_state.name != "MonsterMovesState":
        g.finish_text()
        g.step(10)
        if shot:
            g.shot("question")
        print("text", repr(g.dialog()), states(g))
        g.next_page()
        g.step(40)


# A Nut learns Muddle at 10, and knows four before.
party = {
    "two": [("nut", 9), ("cataspike", 9)],
}.get(part, [("nut", 9), ("rockitten", 5)])
g = Game(party=party, scale=5 if part in ("old", "new") else 1)
first, second = g.player.monsters
print("before", moves(first), moves(second))

if part in ("old", "new"):
    level_up(g, first)
    to_page(g, shot=True)
    g.step(30)
    g.shot("page")
    print("page", where(g), g.menu())
    keys(g, "down" if part == "old" else "up")
    g.shot(f"chosen-{part}")
    keys(g, "a")
    g.finish_text()
    g.shot(f"told-{part}")
    print("told", repr(g.dialog()), moves(first))
    keys(g, "a", after=60)
    print("now", states(g), moves(first), "variable set", g.variables().get("chosen_tech") is not None, "free", g.is_free())
    g.step(200)
    print("later", states(g))

if part == "keys":
    level_up(g, first)
    to_page(g)
    keys(g, "b", "menu", "right", "left", "up", "down")
    print("the page is still open:", states(g), moves(first))

if part == "held":
    g.key("a", True)
    level_up(g, first)
    g.step(900)
    print("a held for 15 seconds:", where(g), states(g), moves(first))
    g.key("a", False)
    g.step(10)
    for _ in range(6):
        g.press("a", after=20)
    g.step(120)
    print("a pressed six times:", where(g), moves(first))

if part == "battle":
    g.start_wild("pairagrin", 5)
    g.wait_turn()
    level_up(g, first)
    g.step(120)
    print("at the menu of a battle:", where(g), states(g))

if part == "two":
    level_up(g, first)
    level_up(g, second)
    to_page(g)
    print("pages open", states(g), g.client.current_state._monster.slug)
    keys(g, "a", after=60)
    g.finish_text()
    print("told", repr(g.dialog()))
    keys(g, "a", after=60)
    print(states(g), moves(first), moves(second))
    for _ in range(12):
        if g.is_free():
            break
        g.finish_text()
        print("  then", repr(g.dialog()), where(g))
        g.press("a", after=60)
    print(moves(first), moves(second), "free", g.is_free())

if part == "six":
    g.set_variables({"it": first.instance_id.hex})
    for tech in ("ram", "boulder"):
        g.action("add_tech", "it", tech)
    print("two more", moves(first))
    for _ in range(3):
        g.step(60)
        if g.is_free():
            break
        to_page(g)
        keys(g, "a", after=60)
        g.finish_text()
        print("told", repr(g.dialog()))
        keys(g, "a", after=60)
        print("knows", moves(first))

if part == "save":
    level_up(g, first)
    g.action("save_game", 1)
    g.action("load_game", 1)
    g.step(200)
    print("saved with five, loaded:", where(g), moves(g.player.monsters[0]))

print("errors", g.errors)
