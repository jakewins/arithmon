"""capture.py <center|scoop|house|cafe> map | press | talk [who] | shop [night]: the rooms of Timber Town. See their BASELINE.md."""

import signal
import sys
from pathlib import Path

import floor
from driver import Game

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
START = {"center": (6, 9), "scoop": (5, 9), "house": (6, 6), "cafe": (8, 10)}
mode = sys.argv[2]
g = Game(map=f"spyder_timber_{which}", tile=START[which], facing="up", party=[("rockitten", 60), ("nut", 30)], money=20000,
         hour=23 if "night" in sys.argv else 12)
g.out = Path(__file__).parent.parent / f"spyder_timber_{which}"
g.wait_free()
print("faint point", vars(g.player.teleport_faint))
if mode == "map":
    floor.picture(g, "map", 10)
if mode == "press":
    floor.press(g)
if mode == "talk":
    floor.talk(g, sys.argv[3:])
if mode == "shop":
    # Come in by the door: what the shop has by day and by night is settled then.
    g.teleport("spyder_timber_town", (14, 12), "up")
    g.wait_free()
    g.walk_one("u")
    g.wait_until(lambda: "scoop" in g.map, "the shop", 10)
    g.wait_free()
    for tile, facing in (((3, 6), "left"), ((1, 8), "up")):
        g.walk_to(*tile)
        g.turn(facing)
        g.press("a")
        print("at", tile, g.read_dialogs(), [n for n in g.npcs() if n["slug"] == "spyder_shopassistant"])
        g.step(30)
        print("menu", (g.menu() or {}).get("options"), g.client.current_state.name)
        if facing == "left":
            g.choose("Buy")
            g.step(40)
            g.shot("buy" if "night" not in sys.argv else "buy-night")
            print("list", (g.menu() or {}).get("options"), "daytime", g.variables().get("daytime"))
        economy = g.client.get_npc("spyder_shopassistant").economy
        print("economy", [(i.slug, i.price, i.cost, i.inventory, i.variables) for i in economy.model.items], economy.model.monsters)
        for _ in range(3):
            g.press("b", after=30)
        g.wait_free()
print("errors", sorted(set(g.errors)))
