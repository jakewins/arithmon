"""The office in Billie's house: its picture, its one object and its door."""

from driver import Game
from room import map_picture, report_doors, report_events, report_presses

g = Game(map="spyder_paper_rival_office", tile=(5, 3), facing="left")
print("music", g.state()["music"], "npcs", g.npcs())
map_picture(g, "map")
report_presses(g)
g.walk_to(2, 5)
g.turn("up")
for _ in range(2):
    g.press("a")
    print("haiku", g.read_dialogs(shot="haiku"))
g.walk_to(5, 3)
report_doors(g)
report_events(g)
print("errors", g.errors)
