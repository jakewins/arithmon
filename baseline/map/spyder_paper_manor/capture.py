"""The manor: its picture, Princeton and the door."""

from driver import Game
from room import map_picture, report_doors, report_events, report_presses

g = Game(map="spyder_paper_manor", tile=(6, 6), facing="up")
print("music", g.state()["music"], "npcs", g.npcs())
map_picture(g, "map")
report_presses(g)
for _ in range(2):
    g.talk("spyder_papermanor_princeton")
    print("princeton", g.npcs(), "player", g.tile, g.read_dialogs(shot="princeton"))
g.step(600)
print("10 s later", g.npcs())
g.walk_to(6, 6)
report_doors(g)
report_events(g)
print("errors", g.errors)
