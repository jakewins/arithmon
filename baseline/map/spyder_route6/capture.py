"""capture.py map | night | press | route | doors | grass | grassnight: Route 6, south of the tunnel. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game, neighbor
from room import report_doors
from trainers import fights
from walkability import moves

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
HOME, WEST = "spyder_route6", (1, 14)
done = {} if mode in ("map", "night") else {"route6billie": "yes"}
g = Game(map=HOME, tile=WEST, facing="right", party=[("propellercat", 90), ("possessun", 90)], hour=23 if "night" in mode else 12, variables=done)
g.wait_free()


def people() -> list:
    return [(n["slug"].removeprefix("spyder_route6_"), n["x"], n["y"], n["facing"]) for n in g.npcs()]


if mode in ("map", "night"):
    print("npcs", people())
    width, height = g.client.map_manager.map_size
    for y in range(height if mode == "map" else 0):
        print(f"{y:2d} " + " ".join(f"{g.exits((x, y), ignore_npcs=True) or '#':4}" for x in range(width)))
    events = g.client.map_manager.events
    events[:] = [e for e in events if not e.name.startswith("Billie")]
    floor.picture(g, "map" if mode == "map" else "map-night", 20)
if mode == "press":
    events = g.client.map_manager.events
    events[:] = [e for e in events if "Teleport" not in e.name]  # A turn on a door's tile leads away.
    floor.calm(g)
    floor.press(g)
if mode == "doors":
    floor.calm(g)
    report_doors(g)
if mode in ("grass", "grassnight"):
    g.teleport(HOME, (15, 9), "right")
    g.wait_free()
    print("at", g.tile, "exits", g.exits(g.tile))
    floor.grass(g, "rl", steps=600)
    floor.wild(g, "rl", mode)
if mode == "route":
    # From each door: which doors can be reached, on foot and swimming, and who is in the way.
    still = {(n["x"], n["y"]): n["slug"] for n in g.npcs() if n["slug"].rsplit("_", 1)[-1] not in ("frances", "ping")}
    sight = {slug.removeprefix("spyder_route6_"): set(fight["sight"]) for slug, fight in fights(g).items() if fight["sight"]}
    print("sight", {k: sorted(v) for k, v in sight.items()})
    print("stand", still)
    doors: dict = {}
    for t in g.teleports():
        doors.setdefault(f"{t['to_map'].removeprefix('spyder_')}{'' if t['x'] else ' water' if t['y'] < 12 else ' land'}{' ' + str(t['x']) if t['x'] else ''}", set()).add((t["x"], t["y"]))
    print("doors", doors)

    def flood(start: set, shut: set) -> set:
        came, queue = set(start), list(start)
        while queue:
            at = queue.pop()
            for letter in steps.get(at, ""):
                to = neighbor(at, letter)
                if to not in came and to not in shut:
                    came.add(to)
                    queue.append(to)
        return came

    everybody = {**sight, "all but Billie": set().union(*(tiles for name, tiles in sight.items() if "billie" not in name))}
    for swim in (False, True):
        if swim:
            g.action("update_tile_properties", "surfable", 1)
        steps = moves(g)
        for label, start in doors.items():
            if label.endswith(("15", "16", "17", "18", "19", "34")):
                continue  # Side by side with 14 and 33.
            for avoid in ("", *everybody):
                for gone in ((), ("spyder_route6_gunner",), ("spyder_route6_rigel",), ("spyder_log",)) if not avoid else ((),):
                    shut = {t for t, slug in still.items() if slug not in gone} | (everybody[avoid] if avoid else set())
                    came = flood(start, shut)
                    print("swims" if swim else "on foot", "from", label, "without" if avoid else "", avoid, "gone" if gone else "", *gone, "->", [name.removeprefix("candy_town ") for name, tiles in doors.items() if tiles & came], len(came))
        everything = set().union(*(flood(start, set(still)) for start in doors.values()))
        ends = set().union(*doors.values())
        stuck = sorted(t for t in everything if not flood({t}, set(still)) & ends)
        print("tiles with no way to any door", len(stuck), stuck[:12])
print("errors", g.errors)
