"""One Game per process: capture.py stats | rolls | billie <seed> | tasteful | gender"""

import sys
from collections import Counter

from driver import Game

part = sys.argv[1]
STATS = ("hp", "armour", "dodge", "melee", "ranged", "speed")


def stats(monster) -> dict[str, int]:
    return {name: getattr(monster.base_stats, name) for name in STATS}


if part == "stats":
    g = Game(party=[("rockitten", 5)])
    from tuxemon.taste import Taste

    monster = g.player.monsters[0]
    # The values are the same every time without the random part (0 to 15 for each value).
    for name in STATS:
        setattr(monster.individual_values, name, 0)
    for slug, level in (("rockitten", 5), ("rockitten", 50), ("propellercat", 20)):
        if monster.slug != slug:
            g.action("add_monster", slug, level)
            monster = g.player.monsters[-1]
            for name in STATS:
                setattr(monster.individual_values, name, 0)
        monster.set_level(level, monster.level)
        monster.taste_warm = monster.taste_cold = "tasteless"
        monster.set_stats()
        plain = stats(monster)
        print(slug, level, "no taste", plain)
        for taste in Taste.get_all_tastes().values():
            if taste.slug == "tasteless":
                continue
            monster.taste_warm = monster.taste_cold = "tasteless"
            setattr(monster, f"taste_{taste.taste_type}", taste.slug)
            monster.set_stats()
            changed = {k: f"{plain[k]} -> {v}" for k, v in stats(monster).items() if v != plain[k]}
            print(" ", taste.taste_type, taste.slug, repr(taste.name), changed)
        monster.taste_warm, monster.taste_cold = "salty", "sweet"
        monster.set_stats()
        print("  salty and sweet: melee", plain["melee"], "->", stats(monster)["melee"])

if part == "rolls":
    g = Game()
    from tuxemon.monster.monster import Monster

    made = [Monster.spawn_base("rockitten", 5) for _ in range(6000)]
    print("warm", sorted(Counter(m.taste_warm for m in made).items()))
    print("cold", sorted(Counter(m.taste_cold for m in made).items()))
    print("gender", Counter(m.gender.value for m in made))
    values = [m.individual_values.melee for m in made]
    print("random part of melee", min(values), "to", max(values))

if part == "billie":
    g = Game(
        map="spyder_paper_town",
        tile=(25, 9),
        party=[("tweesher", 5)],
        variables={"firstfightdue": "yes", "firstfightend": None, "mymonchoice": "tweesher"},
        settle=False,
        seed=int(sys.argv[2]),
        scale=5 if sys.argv[2] == "0" else 1,
    )
    g.wait_until(lambda: any(n["slug"] == "spyder_billie" for n in g.npcs()), "Billie")
    g.read_dialogs()
    g.wait_turn()
    first = g.client.get_npc("spyder_billie").monsters[0]
    print("seed", sys.argv[2], first.name, first.gender.value, first.gender_symbol, first.taste_warm, first.taste_cold)
    print("my own", g.player.monsters[0].gender.value)
    if sys.argv[2] == "0":
        g.shot("billie", full=True)

if part == "tasteful":
    g = Game(party=[("rockitten", 5)])
    monster = g.player.monsters[0]
    g.action("set_variable", f"mine:{monster.instance_id.hex}")
    for warm_or_cold in ("warm", "cold", "warm"):
        before = monster.taste_warm, monster.taste_cold, stats(monster), monster.current_hp
        g.action("change_taste", "mine", warm_or_cold, "random")
        print(warm_or_cold, before, "->", (monster.taste_warm, monster.taste_cold, stats(monster), monster.current_hp))

if part == "gender":
    # What the player sees of the gender: the party, the battle.
    g = Game(party=[("rockitten", 5), ("budaye", 5), ("nut", 5)], scale=5)
    for monster, gender in zip(g.player.monsters, ("male", "female", "neuter")):
        g.set_variables({"it": monster.instance_id.hex})
        g.action("set_monster_attribute", "it", "gender", gender)
    g.press("menu", after=30)
    g.choose("tuxemon")
    g.step(30)
    g.shot("gender-party")

print("errors", sorted(set(g.errors)))
