"""Damage of a technique by its range, by its multiplier, and on a miss. One part for each run."""

import sys
from collections import Counter

from driver import Game

part = sys.argv[1]
NUMBERS = {"melee": 110, "ranged": 70, "armour": 50, "dodge": 90, "speed": 100}

g = Game(party=[("rockitten", 10)], scale=1)
g.start_wild("rockitten", 7)

# The driver has to start upstream first.
from tuxemon.formula import simple_damage_multiplier  # noqa: E402
from tuxemon.technique.technique import Technique  # noqa: E402

(mine, *_), (foe, *_) = [player.monsters for player in g.client.combat_session.players]


def prepare(hp=50000):
    """Statuses change stats, so both start clean each time. All four stats differ, so the loss names its pair."""
    for m in (mine, foe):
        m.status.clear_status(g.session)
        for stat, value in NUMBERS.items():
            setattr(m.base_stats, stat, value)
        m.custom_stats.hp = hp
        m.base_stats.hp = hp
        m.current_hp = m.hp
    foe.moves.moves[:] = []  # Then it uses Struggle, which changes no stat.


sleepers = Counter()


def use(slug, turns=1):
    """Each turn: health lost by the foe and the text."""
    technique = Technique.create(slug)
    mine.moves.moves[:] = [technique]
    results = []
    for _ in range(turns):
        prepare()
        technique.cooldown.remaining = 0
        start = len(g.dialog_log)
        before = foe.current_hp
        g.use_technique(technique.name)
        texts = [l["text"] for l in g.dialog_log[start:] if l["text"].startswith("Rockitten used " + technique.name)]
        results.append((before - foe.current_hp, texts[0] if texts else None))
        asleep = [m is mine for m in (mine, foe) if m.status.has_status("noddingoff")]
        sleepers.update("user" if is_mine else "foe" for is_mine in asleep)
    return technique, results


def loss(technique, multiplier, user_stat, target_stat):
    top = 1 if user_stat == "level" else NUMBERS[user_stat]
    bottom = 1 if target_stat == "nothing" else NUMBERS[target_stat]
    return int(top * (7 + 10) * technique.power * multiplier / bottom)


if part == "ranges":
    pairs = [(a, b) for a in ("melee", "ranged", "level") for b in ("armour", "dodge", "nothing")]
    for slug in ("ram", "gnaw", "whirlwind", "muddle", "perfect_cut"):
        technique, results = use(slug, 4)
        lost = max(r[0] for r in results)
        text = next(r[1] for r in results if r[0] == lost).split("\n")[1:]
        multiplier = simple_damage_multiplier(technique.types.current, foe.types.current)
        fits = [p for p in pairs if loss(technique, multiplier, *p) == lost]
        print(slug, technique.range, "power", technique.power, "times", multiplier, text, "lost", lost, "fits", fits)

elif part == "special":
    for slug in ("boulder", "magic_spell"):
        technique, results = use(slug, 2)
        print(slug, technique.range, "power", technique.power, results)

elif part == "miss":
    # Flow has the effect `splash 2` and hits in 60 of 100, Midnight Mantle has `damage` and the same accuracy.
    for slug in ("flow", "midnight_mantle"):
        technique, results = use(slug, 16)
        print(slug, technique.accuracy, dict(Counter(results)))

elif part == "healing":
    # Healing by a formula, and by a share of the full health.
    for slug in ("mending", "gourmet", "blossom"):
        technique = Technique.create(slug)
        mine.moves.moves[:] = [technique]
        for missing in (3000, 0):
            prepare()
            technique.cooldown.remaining = 0
            mine.current_hp -= missing
            before, start = mine.current_hp, len(g.dialog_log)
            g.use_technique(technique.name)
            print(slug, "full", mine.hp, "healing power", technique.healing_power, "missing", missing)
            for line in g.dialog_log[start:]:
                print("   ", repr(line["text"]), line.get("player"))

elif part == "potency":
    # Potency is a second roll, for the status only. Burn takes an eighth of 50000, 6250.
    for slug in ("tinder", "sleeping_powder", "sleep_bomb", "sting"):
        technique, results = use(slug, 6)
        print(slug, "accuracy", technique.accuracy, "potency", technique.potency, "asleep after a turn", dict(sleepers))
        sleepers.clear()
        for r, n in Counter(results).items():
            print("   ", n, r)

print("errors", g.errors)
