from pathlib import Path

from driver import Game
from walkability import export

HERE = Path(__file__).parent
TOWN = "spyder_paper_town"

g = Game(map=TOWN, tile=(20, 13))
print("music", g.state()["music"], "npcs", g.npcs())

for name, tile in {
    "north_west": (9, 3),
    "north_exit": (14, 3),
    "north_east": (28, 3),
    "south_west": (5, 13),
    "mart": (19, 13),
    "south_east": (28, 13),
}.items():
    g.teleport(TOWN, tile)
    g.step(30)
    g.shot(name)

g.teleport(TOWN, (20, 13))
g.walk_to(30, 16)  # A real walk along the south edge, where upstream lets the player onto trees.
g.shot("south_tree_row")
print("walked to", g.tile, "from there:", g.exits(g.tile))

# Read each sign from the first tile next to it where the player can stand.
for name, (x, y) in {
    "town_sign": (12, 1),
    "home_sign": (12, 6),
    "daycare_sign": (16, 4),
    "mart_sign": (16, 12),
    "repairs_sign": (4, 15),
}.items():
    sides = {"up": (x, y + 1), "down": (x, y - 1), "left": (x + 1, y), "right": (x - 1, y)}
    facing, at = next((facing, at) for facing, at in sides.items() if g.exits(at))
    g.teleport(TOWN, at)
    g.turn(facing)
    g.press("a")
    print("sign", name, (x, y), "read from", at, g.read_dialogs(shot=name))

for door in g.teleports(active_only=True):
    if door["x"] == 0:
        continue  # The west edge is water: no step on foot leads onto it.
    arrived = g.go_through(door)
    print("door", door, "->", arrived, "facing", g.state()["facing"])
    g.teleport(TOWN, (20, 13))
    g.wait_free()

print("errors", g.errors)
print("reach", len(export(g, HERE, verify=True)["reachable"]))
