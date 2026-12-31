"""capture.py map | night | press <0|1|2> | talk | route | doors | cure: the sea between Paper Town and Candy Town. See BASELINE.md."""

import signal
import sys

import floor
from driver import DriverError, Game, neighbor
from room import report_doors
from trainers import fights
from walkability import moves

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
HOME = "spyder_routec"
g = Game(map="spyder_paper_town", tile=(1, 15), facing="left", party=[("rockitten", 60)], hour=23 if mode == "night" else 12,
         variables={"swimming": "yes", **({"hospitalcure": "yes"} if mode == "cure" else {})}, items={"surfboard": 1})
g.wait_free()
g.teleport(HOME, (38, 35), "left")
g.wait_free()
events = g.client.map_manager.events
events[:] = [e for e in events if not any(a.type == "random_encounter" for a in e.acts)]
g.step(60)
print("at", g.tile, "sprite", g.player.appearance_manager.state.sprite_name, "music", g.state()["music"], "wet", g.variables().get("swimming"))
if mode in ("map", "night"):
    floor.picture(g, "map" if mode == "map" else "map-night", 10)
if mode == "press":
    events[:] = [e for e in events if "Teleport" not in e.name]  # A turn on a door's tile leads away.
    floor.calm(g)
    from room import report_presses

    # On land, one island after the other: the sea is too large. `press 0` to `press 2` take a third each.
    steps, islands = moves(g), []
    wet = set(g.client.terrain_manager.get_all_tile_properties("surfable"))
    came, queue = {g.tile}, [g.tile]
    while queue:
        at = queue.pop()
        for to in (neighbor(at, letter) for letter in steps.get(at, "")):
            if to not in came:
                came.add(to)
                queue.append(to)
    land = came - wet
    while land:
        island, queue = set(), [min(land)]
        while queue:
            at = queue.pop()
            if at in land:
                land.remove(at)
                island.add(at)
                queue += [neighbor(at, letter) for letter in "udlr"]
        islands.append(sorted(island))
    for island in islands[int(sys.argv[2]) :: 3]:
        people = {(n["x"], n["y"]) for n in g.npcs()}
        free = [t for t in island if t not in people]
        g.teleport(HOME, free[0])
        g.wait_free()
        floor.calm(g)
        print("island from", free[0])
        report_presses(g, free)
if mode == "talk":
    # From nearby, with the water open: a way across the whole sea takes too long to find.
    for name, near in {"alpha": (30, 25), "beta": (12, 30)}.items():
        for _ in range(3):  # They swim about.
            g.teleport(HOME, near, "up")
            g.action("set_variable", "swimming:yes")
            g.action("update_tile_properties", "surfable", 1)
            g.wait_free()
            floor.calm(g)
            try:
                g.talk(f"spyder_searoutec_{name}")
            except DriverError as error:
                print(name, "not reached", str(error)[:80])
                continue
            g.step(20)
            print(name, g.read_dialogs())
            break
if mode == "doors":
    floor.calm(g)
    report_doors(g)
if mode in ("route", "cure"):
    # Which doors can be reached from which, and who can't be avoided. Wandering people are taken away.
    wander = ("river", "leek", "beech", "alpha", "beta")
    still = {(n["x"], n["y"]): n["slug"] for n in g.npcs() if n["slug"].rsplit("_", 1)[-1] not in wander}
    sight = {slug.rsplit("_", 1)[-1]: set(f["sight"]) for slug, f in fights(g).items() if f["sight"]}
    print("sight", {k: sorted(v) for k, v in sight.items()})
    print("stand", still)
    doors: dict = {}
    for t in g.teleports():
        doors.setdefault((t["to_map"].removeprefix("spyder_"), t["x"]), set()).add((t["x"], t["y"]))
    steps = moves(g)
    wet = set(g.client.terrain_manager.get_all_tile_properties("surfable"))
    print("open", len(steps), "wet and open", sum(bool(steps.get(t)) for t in wet))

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

    for label, start in doors.items():
        for name, tiles in {"nobody": set(), "all sights": set().union(*sight.values()), **sight}.items():
            came = flood(start, set(still) | tiles)
            print("from", label, "avoiding", name, "->", [n for n, t in doors.items() if t & came], len(came))
    everything = set().union(*(flood(s, set(still)) for s in doors.values()))
    ends = set().union(*doors.values())
    print("tiles with no way to any door", [t for t in sorted(everything) if not flood({t}, set(still)) & ends][:12])
    print("land that can be reached", len(everything - wet))
print("errors", sorted(set(g.errors)))
