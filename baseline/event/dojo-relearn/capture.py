"""capture.py <monster:level[:technique,technique...]> <money> <visits> [key ...]: Xiang, who brings back a technique. See BASELINE.md.

A key is an option or a, b, up, down. "@name" at the end saves pictures."""

import signal
import sys

import floor
from driver import Game

signal.alarm(80)  # SDL swallows a plain kill of a run that hangs.
monster, money, visits, keys = sys.argv[1].split(":"), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
shot = keys.pop()[1:] if keys and keys[-1].startswith("@") else ""
g = Game(map="spyder_dojo1", tile=(19, 10), party=[(monster[0], int(monster[1])), ("nut", 10)], money=money)
first = g.player.monsters[0]
if len(monster) > 2:
    from tuxemon.technique.technique import Technique  # After Game has set upstream up.

    first.moves.current_moves[:] = [Technique.create(t) for t in monster[2].split(",")]
print("could learn by level", [(t.technique, t.level_learned) for t in first.moves.moveset])


def facts(g: Game) -> list:
    return [[t.slug for t in m.moves.current_moves] for m in g.player.monsters]


g.talk("spyder_dojo_xiang")
print("the first time", g.read_dialogs(shot=shot and f"{shot}-first"))
for _ in range(visits):
    floor.service(g, "spyder_dojo_xiang", keys, shot, facts)
    shot = ""
    g.step(120)
print("errors", sorted(set(g.errors)))
