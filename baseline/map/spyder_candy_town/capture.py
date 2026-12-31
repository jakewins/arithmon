"""capture.py <town|cafe|scoop|house1|house2|house3> map | night | press | doors | route | talk [who] | shop [night] | heal | guard: Candy Town and its rooms. See their BASELINE.md."""

import signal
import sys
from pathlib import Path

import floor
from driver import Game, neighbor
from room import report_doors
from walkability import moves

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
which, mode, args = sys.argv[1], sys.argv[2], sys.argv[3:]
START = {"town": (16, 6), "cafe": (8, 10), "scoop": (5, 9), "house1": (6, 6), "house2": (6, 6), "house3": (6, 6)}
g = Game(map=f"spyder_candy_{which}", tile=START[which], facing="up", party=[("rockitten", 60), ("nut", 30)], money=20000, hour=23 if "night" in sys.argv else 12,
         variables={"confiscation_candy": "yes", "confiscation_done": "yes"} if which == "town" else {})
g.out = Path(__file__).parent.parent / f"spyder_candy_{which}"
g.wait_free()
print("faint point", vars(g.player.teleport_faint), "seencandy", g.variables().get("seencandy"))
if mode in ("map", "night"):
    floor.picture(g, "map" if mode == "map" else "map-night", 10)
if mode == "press":
    if which == "town":
        events = g.client.map_manager.events
        events[:] = [e for e in events if "Teleport" not in e.name]  # A turn on a door's tile leads away.
    floor.press(g)
if mode == "doors":
    report_doors(g)
if mode == "talk":
    floor.talk(g, args)
if mode == "route":
    # Which doors can be reached from which, on foot and swimming.
    still = {(n["x"], n["y"]) for n in g.npcs()}
    doors: dict = {}
    for t in g.teleports():
        doors.setdefault((t["to_map"].removeprefix("spyder_"), t["x"] if t["y"] in (0, 39) else 0), set()).add((t["x"], t["y"]))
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

        groups: dict = {}
        for label, start in doors.items():
            came = flood(start)
            groups.setdefault(tuple(sorted(f"{n[0]} {n[1] or ''}".strip() for n, tiles in doors.items() if tiles & came)), []).append((label, len(came)))
        for reached, starts in groups.items():
            print("swims" if swim else "on foot", "from", starts, "->", reached)
        everything = set().union(*(flood(s) for s in doors.values()))
        ends = set().union(*doors.values())
        print("tiles with no way to any door", [t for t in sorted(everything) if not flood({t}) & ends][:12])
if mode == "shop":
    for tile, facing in (((3, 6), "left"), ((3, 4), "left"), ((1, 8), "up")):
        if g.find_path([tile]) is None:
            print("not reached", tile)
            continue
        g.walk_to(*tile)
        g.turn(facing)
        g.press("a")
        print("at", tile, g.read_dialogs())
        g.step(30)
        print("menu", (g.menu() or {}).get("options"), g.client.current_state.name)
        if g.menu():
            g.choose("Buy")
            g.step(40)
            g.shot(f"buy-{tile[1]}")
            print("buy", (g.menu() or {}).get("options"))
        for _ in range(4):
            g.press("b", after=30)
        g.wait_free()
if mode in ("heal", "guard"):  # In the cafe.
    from timeline import follow

    g.player.monsters[0].current_hp = 1
    if mode == "heal":
        g.walk_to(1, 6)
        g.turn("up")
        g.press("a")
    else:
        g.talk("spyder_greenwash_guard")
    follow(g, "")
    print("menu", g.menu())
    g.choose("yes")
    for _ in range(12):
        follow(g, "")
        g.step(60)
        if g.is_free() and "cafe" in g.map:
            break
    print("then", g.map, g.tile, g.state()["money"], [(m["slug"], m["hp"], m["max_hp"]) for m in g.party()], "wakes", vars(g.player.teleport_faint), "guard", g.variables().get("incident_greenwash"))
    if mode == "guard":
        floor.talk(g, ["spyder_greenwash_guard"])
print("errors", sorted(set(g.errors)))
