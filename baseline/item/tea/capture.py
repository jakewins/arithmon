"""capture.py [battle]: the teas. See BASELINE.md."""

import sys

from driver import Game

g = Game(party=[("rockitten", 5), ("nut", 8), ("budaye", 20)],
         items={"tea": 5, "mystery_tea": 3, "imperial_tea": 3, "potion": 1}, scale=5)
if "battle" in sys.argv:
    g.player.monsters[0].current_hp = 5
    g.start_wild("pairagrin", 5)
    print("bag in a battle", g.open_bag()["options"])
    raise SystemExit
rockitten, nut, budaye = g.player.monsters


def facts(m) -> tuple:
    return m.slug, m.level, m.total_experience, (m.current_hp, m.hp), [t.slug for t in m.moves.get_moves()], m.bond_handler.bond


def drink(name: str, m, shot: str | None = None) -> None:
    print("before", facts(m))
    g.use_item(name, on=m.name.lower())
    seen = [(g.client.active_state_names[0], g.dialog())]
    for _ in range(12):
        states = list(g.client.active_state_names)
        if g.is_free():
            break
        text = None
        if g.dialog() is not None:
            g.finish_text()
            text = g.dialog()
        g.step(40)
        seen.append((states[0], text))
        if shot and states[0] == "LevelUpSummaryState":
            g.shot(shot)
            shot = None
        if states[0] == "EvolutionState":
            g.choose("no")
            continue
        g.press("a" if text or states[0] in ("LevelUpSummaryState", "MonsterMovesState") else "b", after=20)
    print("  screens", seen)
    print("after ", facts(m), "items", g.items(), "evolves", m.waiting_to_evolve)


drink("tea", rockitten, "level-up")
drink("tea", budaye)
drink("mystery tea", nut)
drink("imperial tea", budaye)
rockitten.current_hp = 0
print("allowed when fainted", g.player.bag.find_item("tea").validate_monster(g.session, rockitten))
drink("tea", rockitten)
print("errors", g.errors)
