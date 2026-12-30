"""Who gets how much experience and money. Run once for each part named at the bottom."""

import sys

from driver import Game, monster_facts

part = sys.argv[1]


def fight(party, foes=None, **setup):
    """A game with a trainer who has `foes` as (slug, level, exp factor, money factor), in battle."""
    g = Game(party=party, **setup)
    if foes:
        npc = "spyder_route2_graf"
        g.action("create_npc", npc, 0, 0)
        for slug, level, exp, money in foes:
            g.action("add_monster", slug, level, npc, exp, money)
        g.start_trainer(npc)
    return g


def strong(monster):
    """Make a monster win soon, without a change to its level."""
    monster.custom_stats.melee = monster.custom_stats.ranged = 5000
    monster.set_stats()


def report(g, start=0):
    for line in g.dialog_log[start:]:
        if not line["text"].startswith("What will"):
            print("log", line["frame"], repr(line["text"]))
    for m in g.player.monsters:
        points = {k: v for k, v in m.training_points.to_dict().items() if v}
        print("monster", monster_facts(m), "training", points)
    print("money", g.state()["money"], "errors", g.errors)


if part == "wild":
    # Route 1's own table, with its own factor.
    g = Game(party=[("rockitten", 5)])
    strong(g.player.monsters[0])
    g.run_event("set_environment grass", "random_encounter spyder_route1,100")
    g.wait_turn()
    foe = g.client.combat_session.players[1].monsters[0]
    print("foe", foe.slug, foe.level, "factor", foe.experience_modifier)
    g.play_battle()
    report(g)

elif part == "caught":
    # A caught monster keeps its factor, for what it gains itself.
    g = Game(party=[("rockitten", 30)], items={"tuxeball_majestic": 20})
    g.run_event("set_environment grass", "random_encounter spyder_route1,100")
    going = g.wait_turn()
    while going:
        g.client.combat_session.players[1].monsters[0].current_hp = 1
        going = g.use_item("Majestic Tuxeball")
    g.step(300)
    while not g.is_free():
        g.press("b", after=60)
    catch = g.player.monsters[-1]
    print("caught", monster_facts(catch), "factor", catch.experience_modifier, catch.acquisition)
    g.player.monsters[0].current_hp = 0
    strong(catch)
    catch.current_hp = catch.hp
    start = len(g.dialog_log)
    g.start_wild("rockat", 3)
    g.play_battle()
    report(g, start)
    saved = type(catch).from_save(catch.get_state())
    print("factor after saving and loading", saved.experience_modifier)

elif part in ("share", "share_fainted"):
    # Two attackers. With share_fainted the first one is down when the foe falls.
    g = fight([("rockitten", 10), ("budaye", 10), ("rockat", 10)], [("cardiling", 7, 5, 10)])
    foe = g.client.combat_session.players[1].monsters[0]
    foe.custom_stats.hp = 5000
    foe.set_stats()
    foe.current_hp = foe.hp
    first, second, _bench = g.player.monsters
    g.use_technique("Ram")
    if part == "share":
        g.choose("tuxemon")
        g.choose("Budaye")
        g.wait_turn()
    else:
        first.current_hp = 1
        for _ in range(20):
            if first.is_fainted:
                break
            g.use_technique()
        g.choose("Budaye")
        g.wait_turn()
    print("fainted", first.is_fainted, "attackers", g.client.combat_session.damage_tracker)
    strong(second)
    foe.current_hp = 1
    g.play_battle()
    report(g)

elif part == "trainer":
    # Three monsters, one winner: prizes add up and are paid at the end.
    g = fight([("rockitten", 12)], [("cardiling", 7, 5, 10), ("cataspike", 5, 5, 10), ("cataspike", 5, 5, 10)])
    strong(g.player.monsters[0])
    g.play_battle()
    report(g)

elif part == "levels":
    # Several levels at once, for a hurt monster.
    g = Game(party=[("rockitten", 5)], scale=5)
    hero = g.player.monsters[0]
    strong(hero)
    g.start_wild("rockat", 20)
    g.client.combat_session.players[1].monsters[0].set_experience_modifier(3)
    hero.current_hp = 40
    hero.individual_values.speed = hero.individual_values.hp = 0
    hero.set_stats()
    print("before", monster_facts(hero), hero.base_stats)
    foe = g.client.combat_session.players[1].monsters[0]
    foe.custom_stats.melee = foe.custom_stats.ranged = -500
    foe.set_stats()
    g.choose("fight")
    g.choose("Ram")
    g.wait_until(lambda: g.client.current_state.name == "LevelUpSummaryState", "the summary")
    g.step(30)
    print("summary", g.frame, hero._levelup_start_level, monster_facts(hero), hero.base_stats)
    g.shot("levels")
    g.wait_turn()
    report(g)
