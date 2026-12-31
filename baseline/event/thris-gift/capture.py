"""capture.py strength|strategy|back [party size]: what Riddler Thri gives. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow

signal.alarm(110)  # SDL swallows a plain kill of a run that hangs.
answer, size = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 2
THRI = "spyder_dojo_thri"
g = Game(map="spyder_dojo4", tile=(11, 5), facing="up", party=[("rockitten", 90)] + [("nut", 90)] * (size - 1))
g.wait_free()


def gift() -> str:
    store = g.player.monster_boxes
    boxes = {box: [(m.slug, m.level) for m in store.get_monsters(box)] for box in store.get_box_ids("monster") if store.get_monsters(box)}
    return f"party {[(m['slug'], m['level']) for m in g.party()]} boxes {boxes} {({k: g.variables().get(k) for k in ('dojothrichoice', 'thriquestion', 'dojothrimonster')})}"


g.talk(THRI)
g.read_dialogs()
g.wait_turn()
print(g.play_battle(120))
follow(g, "after")
print("menu", g.wait_menu())
if answer == "back":
    g.press("b", after=30)
    print("after going back", g.menu(), g.brief())
else:
    g.choose(answer.upper())
follow(g, answer)
g.wait_free()
g.step(60)
print(gift())
g.walk_to(11, 4) if g.tile != (11, 4) else None
g.talk(THRI)
g.step(60)
print("spoken to again:", g.read_dialogs() if g.dialog() else "says nothing", g.menu())
print(gift())
npc = g.player.monsters[-1]
print("last monster", npc.slug, npc.level, npc.gender.value, [t.slug for t in npc.moves.current_moves])
print("errors", sorted(set(g.errors)))
