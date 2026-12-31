"""capture.py: the screens of Omnichannel, from the PC on the second floor to the nurse behind them. See BASELINE.md."""

import signal

from driver import Game
from floor import calm

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
UP, HALL = "spyder_omnichannel2", "spyder_omnichannel1"
g = Game(map=HALL, tile=(9, 20), facing="up", party=[("rockitten", 90)], variables={"hospitalcure": "yes"})
g.wait_free()


def door(tile, key, to) -> None:
    calm(g)
    g.walk_to(*tile)
    g.key(key, True)
    g.wait_until(lambda: g.map == to, to, 10)
    g.key(key, False)
    g.wait_free()
    calm(g)
    print("by the stairs to", g.map, g.tile, g.player.facing.value)


print("before: people", [(n["slug"], n["x"], n["y"]) for n in g.npcs()], "steps up", [g.walk_one("u") for _ in range(3)], g.tile)
g.press("a", after=10)
print("A at", g.tile, g.read_dialogs(shot="shut"))
print("nurse in reach", g.find_path([(3, 17)]) is not None)
for slug in ("schwartz", "tohei", "enforcer"):
    g.action("set_battle", "player", "won", f"spyder_omnichannel_{slug}")
g.teleport(UP, (1, 18), "up")
g.wait_free()
calm(g)
g.press("a", after=10)
print("PC", g.read_dialogs(shot="pc"), g.variables().get("omnichannel1wall"), "threats now on", [e.name for e in g.client.map_manager.events if e.name == "Threats"])
door((2, 12), "down", HALL)
print("after: people", [(n["slug"], n["x"], n["y"]) for n in g.npcs()], "way to the nurse", g.find_path([(3, 17)]))
g.teleport(HALL, (9, 20), "up")
g.wait_free()
calm(g)
g.shot("open")
g.walk_to(3, 17)
g.turn("left")
g.press("a", after=30)
print("nurse", g.read_dialogs(shot="nurse"), g.items())
g.press("a", after=30)
print("again", g.dialog(), g.items())
print("errors", sorted(set(g.errors)))
