"""capture.py <port|inn1|inn2|hill> map | night | press | doors [swim] | route | talk [who] | captain: Candy Port, its inn and Diamond Hill. See their BASELINE.md."""

import signal
import sys
from pathlib import Path

import floor
from driver import Game, neighbor
from room import report_doors
from walkability import moves

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
which, mode, args = sys.argv[1], sys.argv[2], sys.argv[3:]
NAME = {"port": "spyder_candy_port", "inn1": "spyder_candy_inn1", "inn2": "spyder_candy_inn2", "hill": "spyder_diamond_hill"}[which]
START = {"port": (22, 6), "inn1": (11, 9), "inn2": (5, 3), "hill": (18, 54)}[which]
captain = mode == "captain"
g = Game(map=NAME, tile=START, facing="down", party=[("rockitten", 60), ("nut", 30)], hour=23 if mode == "night" else 12, variables={"captainreturns": "yes", "seencandy": "yes"} if captain else {})
g.out = Path(__file__).parent.parent / NAME
g.wait_free()
if mode in ("map", "night"):
    floor.picture(g, "map" if mode == "map" else "map-night", 10)
if mode == "press":
    events = g.client.map_manager.events
    events[:] = [e for e in events if "Teleport" not in e.name and not e.name.startswith("Go ")]  # A turn on a door's tile leads away.
    floor.press(g)
if mode == "doors":
    if args:
        g.action("update_tile_properties", "surfable", 1)
    report_doors(g)
if mode == "talk":
    floor.talk(g, args)
if captain:
    print("captain", [(n["slug"], n["x"], n["y"], n["facing"]) for n in g.npcs() if "captain" in n["slug"]])
    g.talk("spyder_captain")
    print(g.read_dialogs(), g.menu())
if mode == "route":
    still = {(n["x"], n["y"]) for n in g.npcs()}
    doors: dict = {}
    for t in g.teleports():
        doors.setdefault((t["to_map"].removeprefix("spyder_"), t["x"]), set()).add((t["x"], t["y"]))
    for swim in (False, True):
        if swim:
            g.action("update_tile_properties", "surfable", 1)
        steps = moves(g)

        def flood(start: set) -> set:
            came, queue = set(start), list(start)
            while queue:
                at = queue.pop()
                for letter in steps.get(at, ""):
                    to = neighbor(at, letter)
                    if to not in came and to not in still:
                        came.add(to)
                        queue.append(to)
            return came

        for label, start in {**doors, "here": {START}, **({"the landing": {(37, 13)}} if which == "port" else {})}.items():
            came = flood(start)
            print("swims" if swim else "on foot", "from", label, "->", [n for n, tiles in doors.items() if tiles & came], len(came))
        everything = set().union(*(flood(s) for s in doors.values()))
        ends = set().union(*doors.values())
        print("tiles with no way to any door", [t for t in sorted(everything) if not flood({t}) & ends][:12])
print("errors", sorted(set(g.errors)))
