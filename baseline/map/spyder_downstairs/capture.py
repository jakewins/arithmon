"""The room below the bedroom: its picture, objects and doors. Mom is in baseline/event/mom-later-lines."""

from driver import Game
from room import map_picture, report_doors, report_events, report_presses, send_away

MAP = "spyder_downstairs"
g = Game(map=MAP, tile=(4, 5), facing="up", settle=False)
g.step(2)
print("on arrival", g.npcs(), "music", g.state()["music"])
map_picture(g, "map")
send_away(g, "spyder_papertown_mom", "Create Homemaker")
report_presses(g)
for name, tile, facing in (("sign", (1, 2), "up"), ("tv", (1, 5), "up")):
    g.walk_to(*tile)
    g.turn(facing)
    for _ in range(2):
        g.press("a")
        print(name, "from", tile, facing, g.read_dialogs(shot=name))
g.walk_to(5, 6)
g.walk_one("l")
g.step(60)
print("on the door tile by a step from the right:", g.map, g.tile, g.player.facing.value)
g.press("down", after=60)
g.wait_free()
print("then down:", g.map, g.tile, g.player.facing.value)
g.teleport(MAP, (4, 4))
report_doors(g)
report_events(g)
print("errors", g.errors)
