"""capture.py <party> <money> <visits> [key ...]: Zhu, who changes a taste. See BASELINE.md.

The party is like "rockitten:10,rockat:20". A key is an option or a, b, up, down. "@name" at the end saves pictures. Without keys, <visits> is a seed: one visit for a cold taste."""

import signal
import sys

import floor
from driver import Game

signal.alarm(80)  # SDL swallows a plain kill of a run that hangs.
party, money, visits, keys = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
shot = keys.pop()[1:] if keys and keys[-1].startswith("@") else ""
g = Game(map="spyder_dojo1", tile=(16, 10), party=[(m.split(":")[0], int(m.split(":")[1])) for m in party.split(",")], money=money, seed=0 if keys else visits)


def facts(g: Game) -> list:
    return [(m.slug, m.taste_warm, m.taste_cold, {s: getattr(m, s) for s in ("hp", "melee", "ranged", "armour", "dodge", "speed")}) for m in g.player.monsters]


g.talk("spyder_dojo_zhu")
print("the first time", g.read_dialogs(shot=shot and f"{shot}-first"))
for _ in range(visits if keys else 1):
    floor.service(g, "spyder_dojo_zhu", keys or ["YES", "a", "TASTE COLD"], shot, facts)
    shot = ""
    g.step(120)
print("errors", sorted(set(g.errors)))
