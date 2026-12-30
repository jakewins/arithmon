"""What the special effects of techniques do. One part for each run: a group, then the hour if it matters."""

import sys

from driver import Game

part = sys.argv[1]
g = Game(party=[("rockitten", 10), ("budaye", 10), ("budaye", 9)], scale=1)
if part == "sun":
    g.set_time(int(sys.argv[2]))
g.start_wild("rockat", 10)

# The driver has to start upstream first.
from tuxemon.status.status import Status  # noqa: E402
from tuxemon.technique.technique import Technique  # noqa: E402

(mine, *_), (foe, *_) = [player.monsters for player in g.client.combat_session.players]


def prepare(hp=8000, current=6000):
    for m in (mine, foe):
        m.status.clear_status(g.session)
        m.types.reset_to_default()
        m.out_of_range = False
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


def turn(my_slug="empty", foe_slug="empty"):
    """One turn, we act first. Returns the texts."""
    mine.moves.moves[:] = [Technique.create(my_slug)]
    if [m.slug for m in foe.moves.moves] != [foe_slug]:
        foe.moves.moves[:] = [Technique.create(foe_slug)]
    foe.moves.moves[0].cooldown.remaining = 0
    start = len(g.dialog_log)
    g.use_technique(mine.moves.moves[0].name)
    texts = [line["text"].strip().replace("\n", " / ") for line in g.dialog_log[start:]]
    return [t for t in texts if t and not t.startswith("What will")]


def sure(my_slug, foe_slug="scope", setup=lambda: None):
    """The same, again until it hits."""
    texts = []
    while not texts or any("missed" in t for t in texts):
        prepare()
        setup()
        texts = turn(my_slug, foe_slug)
    return texts


def show(label):
    if g.combat() is None:
        print(f"  {label}: the battle is over")
        return
    print(f"  {label}: hp {mine.current_hp}, foe {foe.current_hp},",
          "elements", [t.slug for t in mine.types.current], [t.slug for t in foe.types.current],
          "statuses", [s.slug for s in mine.status.status], [s.slug for s in foe.status.status])


turn("scope", "scope")

if part == "switch":
    for slug in ("ants", "electroplate", "geyser", "orbs", "chameleon", "shapechange", "neutralize"):
        print(slug, sure(slug))
        show("after")
    # The new element counts for damage, and a second time is refused.
    prepare()
    print(turn("ants", "scope"))
    print(turn("ants", "scope"), turn("ram", "scope"), turn("geyser", "scope"))
    foe.current_hp = 6000
    print(turn("splinter", "scope"), "takes", 6000 - foe.current_hp)

elif part == "sun":
    before = 6000
    texts = sure("solar_synthesis")
    print("hour", sys.argv[2], "inside", g.client.map_manager.map_inside, "heals", mine.current_hp - before, texts[:1],
          "shape hp", mine.shape.attributes.hp, "level", mine.level)

elif part == "hits":
    for slug in ("air_chain", "leaf_barrage", "electric_multibite", "rocky_barrage", "webs_wind"):
        for _ in range(3):
            prepare()
            print(slug, turn(slug, "scope")[:1], "takes", 6000 - foe.current_hp, [s.slug for s in foe.status.status])

elif part == "hide":
    for slug in sys.argv[2:]:
        prepare()
        for n in range(3):
            texts = turn(slug if n == 0 else "scope", "ram")
            print(slug, n + 1, texts, "out of range", mine.out_of_range)
            show("after")

elif part == "share":
    # Undertaker comes last, because its user faints. Of 6000 it takes 6000, so the foe has more.
    def more():
        foe.custom_stats.hp = foe.base_stats.hp = foe.current_hp = 9000

    for slug in ("tooth_for_tooth", "panjandrum", "undertaker"):
        print(slug, sure(slug, "scope", more))
        show("after")

elif part == "foresight":
    prepare()
    for n in range(6):
        print(n + 1, turn("combat_clone" if n == 0 else "scope", "scope"))
        show("after")

elif part == "remove":
    for slug in ("feint", "starfall"):
        for has in ("hardshell", "poison"):
            print(slug, "on", has, sure(slug, "scope", lambda: give(foe, has)))
            show("after")
    print("surge, ours", sure("surge", "scope", lambda: give(mine, "hardshell")))
    show("after")
    print("neutralize", sure("neutralize", "scope", lambda: (give(foe, "poison"), give(mine, "hardshell"))))
    show("after")
    print("suck_poison", sure("suck_poison", "scope", lambda: give(mine, "poison")))
    show("after")

elif part == "money":
    for n in range(4):
        prepare()
        before = g.player.money_controller.money_manager.get_money()
        print(turn("gold_digger", "scope")[:1], "money", g.player.money_controller.money_manager.get_money() - before)
        show("after")

elif part == "pouch":
    prepare()
    mine.moves.moves[:] = [Technique.create(s) for s in ("pouch", "ram", "boulder", "clamp_on")]
    for move in mine.moves.moves[1:]:
        move.cooldown.remaining = 3
    g.step(30)
    g.use_technique("Pouch")
    print({m.slug: m.cooldown.remaining for m in mine.moves.moves})

elif part == "strong":
    # Life Surge and Supernova: who is charged up, and what is left of it.
    for ours, theirs in (("life_surge", "scope"), ("scope", "life_surge"), ("supernova", "scope"), ("scope", "ten_thousand_feathers")):
        print(ours, theirs, sure(ours, theirs))
        show("after")
        print("next", turn("scope", theirs))
        show("after")

elif part == "aim":
    # Techniques aimed at the user that name the foe. The player's menu aims at the user, the other side at us.
    for slug in ("revenge_stance", "sudden_glow", "mystic_blending", "static_field", "sleeping_powder", "levitate"):
        for ours, theirs in ((slug, "scope"), ("scope", slug)):
            turn(ours, theirs)  # The other side chooses before we change its techniques.
            print(ours, theirs, sure(ours, theirs))
            show("after")

print("errors", g.errors)
