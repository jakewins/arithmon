"""Which of two attackers acts first when their techniques differ in speed. One part for each run."""

import sys
from collections import Counter

from driver import Game

part = sys.argv[1]
g = Game(party=[("rockitten", 10)], scale=1)
g.start_wild("rockat", 10)

# The driver has to start upstream first.
from tuxemon.technique.technique import Technique  # noqa: E402

(mine, *_), (foe, *_) = [player.monsters for player in g.client.combat_session.players]


def prepare(speeds=(100, 100), dodges=(100, 100)):
    for m, speed, dodge in zip((mine, foe), speeds, dodges):
        m.status.clear_status(g.session)
        m.custom_stats.hp = m.base_stats.hp = 50000
        m.current_hp = m.hp
        m.base_stats.speed, m.base_stats.dodge = speed, dodge


def firsts(my_slug, foe_slug, speeds=(100, 100), dodges=(100, 100), turns=8):
    """Who acted first in each turn, by the order of the texts. The foe has chosen its first one already."""
    my_technique, foe_technique = Technique.create(my_slug), Technique.create(foe_slug)
    mine.moves.moves[:] = [my_technique]
    foe.moves.moves[:] = [foe_technique]
    found = Counter()
    for turn in range(turns + 1):
        prepare(speeds, dodges)
        my_technique.cooldown.remaining = foe_technique.cooldown.remaining = 0
        start = len(g.dialog_log)
        g.use_technique(my_technique.name)
        texts = [l["text"] for l in g.dialog_log[start:]]
        order = [t.split()[0] for t in texts if " used " in t]
        if turn and any(foe_technique.name in t for t in texts):
            found[order[0]] += 1
    return dict(found)


if part == "speeds":
    # Equal monsters. Only the techniques differ. Ram is normal.
    for slug in ("mudslide", "overgrowth", "adamantine", "gnaw", "whirlwind", "bullet"):
        technique = Technique.create(slug)
        print(slug, "speed", technique.speed, "against ram: first is", firsts(slug, "ram"))

elif part == "foe":
    # The same from the other side.
    for slug in ("mudslide", "bullet"):
        print("foe uses", slug, "first is", firsts("ram", slug))

elif part == "together":
    # 160 with an extremely slow technique (factor 0.25) is 40, 100 with a normal one is 100.
    print("160 with mudslide, 100 with ram", firsts("mudslide", "ram", speeds=(160, 100)))
    print("410 with mudslide, 100 with ram", firsts("mudslide", "ram", speeds=(410, 100)))
    # A hundredth of dodge decides between equals.
    print("equal speed, dodge 300 and 100", firsts("ram", "ram", dodges=(300, 100)))
    print("equal speed, dodge 100 and 300", firsts("ram", "ram", dodges=(100, 300)))

elif part == "recharge":
    # The menu while a technique recharges.
    names = {slug: Technique.create(slug) for slug in ("ram", "boulder", "clamp_on")}
    for slug, technique in names.items():
        mine.moves.moves[:] = [technique, Technique.create("gnaw")]
        prepare()
        g.use_technique(technique.name)
        turns = 1
        while True:
            g.choose("fight")
            menu = g.menu()
            ready = any(o.startswith(technique.name) and on for o, on in zip(menu["options"], menu["enabled"]))
            if ready or turns > 6:
                break
            if turns == 1:
                print("menu", menu)
            prepare()
            g.choose("Gnaw")
            g.wait_turn()
            turns += 1
        g.press("b")
        print(slug, "recharge", technique.cooldown.duration, "ready again after turns:", turns)

print("errors", g.errors)
