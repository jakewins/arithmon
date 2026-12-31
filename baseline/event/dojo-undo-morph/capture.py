"""capture.py <1|2> <party> <money> [key ...]: the two students of Fu, who undo a morph. See BASELINE.md.

The party is like "rockat:20,jemuar:36". A key is an option or a, b, up, down. "@name" at the end saves pictures."""

import signal
import sys

import floor
from driver import Game

signal.alarm(80)  # SDL swallows a plain kill of a run that hangs.
student, party, money, keys = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4:]
shot = keys.pop()[1:] if keys and keys[-1].startswith("@") else ""
g = Game(map="spyder_dojo1", tile=(6, 10), party=[(m.split(":")[0], int(m.split(":")[1])) for m in party.split(",")], money=money)


def facts(g: Game) -> list:
    return [(m.slug, m.level, m.name, m.stage.value, m.hp, m.current_hp, [t.slug for t in m.moves.current_moves]) for m in g.player.monsters]


floor.service(g, f"spyder_dojo_fu_student{student}" if student in "12" else "spyder_dojo_fu", keys, shot, facts)
g.step(120)
g.talk(f"spyder_dojo_fu_student{student}" if student in "12" else "spyder_dojo_fu")
print("spoken to again", g.read_dialogs()[: 9 if student == "fu" else 1], [e["sound"] for e in g.sound_log][-4:])
if "then" in shot:
    # Does it morph again by itself?
    first, seen = g.player.monsters[0], ["WorldState"]
    first.give_experience(6000)
    for _ in range(40):
        g.step(60)
        top = g.client.current_state.name
        if top not in seen:
            seen.append(top)
            print("after experience: level", first.level, top, g.dialog(), g.menu())
            if "Evolution" in top:
                g.shot("again")
                break
        if top != "WorldState":
            g.press("a")
print("errors", sorted(set(g.errors)))
