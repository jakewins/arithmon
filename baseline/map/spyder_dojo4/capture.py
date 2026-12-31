"""capture.py map|press: the top floor of the dojo. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game

signal.alarm(110)  # SDL swallows a plain kill of a run that hangs.
g = Game(map="spyder_dojo4", tile=(11, 9), party=[("rockitten", 10)], variables={"tuintro": "yes", "billie_choice": "budaye"})
g.wait_free()
if sys.argv[1] == "map":
    floor.picture(g)
    print("billie_choice", g.variables().get("billie_choice"))
if sys.argv[1] == "press":
    floor.press(g)
print("errors", sorted(set(g.errors)))
