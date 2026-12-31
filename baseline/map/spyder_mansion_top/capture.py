"""capture.py map|press|talk|grass|wild [state]: the top floor of the mansion. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game

signal.alarm(110)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
PARTY = [("rockitten", 60), ("nut", 60)]
VARIABLES = {
    "taken": {"mansion_berry": "yes", "mansion_potion": "yes", "mansion_tmubuntu": "yes", "dojomagician": "yes"},
}
state = sys.argv[2] if len(sys.argv) > 2 else ""
g = Game(map="spyder_mansion_top", tile=(1, 16), party=PARTY, variables=VARIABLES.get(state), hour=22 if state == "night" else 12)
g.wait_free()
if mode == "map":
    floor.picture(g, f"map-{state}" if state else "map")
if mode == "press":
    floor.press(g)
if mode == "talk":
    for m in g.player.monsters:
        m.current_hp = 5
    floor.talk(g, sys.argv[3:], shots=not state)
    print("hp", [(m["hp"], m["max_hp"]) for m in g.party()])
if mode == "grass":
    floor.grass(g, "rl")
if mode == "wild":
    floor.wild(g, "rl", "wild")
print("errors", sorted(set(g.errors)))
