"""capture.py [world]: Boost Ranged in a battle, or in the world. See BASELINE.md."""

import sys

from driver import Game

g = Game(party=[("rockitten", 40), ("budaye", 20)], items={"boost_ranged": 3, "potion": 1}, scale=5)
first = g.player.monsters[0]


def average_damage(times: int = 300) -> float:
    """Of a ranged technique on the enemy, by upstream's own formula."""
    from tuxemon.formula import simple_damage_calculate
    from tuxemon.technique.technique import Technique

    enemy = g.client.combat_session.players[1].monsters[0]
    tech = Technique.create("fire_ball")
    return round(sum(simple_damage_calculate(tech, first, enemy)[0] for _ in range(times)) / times, 1)


def facts() -> str:
    return f"ranged {first.ranged}, in battle {first.get_combat_stats().ranged}, damage {average_damage()}"


item = g.player.bag.find_item("boost_ranged")
print("holdable", item.behaviors.holdable, "allowed", item.validate_monster(g.session, first))
if "world" in sys.argv:
    g.open_bag()
    g.choose("boost ranged")
    g.step(30)
    print("dialog", g.dialog(), "items", g.items())
    raise SystemExit
g.start_wild("nut", 5)
print("before:", facts())
print("bag", g.open_bag()["options"])
g.shot("bag")
g.press("b")
g.step(30)
for on in ("rockitten", "rockitten", "budaye"):
    g.use_item("boost ranged", on=on)
    print("used on", on, facts(), "items", g.items(), "the item's own", item.temporary_stat_boosts)
for line in g.dialog_log:
    print("log", line)
print("errors", g.errors)
