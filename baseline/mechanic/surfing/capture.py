"""capture.py ask [board] | stay | save | lose [cafe] | wild <hour> | speed | waters [map] | bridge <map> <x,y> <udlr> | doors <map>... | flip <map>... | cross <map> <x,y> <udlr>: swimming with the surfboard. See BASELINE.md."""

import signal
import sys

import floor
from driver import DIR_NAMES, Game, neighbor

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, args = sys.argv[1], sys.argv[2:]
HOME = "spyder_paper_town"
# The captain has mended the bridge, so that (4,15) is free.
hour = int(args[0]) if mode == "wild" else 12
g = Game(map=HOME, tile=(6, 14), party=[("rockitten", 5 if mode == "lose" else 80)], hour=hour, items={} if mode == "ask" and not args else {"surfboard": 1})
g.wait_free()


def look() -> str:
    environment = g.client.environment_manager.get_active_environment()
    return (f"{g.map} {g.tile} {g.player.facing.value} sprite {g.player.appearance_manager.state.sprite_name} "
            f"swimming {g.variables().get('swimming')} environment {environment and environment.data.slug} music {g.state()['music']}")


def water() -> set:
    return set(g.client.terrain_manager.get_all_tile_properties("surfable"))


def shores() -> list:
    """Each tile on land from which a step leads into the water, once it is open, that can be reached from here."""
    wet, found = water(), []
    width, height = g.client.map_manager.map_size
    for x in range(width):
        for y in range(height):
            if (x, y) in wet or not g.exits((x, y), ignore_npcs=True):
                continue
            found += [((x, y), d) for d in "udlr" if neighbor((x, y), d) in wet]
    return found


def ask(answer: str | None, shot: str | None = None) -> None:
    g.press("a")
    print("  asks", g.read_dialogs(shot=shot), (g.menu() or {}).get("options"), (g.menu() or {}).get("selected"))
    if not g.menu():
        return
    g.step(40)  # The menu takes no key while it opens.
    g.choose(answer) if answer else g.press("b", after=30)
    g.wait_free()
    g.step(10)
    print(" ", answer or "cancel", "->", look())


def to_shore():
    tile, d = next((t, d) for t, d in shores() if g.find_path([t]) is not None)
    g.walk_to(*tile)
    g.turn(DIR_NAMES[d])
    print("shore", tile, d, look())
    return tile, d


if mode == "ask":
    tile, d = to_shore()
    print("  a step:", g.walk_one(d), g.tile)
    ask(None, "ask")
    if args:
        ask("no")
        print("  a step:", g.walk_one(d), g.tile)
        ask("yes")
        print("  a step:", g.walk_one(d), look())
        g.shot("swim")
        for other in "udlr":
            if g.walk_one(other) and g.tile in water():
                g.shot(f"swim-{DIR_NAMES[other]}")
                print("  ", other, look())
        g.press("a")
        print("  A in the water:", g.read_dialogs() if g.dialog() else "nothing", look())
        g.walk_to(*tile)
        g.step(10)
        print("  on land:", look())
        g.turn(DIR_NAMES[d])
        print("  a step:", g.walk_one(d), g.tile)
        ask("yes")
if mode == "stay":
    # YES, and then not into the water.
    tile, d = to_shore()
    ask("yes")
    g.walk_to(6, 14)
    print("away:", look())
    g.teleport("spyder_downstairs", (4, 6))
    g.wait_free()
    g.teleport("spyder_leather_town", (17, 19))
    g.wait_free()
    g.step(10)
    print("another town:", look(), "open", {g.client.map_manager.surface_map[t]["surfable"] for t in water()})

def swim() -> tuple:
    """Into the water with real keys."""
    tile, d = to_shore()
    ask("yes")
    print("  a step:", g.walk_one(d), look())
    return tile, d


def far(n: int) -> None:
    """To a tile of the water that is n steps away."""
    wet = water()
    for t in sorted(wet):
        path = g.find_path([t])
        if path is not None and len(path) >= n:
            return g.walk_to(*t)


if mode == "speed":
    for kind in ("land", "land, run", "water", "water, run"):
        way = "left" if kind.startswith("land") else "down"
        if kind == "land, run":
            g.teleport(HOME, (6, 14))
            g.wait_free()
        if way == "down":
            g.teleport(HOME, (6, 14))
            g.wait_free()
            swim()
        g.key("b", kind.endswith("run"))
        g.key(way, True)
        at, begun, tiles = g.tile, None, 0
        for frame in range(300):
            g.step(1)
            if g.tile != at:
                at, tiles = g.tile, tiles + 1
                begun = begun if begun is not None else frame
                last = frame
        g.key(way, False)
        g.key("b", False)
        print(kind, tiles, "tiles, frames for one", (last - begun) / max(tiles - 1, 1), look())
if mode == "save":
    floor.calm(g)
    g.set_variables({})
    swim()
    g.press("menu")
    print("menu", g.wait_menu()["options"])
    g.choose("save")
    g.wait_menu()
    g.press("a", after=20)
    if not g.dialog():
        g.choose("overwrite")
    print("saved", g.dialog())
    g.next_page()
    g.press("b", after=30)
    saved = look()
    g.press("b", after=30)
    g.teleport("spyder_bedroom", (5, 5))
    g.wait_free()
    for start in ("the world", "the title"):
        g.press("menu")
        if start == "the title":
            g.wait_menu()
            g.choose("exit")
            g.step(60)
            print("title", g.wait_menu())
        g.wait_menu()
        g.choose("load")
        g.wait_menu()
        g.press("a", after=2)
        g.wait_free()
        g.step(60)
        floor.calm(g)
        print("saved", saved)
        g.player = g.session.player  # Another one after the title.
        print("loaded from", start, look(), "exits", g.exits(g.tile))
        print("  back to land:", (g.walk_to(6, 14), g.step(10), look())[2])
        g.teleport("spyder_bedroom", (5, 5))
        g.wait_free()
if mode == "lose":
    if args:
        g.action("set_teleport_faint", "player", "spyder_cotton_cafe.tmx", 1, 10)
    swim()
    g.start_wild("tweesher", 26, "ocean")
    print(g.play_battle())
    g.wait_free()
    g.step(120)
    print("lost", look(), g.party())
if mode == "wild":
    events = g.client.map_manager.events
    events[:] = [e for e in events if not any(a.type == "random_encounter" for a in e.acts) or e.name == f"Swim Encounters {'Night' if hour > 20 else 'Day'}"]
    tile, d = to_shore()
    ask("yes")
    g.walk_one(d)
    floor.grass(g, "du")
    g.drawing = True
    floor.wild(g, "du", f"wild-{hour}")
    print(look())
if mode == "waters":
    # Every map with water: how it is joined to the land and to the doors.
    from walkability import MAPS, arrivals, moves

    todo = args or [p.stem for p in sorted(MAPS.glob("spyder_*.tmx"))]
    g.drawing = False
    for name in todo:
        g.set_variables({"swimming": "no"})
        try:
            g.teleport(name, (1, 1))
            g.step(30)
        except Exception as error:  # noqa: BLE001
            print(name, "cannot be opened", error)
            continue
        wet = water()
        if not wet:
            continue
        g.action("update_tile_properties", "surfable", 1)
        allowed = moves(g)
        doors = {(t["x"], t["y"]) for t in g.teleports()}
        ways = {t: [neighbor(t, d) for d in ds] for t, ds in allowed.items()}
        back: dict = {}
        for t, to in ways.items():
            for n in to:
                back.setdefault(n, set()).add(t)

        def flood(starts, graph) -> set:
            seen, queue = set(starts), list(starts)
            while queue:
                for n in graph.get(queue.pop(), ()):
                    if n not in seen:
                        seen.add(n)
                        queue.append(n)
            return seen

        starts = [t for t in arrivals(name) if t in ways]
        seen = flood(starts, ways)
        safe = flood({d for d in doors if d in seen} | set(starts), back)
        land = [t for t in seen if t not in wet]
        shut = sorted((t, d) for t in land for d in "udlr" if neighbor(t, d) in wet and d not in allowed[t])
        print(name, "water", len(wet), "swims in", len(seen & wet), "steps in", sum(n in wet for t in land for n in ways[t]), "steps out", sum(n not in wet for t in seen & wet for n in ways.get(t, ())),
              "asks but no way in", len(shut), shut[:3], "no way to a door from", sorted(seen - safe)[:12], "doors in water", len(doors & wet & seen))
if mode == "bridge":
    # Beside a bridge or a wall the question comes too, but there is no way in: <map> <x,y> <udlr>.
    g.teleport(args[0], tuple(map(int, args[1].split(","))))
    g.wait_free()
    g.face(DIR_NAMES[args[2]])
    g.step(10)
    ask("yes")
    print("  a step:", g.walk_one(args[2]), look())
if mode == "doors":
    # Where the water leads: every door in the water of a map.
    for name in args:
        g.teleport(name, (1, 1))
        g.step(30)
        wet, to = water(), {}
        for t in g.teleports():
            if (t["x"], t["y"]) in wet:
                to.setdefault(t["to_map"], []).append((t["x"], t["y"]))
        print(name, {m: (len(ts), ts[0], ts[-1]) for m, ts in to.items()})
if mode == "flip":
    # Does the map's own environment fight with that of the swim? And do the monsters still come?
    from walkability import moves

    for name in args:
        g.set_variables({"swimming": "yes"})
        g.teleport(name, (1, 1))
        g.step(30)
        g.action("update_tile_properties", "surfable", 1)
        doors = {(t["x"], t["y"]) for t in g.teleports()}
        allowed, wet = moves(g), water() - doors
        tile, d = next((t, x) for t in sorted(allowed) if t in wet for x in allowed[t] if neighbor(t, x) in wet and x in "ud" and {"u": "d", "d": "u"}[x] in allowed.get(neighbor(t, x), ()))
        g.set_variables({"swimming": "yes"})
        g.teleport(name, tile)
        g.step(30)
        seen: dict = {}
        for _ in range(120):
            g.step(1)
            slug = g.client.environment_manager.get_active_environment().data.slug
            seen[slug] = seen.get(slug, 0) + 1
        steps, fights = 0, 0
        g.drawing = False
        for _ in range(600):
            if steps >= 300 or fights:
                break
            if g.is_free():
                steps += g.walk_one("ud"[steps % 2] if d == "u" else "du"[steps % 2])
            else:
                g.step(3)
            fights += g.combat() is not None
        print(name, tile, "in 120 frames", seen, "" if g.is_free() or fights else g.brief(), "a monster after", steps, "steps" if fights else "steps: none", g.combat() and [(m["slug"], m["level"]) for m in g.combat()["enemy"]["party"]])
        if fights:
            print("  ", g.play_battle())
            g.wait_free()
        manager, rolls = g.client.encounter_manager, []
        real, manager.attempt_single_encounter = manager.attempt_single_encounter, lambda *_: rolls.append(1)
        steps = 0
        for i in range(60):
            steps += bool(g.walk_one("du"[i % 2]) or g.walk_one("ud"[i % 2]))
        manager.attempt_single_encounter = real
        print("   rolls in", steps, "steps:", len(rolls))
        g.drawing = True
if mode == "cross":
    # From one map to another over the water: <map> <x,y> <letter>.
    g.set_variables({"swimming": "yes"})
    tile = tuple(map(int, args[1].split(",")))
    g.teleport(args[0], tile)
    g.step(30)
    floor.calm(g)
    print("before", look())
    here = g.map
    g.key(DIR_NAMES[args[2]], True)
    g.wait_until(lambda: g.map != here, "the next map", 10)
    g.key(DIR_NAMES[args[2]], False)
    g.wait_free()
    g.step(30)
    print("after", look(), "exits", g.exits(g.tile), "open", {g.client.map_manager.surface_map[t]["surfable"] for t in water()})
print("errors", sorted(set(g.errors)))
