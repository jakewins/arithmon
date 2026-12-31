"""capture.py map | night | press | nurse | ways | route | doors: the tunnel south of Timber Town. See BASELINE.md."""

import signal
import sys

import floor
from driver import Game
from room import report_doors
from trainers import fights

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, args = sys.argv[1], sys.argv[2:]
HOME, NORTH = "spyder_tunnel", (14, 1)
g = Game(map="spyder_timber_town", tile=(14, 38), facing="down", party=[("rockitten", 60)], hour=23 if mode == "night" else 12, variables={"timberdantewarn": "yes", "timbermom": "yes"})
g.wait_free()
floor.calm(g)
g.key("down", True)
g.wait_until(lambda: g.map == HOME, "the tunnel", 10)
g.key("down", False)
g.wait_free()
print("arrives", g.tile, g.player.facing.value, "music", g.state()["music"])


def people() -> list:
    return [(n["slug"].removeprefix("spyder_tunnelb_"), n["x"], n["y"], n["facing"]) for n in g.npcs()]


if mode in ("map", "night"):
    g.step(30)
    print("npcs", people(), "environment", g.client.environment_manager.get_active_environment().data.slug)
    width, height = g.client.map_manager.map_size
    for y in range(height if mode == "map" else 0):
        print(f"{y:2d} " + " ".join(f"{g.exits((x, y), ignore_npcs=True) or '#':4}" for x in range(width)))
    floor.picture(g, "map" if mode == "map" else "map-night", 20)
if mode == "press":
    if args:  # From another part of the map: press 18 34
        g.teleport(HOME, (int(args[0]), int(args[1])), "down")
        g.wait_free()
        events = g.client.map_manager.events
        events[:] = [e for e in events if "Teleport" not in e.name]  # A turn on a door's tile leads away.
    floor.press(g)
if mode == "nurse":
    g.player.monsters[0].current_hp = 1
    g.action("set_monster_status", "", "poison")
    floor.talk(g, ["18,34", "spyder_tunnelb_nurse"])
    print("party", g.party(), "money", g.state()["money"], "wakes at", g.player.teleport_faint.map_name, g.player.teleport_faint.x, g.player.teleport_faint.y)
if mode == "doors":
    report_doors(g)
if mode == "ways":
    # On foot from Timber Town: what can be reached, and who is in the way.
    sight = {slug.removeprefix("spyder_tunnelb_"): fight["sight"] for slug, fight in fights(g).items()}
    print("sight", sight, people())
    doors = sorted({(t["x"], t["y"], t["to_map"]) for t in g.teleports()})
    for swim in ("no", "yes"):
        if swim == "yes":
            g.action("update_tile_properties", "surfable", 1)
        for x, y, to in doors:
            path = g.find_path([(x, y)])
            clear = g.find_path([(x, y)], avoid=sight["greta"])
            print("swims" if swim == "yes" else "on foot", "to", (x, y), to, path if path is None else len(path), "without Greta", clear if clear is None else len(clear))
if mode == "route":
    # The tunnel and the caves below it as one: who is in the way from door to door, and from where there is no way back.
    from driver import neighbor
    from walkability import moves

    BELOW = "spyder_tunnel_below"
    steps, doors, sight, still = {}, {}, {}, set()
    for name in (HOME, BELOW):
        g.teleport(name, (14, 1) if name == HOME else (7, 1), "down")
        g.wait_free()
        g.step(20)
        for tile, letters in moves(g).items():
            steps[name, tile] = [(name, neighbor(tile, c)) for c in letters]
        for t in g.teleports():
            doors[name, (t["x"], t["y"])] = (t["to_map"], (t["to_x"], t["to_y"]))
        sight |= {slug.removeprefix("spyder_tunnelb_"): {(name, t) for t in fight["sight"]} for slug, fight in fights(g).items() if fight["sight"]}
        still |= {(name, (n["x"], n["y"])) for n in g.npcs() if n["slug"].removeprefix("spyder_tunnelb_") not in ("iris", "tommy")}

    def flood(start: tuple, shut: set) -> dict:
        came, queue = {start: None}, [start]
        for at in queue:
            onward = [*steps.get(at, []), *([doors[at]] if at in doors else [])]  # A door works in one direction only.
            for to in onward:
                if to not in came and to not in shut and to not in still and to[0] in (HOME, BELOW):
                    came[to] = at
                    queue.append(to)
        return came

    outside = {k: v[0] for k, v in doors.items() if v[0] not in (HOME, BELOW)}
    starts = {"Timber Town": (HOME, (14, 0)), "Route 6": (HOME, (19, 34)), "Route 6, water": (HOME, (19, 29)), "Route E, water": (HOME, (19, 3)), "nurse": (HOME, (17, 33))}
    everywhere: dict = {}
    for swim in (False, True):
        if swim:
            g.teleport(HOME, (14, 1), "down")
            g.wait_free()
            g.action("update_tile_properties", "surfable", 1)
            for tile, letters in moves(g).items():
                steps[HOME, tile] = [(HOME, neighbor(tile, c)) for c in letters]
        for label, start in starts.items():
            for avoid in ([], *([n] for n in sight)):
                came = flood(start, {t for n in avoid for t in sight[n]})
                everywhere[label, swim] = came if not avoid else everywhere[label, swim]
                print("swims" if swim else "on foot", "from", label, "without", avoid, "->", sorted({f"{to} {k[1]}" for k, to in outside.items() if k in came}),
                      "caves", sorted(k[1] for k in doors if k[0] == HOME and k not in outside and k in came), "fossils", [n for n, t in (("shammer", (1, 38)), ("rhincus", (16, 34))) if (BELOW, t) in came])
        # The way on, for the shortest route, by its doors.
        came = everywhere["Timber Town", swim]
        for goal in ((HOME, (19, 34)), (BELOW, (1, 38)), (BELOW, (16, 34))):
            path, at = [], goal
            while at in came and at:
                path.append(at)
                at = came[at]
            print("  route to", goal, len(path), "steps over", [p for p in reversed(path) if p in doors])
        reach = everywhere["Timber Town", swim]
        stuck = [t for t in reach if not any(k in outside for k in flood(t, set()))]
        print("  tiles from which no door outside can be reached", len(stuck), stuck[:6])
print("errors", sorted(set(g.errors)))
