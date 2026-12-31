"""capture.py map | night | press: Route D. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
g = Game(map="spyder_flower_city", tile=(26, 38), facing="down", party=[("rockitten", 60)], hour=23 if mode == "night" else 12,
         variables={"swimming": "yes"})  # The way out of the city is on the river.
g.wait_free()
g.key("down", True)
g.wait_until(lambda: g.map == "spyder_routed", "the door", 10)
g.key("down", False)
# Without the monsters of the water.
g.client.map_manager.events[:] = [e for e in g.client.map_manager.events if not any(a.type == "random_encounter" for a in e.acts)]
g.wait_free()
g.step(60)
print("arrives", g.tile, g.player.facing.value, "music", g.state()["music"], "sounds", [e["sound"] for e in g.sound_log][-4:])
if mode in ("map", "night"):
    floor.picture(g, mode, 5)
    print("music starts", sum(e["name"] == "Play Music" for e in g.event_log))
if mode == "press":
    floor.press(g)
print("errors", sorted(set(g.errors)))
