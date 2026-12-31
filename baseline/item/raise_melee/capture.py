"""capture.py [evolve]: Raise Melee in the world. See BASELINE.md."""

import sys

from driver import Game

g = Game(party=[("rockitten", 20), ("budaye", 7)], items={"raise_melee": 6}, scale=5)
first, second = g.player.monsters
NAMES = ("hp", "armour", "dodge", "melee", "ranged", "speed")


def show(label: str, m) -> None:
    print(label, m.slug, m.level, {n: getattr(m, n) for n in NAMES}, "added", m.custom_stats.melee,
          "tastes", m.taste_warm, m.taste_cold, "hp now", m.current_hp)


def use(monster) -> None:
    g.use_item("raise melee", on=monster.slug)
    g.finish_text()
    print("told", repr(g.dialog()), "items", g.items())


def close() -> None:
    for _ in range(6):
        if g.is_free():
            return
        g.press("b" if g.dialog() is None else "a", after=20)


if "evolve" in sys.argv:
    first.give_experience(23**3 - first.total_experience)
    show("before", first)
    use(first)
    close()
    show("raised", first)
    while first.level < 24:
        first.give_experience(500)
    g.wait_until(lambda: g.client.current_state.name == "EvolutionState", "the question")
    show("level 24", first)
    g.choose("yes")
    g.step(900)
    show("evolved", g.player.monsters[0])
    raise SystemExit
for monster in (first, second):
    show("before", monster)
for turn, monster in enumerate((first, first, first, second)):
    use(monster)
    if turn == 0:
        g.shot("used")
    close()
    show("after", monster)
first.give_experience(9000)
show("level up", first)
first.taste_warm, first.taste_cold = "salty", "flakey"
first.set_stats()
show("salty", first)
use(first)
close()
show("salty after", first)
saved = first.get_state()
print("saved", sorted(saved), {k: v for k, v in saved.items() if "stat" in k})
show("out of a save", type(first).from_save(saved))
print("errors", g.errors)
