"""One Game per process: capture.py levels | path <monster> <level> [gender]

levels: each level-up from 21 to 27, with NO each time. path: one level-up, then what the question offers."""

import sys

from driver import Game

part = sys.argv[1]


def level_up(monster) -> None:
    level = monster.level
    while monster.level == level:
        monster.give_experience(10)


if part == "levels":
    g = Game(party=[("rockitten", 21)])
    monster = g.player.monsters[0]
    for _ in range(6):
        level_up(monster)
        g.step(60)
        asked = g.client.current_state.name == "EvolutionState"
        print("level", monster.level, "moves", [t.slug for t in monster.moves.get_moves()], "asked", asked, asked and g.client.current_state.target.slug)
        if asked:
            g.highlight("NO")
            g.press("a", after=30)
    g = None
else:
    slug, level = sys.argv[2], int(sys.argv[3])
    g = Game(party=[(slug, level)])
    monster = g.player.monsters[0]
    if len(sys.argv) > 4:
        g.set_variables({"it": monster.instance_id.hex})
        g.action("set_monster_attribute", "it", "gender", sys.argv[4])
    before = [t.slug for t in monster.moves.get_moves()]
    level_up(monster)
    g.step(60)
    state = g.client.current_state
    asked = state.name == "EvolutionState"
    print(slug, "level", monster.level, "asked", asked, asked and state.target.slug)
    if asked:
        g.press("a", after=600)
        for _ in range(3):
            g.press("a", after=60)
        now = g.player.monsters[0]
        print("  techniques", before, "->", now.slug, [t.slug for t in now.moves.get_moves()], "a new one of its kind knows", [t.slug for t in __import__("tuxemon.monster.monster", fromlist=["Monster"]).Monster.spawn_base(now.slug, now.level).moves.get_moves()])
        level_up(now)
        g.step(60)
        print("  next level", now.level, "asked", g.client.current_state.name == "EvolutionState", [t.slug for t in now.moves.get_moves()])
if g:
    print("errors", g.errors)
