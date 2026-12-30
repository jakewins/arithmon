"""The ground floor of Billie's house: its picture, objects and doors. The scenes are in baseline/event/billie-*."""

from driver import Game
from room import map_picture, report_doors, report_events, report_presses

g = Game(map="spyder_paper_rival_downstairs", tile=(1, 9), facing="up")
print("music", g.state()["music"], "npcs", g.npcs())
map_picture(g, "map")
report_presses(g)
g.set_variables({"billie_grandma": "no"})
print("with billie_grandma set:")
report_presses(g, [(7, 9), (8, 8), (10, 9), (8, 11), (9, 11)])
g.set_variables({"billie_grandma": None})
report_doors(g)
report_events(g)
print("errors", g.errors)
