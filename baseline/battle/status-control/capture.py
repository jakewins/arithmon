"""What the statuses that hold a monster or strike back do. One part for each run."""

import sys
from collections import Counter

from driver import Game

part = sys.argv[1]
g = Game(party=[("rockitten", 10), ("budaye", 10), ("budaye", 9)], items={"potion": 3}, scale=1)
g.start_wild("rockat", 10)

# The driver has to start upstream first.
from tuxemon.status.status import Status  # noqa: E402
from tuxemon.technique.technique import Technique  # noqa: E402

(mine, *_), (foe, *_) = [player.monsters for player in g.client.combat_session.players]


def prepare(hp=8000, current=6000):
    for m in (mine, foe):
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


def turn(my_slugs=("scope",), foe_slug="scope"):
    """One turn, we act first. Our first technique is chosen. Returns the texts."""
    mine.moves.moves[:] = [Technique.create(slug) for slug in my_slugs]
    if [m.slug for m in foe.moves.moves] != [foe_slug]:
        foe.moves.moves[:] = [Technique.create(foe_slug)]
    foe.moves.moves[0].cooldown.remaining = 0
    start = len(g.dialog_log)
    g.use_technique(mine.moves.moves[0].name)
    texts = [line["text"].strip().replace("\n", " / ") for line in g.dialog_log[start:]]
    return [t for t in texts if t and not t.startswith("What will")]


def show(label):
    print(f"  {label}: hp {mine.current_hp}/{mine.hp}, foe {foe.current_hp}/{foe.hp},",
          "statuses", [s.slug for s in mine.status.status], [s.slug for s in foe.status.status])


# The foe chose its first technique before we could change it.
turn()

if part == "sleep":
    # Turns lost until it wakes, by our own monster asleep.
    lost = Counter()
    for n in range(int(sys.argv[2])):
        prepare()
        give(mine, "noddingoff")
        turns = 0
        while mine.status.has_status("noddingoff"):
            texts = turn(("ram",))
            turns += 1
            if n == 0:
                print("   ", texts)
        lost[turns] += 1
    print("turns until awake:", dict(sorted(lost.items())))
    print("the turn after:", turn(("ram",)))

elif part == "chance":
    # confused, flinching, charmed, wild: what a monster does in many turns.
    slug, turns = sys.argv[2], int(sys.argv[3])
    seen = Counter()
    for n in range(turns):
        if not mine.status.has_status(slug):
            prepare()
            give(mine, slug)
        before = mine.current_hp
        texts = turn(("ram", "mudslide"))
        own = " | ".join(t for t in texts if "ockitten" in t or "ROCKITTEN" in t).replace("\n", " ")
        if mine.current_hp < 3000:
            mine.current_hp = 6000
        seen[(own, "hp %d" % (mine.current_hp - before), "still" if mine.status.has_status(slug) else "gone")] += 1
    for row, count in seen.most_common():
        print(count, row)

elif part == "back":
    # What strikes back at whom: the status on us, the foe uses a technique of each range.
    for slug in sys.argv[2:]:
        for technique in ("ram", "sand_spray", "bullet", "splinter", "strike", "eyebite"):
            texts, tries = [], 0
            while not texts or any("Rockat" in t and "missed" in t for t in texts):
                prepare()
                turn(foe_slug=technique)
                prepare()
                give(mine, slug, foe)
                texts = turn(foe_slug=technique)
                tries += 1
            print(slug, technique, foe.moves.moves[0].range, "we", mine.current_hp - 6000, "foe", foe.current_hp - 6000,
                  [s.slug for s in mine.status.status])

elif part == "diehard":
    # The health before the hit: Ram takes 25. With 26 it leaves 1.
    turn(foe_slug="ram")
    for current in (20, 26):
        texts = []
        while not texts or any("missed" in t for t in texts):
            prepare()
            mine.current_hp = current
            give(mine, "diehard")
            texts = turn(foe_slug="ram")
        print("   ", texts)
        show(f"had {current}")
        if mine.is_fainted:
            g.choose("Budaye")
            break

elif part == "held":
    # Grabbed and stuck: half the power for some ranges, and no swap. Harpooned: the price of a swap.
    for slug in ("none", "grabbed", "stuck"):
        found = {}
        for technique in ("ram", "sand_spray", "bullet", "splinter", "strike"):
            texts = []
            while not texts or any("Rockitten" in t and "missed" in t for t in texts):
                prepare()
                if slug != "none":
                    give(mine, slug, foe)
                tech = Technique.create(technique)
                mine.moves.moves[:] = [tech, Technique.create("scope")]
                g.use_technique("Scope")
                foe.current_hp = 6000
                start = len(g.dialog_log)
                g.use_technique(tech.name)
                texts = [l["text"] for l in g.dialog_log[start:]]
            found[technique] = (tech.range, 6000 - foe.current_hp, tech.stats.power, tech.stats.potency)
        print(slug, found)
        if slug != "none":
            g.choose("tuxemon")
            g.wait_menu()
            g.choose("Budaye")
            g.step(60)
            print("  swap:", g.dialog(), g.client.current_state.name)
            g.press("a")
            g.step(30)
            g.press("b")
            g.step(60)

elif part == "harpooned":
    prepare()
    give(mine, "harpooned", foe)
    print(turn())
    g.choose("tuxemon")
    g.wait_menu()
    g.choose("Budaye")
    start = len(g.dialog_log)
    g.wait_turn()
    show("after the swap")
    print([l["text"].strip() for l in g.dialog_log[start:]])

elif part == "lockdown":
    prepare()
    give(mine, "lockdown", foe)
    print(turn())
    g.open_bag()
    g.choose("Potion")
    g.wait_menu()
    g.choose("Rockitten")
    g.step(90)
    print("item:", g.dialog(), g.items())

elif part == "conditions":
    # The menu with techniques that have a condition.
    for slug in (None, "noddingoff", "grabbed", "stuck"):
        prepare()
        if slug:
            give(foe, slug, mine)
        mine.moves.moves[:] = [Technique.create(s) for s in ("ram", "dreamwalk", "altitude")]
        g.choose("fight")
        menu = g.wait_menu()
        print("foe", slug, dict(zip(menu["options"], menu["enabled"])))
        g.press("b")
        g.step(20)
    prepare()
    give(mine, "grabbed", foe)
    mine.moves.moves[:] = [Technique.create(s) for s in ("ram", "dreamwalk", "altitude")]
    g.choose("fight")
    menu = g.wait_menu()
    print("we grabbed", dict(zip(menu["options"], menu["enabled"])))

print("errors", g.errors)
