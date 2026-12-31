"""capture.py map | night | press [x,y] | water | talk [who] | grass <x,y> <path> [night] | wild <x,y> <path> [night]: Dryad's Grove. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, args = sys.argv[1], sys.argv[2:]
tile = tuple(map(int, args[0].split(","))) if mode in ("grass", "wild") or (mode == "press" and args) else (36, 30)
g = Game(map="spyder_dryadsgrove", tile=tile, party=[("rockitten", 60), ("nut", 60)], hour=23 if mode == "night" or "night" in args else 12)
if mode not in ("grass", "wild"):
    floor.calm(g)
g.wait_free()
if mode in ("map", "night"):
    floor.picture(g, mode)
if mode == "press":
    floor.press(g)
if mode == "water":
    # Swim through each door on the water, and ashore from where it lands.
    g.set_variables({"swimming": "yes"})
    for door, letter in (((33, 0), "u"), ((34, 0), "u"), ((3, 39), "d"), ((7, 39), "d"), ((11, 39), "d"), ((15, 39), "d")):
        g.teleport("spyder_dryadsgrove", door, "down" if letter == "u" else "up")
        floor.calm(g)
        g.wait_free()
        shore = [t for t in ((18, 33), (33, 14)) if g.find_path([t]) is not None]
        print("from", door, "ashore at", shore, end=" ")
        g.key("up" if letter == "u" else "down", True)
        g.wait_until(lambda: g.map != "spyder_dryadsgrove", "the door", 10)
        g.key("up" if letter == "u" else "down", False)
        g.wait_free()
        print("->", g.map, g.tile, g.player.facing.value)
if mode == "talk":
    floor.talk(g, args)
if mode in ("grass", "wild"):
    if not args[1] or not set(args[1]) <= set("lrud"):
        raise SystemExit("the path is made of l, r, u and d")
    if mode == "grass":
        floor.grass(g, args[1])
    else:
        try:
            floor.wild(g, args[1], "wild-night" if "night" in args else "wild")
        except RecursionError:
            print("CRASH, as on Route 5: baseline/map/spyder_route5")
print("errors", sorted(set(g.errors)))
