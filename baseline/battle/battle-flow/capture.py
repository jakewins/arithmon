"""Order of turns, running, swapping, fainting and the ends of a battle. One part for each run."""

import sys
from collections import Counter

from driver import Game, monster_facts

part = sys.argv[1]
TRAINER = "spyder_route2_graf"
SCALE = 5 if part == "swap" else 1  # Text and menus are only right at 5.


def sides(g):
    return [player.monsters for player in g.client.combat_session.players]


def sturdy(*monsters):
    """So much health that no one faints."""
    for m in monsters:
        m.custom_stats.hp = 50000
        m.set_stats()
        m.current_hp = m.hp


def trainer(party, foes, **setup):
    g = Game(party=party, scale=SCALE, **setup)
    g.action("create_npc", TRAINER, 0, 0)
    for slug, level in foes:
        g.action("add_monster", slug, level, TRAINER, 5, 10)
    g.start_trainer(TRAINER)
    return g


def report(g, start=0):
    for line in g.dialog_log[start:]:
        hp = [line.get(side) for side in ("player", "enemy")]
        print("log", line["frame"], repr(line["text"]), *hp)
    results = {k: v for k, v in g.variables().items() if k.startswith(("battle", "run"))}
    print("variables", results, "money", g.state()["money"], "errors", g.errors)


if part == "order":
    # Both use Ram, a technique of normal speed. Only the speed of the monsters differs.
    g = Game(party=[("rockitten", 10)])
    g.start_wild("rockitten", 10)
    (mine, *_), (foe, *_) = sides(g)
    sturdy(mine, foe)
    for m in (mine, foe):
        m.moves.moves[:] = [t for t in m.moves.moves if t.slug == "ram"]
    for speeds in ((50, 200), (200, 50), (100, 100)):
        firsts = Counter()
        for m, speed in zip((mine, foe), speeds):
            m.base_stats.speed, m.base_stats.dodge = speed, 100
        for _ in range(12):
            start = len(g.dialog_log)
            hp = mine.current_hp, foe.current_hp
            g.use_technique("Ram")
            used = [line for line in g.dialog_log[start:] if "used Ram" in line["text"]]
            # The first text of the turn shows who has already lost health.
            hit_me = used[0]["player"]["rockitten"] < hp[0]
            hit_foe = used[0]["enemy"]["rockitten"] < hp[1]
            firsts["foe" if hit_me else "player" if hit_foe else "missed"] += 1
        print("speeds of player and foe", speeds, "first", dict(firsts))

elif part == "choices":
    # Which technique a wild monster picks: Ram is ready each turn, Boulder each second turn.
    g = Game(party=[("nut", 10)])
    g.start_wild("rockat", 3)
    (mine, *_), (foe, *_) = sides(g)
    sturdy(mine, foe)
    print("foe", [(t.slug, t.cooldown.duration) for t in foe.moves.moves])
    for _ in range(60):
        g.use_technique()
    used = [l["text"].split("\n")[0] for l in g.dialog_log if l["text"].startswith("Rockat used")]
    print("used", Counter(used), "twice in a row", Counter(a for a, b in zip(used, used[1:]) if a == b))

elif part == "run":
    g = Game(party=[("rockitten", 5)])
    g.set_variables({"method_escape": "never"})
    g.start_wild("rockat", 8)
    sturdy(*sides(g)[0], *sides(g)[1])
    for turn in range(2):
        g.choose("run")
        g.wait_turn()
        print("attempts", g.variables().get("run_attempts"))
    g.set_variables({"method_escape": "always"})
    g.choose("run")
    g.wait_turn()
    print("attempts", g.variables().get("run_attempts"))
    report(g)

elif part == "run_carry":
    # A failed attempt still counts in the next battle.
    g = Game(party=[("rockitten", 5)])
    g.set_variables({"method_escape": "never"})
    g.start_wild("rockat", 3)
    g.choose("run")
    g.wait_turn()
    foe = sides(g)[1][0]
    foe.current_hp = 1
    g.play_battle()
    g.start_wild("rockat", 3)
    print("attempts in the next battle", g.variables().get("run_attempts"))

elif part == "swap":
    g = trainer([("rockitten", 10), ("budaye", 10), ("grintot", 10)], [("cardiling", 7)])
    sturdy(sides(g)[1][0])
    print("menu", g.menu())
    g.shot("swap_menu")
    g.choose("tuxemon")
    g.wait_menu()
    g.shot("swap_party")
    print("party menu", g.menu())
    g.choose("Budaye")
    g.wait_turn()
    report(g)

elif part == "item":
    # A potion comes before any attack, also that of a slow monster.
    g = Game(party=[("rockitten", 5)], items={"potion": 1})
    g.start_wild("grintot", 5)
    mine = sides(g)[0][0]
    mine.current_hp = 40
    g.use_item("Potion", on="Rockitten")
    report(g)

elif part == "faint":
    # The player's monster faints, then the next; then the player loses to a wild monster.
    g = Game(party=[("rockitten", 3), ("budaye", 3)])
    g.start_wild("grintot", 12)
    foe = sides(g)[1][0]
    foe.custom_stats.speed = -500  # Slow, so it acts first.
    foe.set_stats()
    sturdy(foe)
    foe.moves.moves[:] = [t for t in foe.moves.moves if t.slug == "sand_spray"]
    while g.menu()["state"] != "MonsterMenuState":
        g.use_technique()
    print("menu", g.menu(), "turn", g.combat()["turn"])
    g.press("b")
    print("after cancel", g.menu()["state"])
    g.choose("Budaye")
    g.wait_turn()
    print("result", g.play_battle())
    report(g)

elif part == "both_fall":
    # Poison takes both: the player's last monster and the foe's last.
    g = trainer([("rockitten", 5)], [("rockat", 5)])
    mine, foe = sides(g)[0][0], sides(g)[1][0]
    for m in (mine, foe):
        m.moves.moves[:] = [t for t in m.moves.moves if t.slug == "ram"]
        m.base_stats.melee = 1
    g.use_technique()  # The foe chose its first technique before we took Boulder away.
    from tuxemon.status.status import Status

    for m in (mine, foe):
        m.status.apply_status(g.session, Status.create("poison", m))
        m.current_hp = 3
    print("statuses", monster_facts(mine), monster_facts(foe))
    g.choose("fight")
    g.choose("Ram")
    print("ended", not g.wait_turn())
    report(g)

elif part == "damage":
    # Health lost by a hit, next to the numbers that make it.
    g = Game(party=[("rockitten", 10)])
    for slug, level, name in (
        ("cataspike", 10, "Ram"),
        ("rockitten", 10, "Ram"),
        ("grintot", 10, "Mudslide"),
        ("cataspike", 10, "Mudslide"),
        ("rockitten", 10, "Assault"),
    ):
        g.start_wild(slug, level)
        (mine, *_), (foe, *_) = sides(g)
        sturdy(mine, foe)
        foe.moves.moves[:] = []  # Then it uses Struggle, which changes no stat.
        technique = next(t for t in mine.moves.moves if t.name == name)
        for _ in range(12):
            technique.cooldown.remaining = 0
            before, start = foe.current_hp, len(g.dialog_log)
            stats = mine.base_stats, foe.base_stats
            g.use_technique(name)
            texts = [l["text"] for l in g.dialog_log[start:] if l["text"].startswith("Rockitten used")]
            if foe.current_hp < before:
                kind = technique.range.value if hasattr(technique.range, "value") else technique.range
                print(slug, name, kind, "power", technique.power, "types", [t.slug for t in technique.types.current],
                      "on", [t.slug for t in foe.types.current], "level", mine.level, "lost", before - foe.current_hp,
                      "\n  mine", stats[0], "\n  foe", stats[1], texts[-1:])
                break
        g.set_variables({"method_escape": "always"})
        while g.combat() is not None:
            g.choose("run")
            g.wait_turn()
        g.wait_free()
    print("errors", g.errors)
