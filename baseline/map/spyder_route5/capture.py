"""capture.py map | night | press | talk [who] ... | nurse | grass <x,y> <path> | wild <x,y> <path>: Route 5. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, args = sys.argv[1], sys.argv[2:]
tile, hurt = (37, 9), mode == "nurse"
if mode in ("grass", "wild"):
    tile = tuple(map(int, args[0].split(",")))
g = Game(map="spyder_route5", tile=tile, facing="left", party=[("rockitten", 60), ("nut", 30)],
         hour=23 if mode in ("night",) or args[2:] == ["night"] else 12)
if mode not in ("grass", "wild"):
    floor.calm(g)
g.wait_free()
if mode in ("map", "night"):
    floor.picture(g, mode)
if mode == "press":
    floor.press(g)
if mode == "talk":
    floor.talk(g, args)
if hurt:
    for m in g.player.monsters:
        m.current_hp = 1
    print([(m["slug"], m["hp"]) for m in g.party()])
    for _ in range(2):
        g.talk("spyder_route5_nurse")
        print(g.tile, g.read_dialogs(), [(m["slug"], m["hp"]) for m in g.party()], "money", g.state()["money"])
if mode == "grass":
    g.teleport(g.map, tile)
    g.wait_free()
    floor.grass(g, args[1])
if mode == "wild":
    g.teleport(g.map, tile)
    g.wait_free()
    try:
        floor.wild(g, args[1], "wild")
    except RecursionError:
        # Upstream's game ends here: the giver of Lifeleech has fainted, and clearing the status calls itself.
        fight = g.combat()
        print("CRASH", fight["message"], [(who, [(m["slug"], m["hp"], m["status"]) for m in fight[who]["party"]]) for who in ("player", "enemy")])
print("errors", sorted(set(g.errors)))
