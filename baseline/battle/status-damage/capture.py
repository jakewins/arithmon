"""What the statuses that hurt, heal or change stats do. One part for each run."""

import random
import sys

from driver import Game

part = sys.argv[1]
g = Game(party=[("rockitten", 10), ("budaye", 10), ("budaye", 9)], items={"potion": 3, "restoration": 2}, scale=1)
g.start_wild("rockat", 10)

# The driver has to start upstream first.
from tuxemon.status.status import Status  # noqa: E402
from tuxemon.technique.technique import Technique  # noqa: E402

(mine, *_), (foe, *_) = [player.monsters for player in g.client.combat_session.players]


def prepare(monster=None, hp=800, current=600):
    for m in [monster] if monster else [mine, foe]:
        m.status.clear_status(g.session)
        m.custom_stats.hp = m.base_stats.hp = hp
        m.base_stats.speed = 100 if m is mine else 200
        for stat in ("melee", "ranged", "armour", "dodge"):
            setattr(m.base_stats, stat, 100)
        m.current_hp = current


def give(monster, slug, giver=None):
    status = Status.create(slug, monster, monster.steps)
    if giver:
        status.set_linked_monster(giver)
    return monster.status.apply_status(g.session, status)


def turn(my_slug="scope", foe_slug="scope"):
    """One turn. Scope does no harm: it shows the stats of its target. We act first."""
    mine.moves.moves[:] = [Technique.create(my_slug)]
    if foe.moves.moves[:1] == [] or foe.moves.moves[0].slug != foe_slug:
        foe.moves.moves[:] = [Technique.create(foe_slug)]
    for move in foe.moves.moves:
        move.cooldown.remaining = 0
    start = len(g.dialog_log)
    goes_on = g.use_technique(mine.moves.moves[0].name)
    texts = [line["text"].strip().replace("\n", " / ") for line in g.dialog_log[start:]]
    return goes_on, [t for t in texts if t and not t.startswith("What will")]


def show(label):
    print(f"  {label}: hp {mine.current_hp}/{mine.hp}, foe {foe.current_hp}/{foe.hp},",
          "statuses", [s.slug for s in mine.status.status], [s.slug for s in foe.status.status])


# The foe chose its first technique before we could change it.
turn()

if part == "five":
    # Each status on us, for five turns. Named in the arguments, or all of these.
    for slug in sys.argv[2:]:
        prepare()
        result = give(mine, slug, foe)
        print(slug, "applied", result.applied)
        for n in range(1, 6):
            texts = turn()[1]
            show(f"turn {n}")
            print("   ", texts)

elif part == "weak":
    # The eighth depends on the element. Rockitten is earth; what do fire, frost and venom take?
    for slug in ("burn", "poison"):
        for element in ("earth", "fire", "frost", "venom"):
            prepare()
            mine.types.set_types([element])
            give(mine, slug)
            before = mine.current_hp
            texts = turn()[1]
            print(slug, "on", element, "takes", before - mine.current_hp, [s.slug for s in mine.status.status], texts[-1:])
    prepare(hp=30, current=30)
    mine.types.reset_to_default()
    give(mine, "burn")
    turn()
    print("burn on 30 hp leaves", mine.current_hp)

elif part == "stats":
    # Ram from us (melee against armour), then Splinter (ranged against armour), with the status on us or on the foe.
    # The statuses to try are the arguments; "none" gives the numbers without one.
    from tuxemon.db import EffectPhase

    for slug in sys.argv[2:]:
        for owner in (mine, foe):
            found = []
            for technique in ("ram", "splinter"):
                texts = ["It missed"]
                while any("missed" in t for t in texts):
                    prepare()
                    if slug != "none":
                        give(owner, slug)
                        owner.status.current_status.use(g.session, EffectPhase.PERFORM_STATUS)
                        boosts = {k: v for k, v in vars(owner.status.current_status.temporary_stat_boosts).items() if v}
                    texts = turn(technique)[1]
                found.append(600 - foe.current_hp)
            print(slug, "on", "us" if owner is mine else "the foe", "damage of ram, splinter:", found,
                  "changes that upstream keeps but does not use:", boosts if slug != "none" else {})

elif part == "replace":
    # A first status, then a second one on top.
    slugs = ["poison", "burn", "hardshell", "focused", "enraged", "exhausted", "charging", "festering", "noddingoff", "grabbed", "recover"]
    for first in slugs:
        row = []
        for second in slugs:
            prepare(mine)
            give(mine, first)
            give(mine, second)
            row.append(f"{second}:{','.join(s.slug for s in mine.status.status) or '-'}")
        print(first, "then", " ".join(row))

elif part == "charge":
    # Charging, charged up, exhausted: what follows what.
    prepare()
    texts = turn("energy_field")[1]
    show("after Energy Field")
    print("   ", texts)
    for n in range(4):
        texts = turn("ram")[1]
        show(f"ram {n + 1}")
        print("   ", texts)
    prepare()
    texts = turn("amnesia")[1]
    while any("missed" in t for t in texts):
        prepare()
        texts = turn("amnesia")[1]
    show("Amnesia, exhausted for both")
    print("   ", texts)

elif part == "elemental":
    # Elemental Shield on us, hit by techniques of each range.
    for technique in ("scope", "energy_field", "ram", "splinter", "sand_spray"):
        prepare()
        give(mine, "elementalshield")
        texts = turn("scope", technique)[1]
        show(f"foe chose before: {technique}")
        texts = turn("scope", technique)[1]
        show(f"foe uses {technique}")
        print("   ", texts)

elif part == "items":
    for slug in ("festering", "poison", "charging"):
        prepare()
        give(mine, slug)
        mine.moves.moves[:] = [Technique.create("scope")]
        start = len(g.dialog_log)
        g.use_item("Potion", on="Rockitten")
        show(f"potion with {slug}")
        print("   ", [l["text"].strip() for l in g.dialog_log[start:] if "What" not in l["text"]])

elif part == "swap":
    # Does a status stay on a monster that goes back? Is there a tick on the bench?
    for slug in ("poison", "hardshell", "lifeleech"):
        prepare()
        give(mine, slug, foe)
        g.choose("tuxemon")
        g.wait_menu()
        g.choose("Budaye")
        g.wait_turn()
        show(f"{slug}: after going back")
        g.choose("tuxemon")
        g.wait_menu()
        g.choose("Rockitten")
        g.wait_turn()
        show(f"{slug}: after coming in")

elif part == "after":
    # After the battle, by a win. Then walk.
    slug = sys.argv[2]
    prepare()
    give(mine, slug)
    foe.current_hp = 1
    mine.moves.moves[:] = [Technique.create("ram")]
    while g.use_technique("Ram"):
        pass
    g.wait_free()
    print("after the battle:", [s.slug for s in mine.status.status], "hp", mine.current_hp, "steps", mine.steps)
    g.set_variables({"introduction": "done"})
    g.teleport("spyder_downstairs", (4, 4))
    mine.steps = float(sys.argv[3]) if len(sys.argv) > 3 else mine.steps
    for s in mine.status.status:
        s.steps = mine.steps
    hp = mine.current_hp
    for n in range(45):
        g.walk("lr"[n % 2])
        if mine.current_hp != hp:
            print("step", n + 1, "all steps", mine.steps, "hp", hp, "->", mine.current_hp)
            hp = mine.current_hp
    print("end: all steps", mine.steps, "hp", mine.current_hp)

print("errors", g.errors)
