"""capture.py: the house of the Achievement Maniac in the City Park. See BASELINE.md."""

from driver import Game
from room import map_picture, report_doors, report_events, report_presses, send_away

HOUSE = "spyder_citypark_house1"
g = Game(map="spyder_citypark", tile=(36, 4), facing="up")
g.wait_free()
g.walk_one("u")
g.wait_until(lambda: g.map == HOUSE and g.is_free(), "the house")
g.step(20)
print("arrived", g.tile, g.player.facing.value, "music", g.state()["music"], "npcs", g.npcs())
map_picture(g, "map")
seen = set()
for _ in range(60 * 60):
    g.step()
    seen |= {(n["x"], n["y"]) for n in g.npcs()}
print("in a minute he is on", len(seen), "tiles", sorted(seen))
send_away(g, "spyder_citypark_house_maniac", "Create Maniac")
report_presses(g)
g.walk_to(6, 6)
report_doors(g)
report_events(g)
print("errors", g.errors)
