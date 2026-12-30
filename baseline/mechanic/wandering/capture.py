"""Watch upstream's characters wander, run and wait. One Game per process:

capture.py [pace|look|screens|run|blocked|move|reach]
"""

import subprocess
import sys
from collections import Counter

from driver import Game, neighbor

part = sys.argv[1] if len(sys.argv) > 1 else "pace"
BJORN = "spyder_route1_bjorn"
PROBE = "spyder_papertown_mom"


def moves(g, slug, seconds):
    """Each step of a character: the frame it starts, from, to and the frames it takes."""
    npc, steps, start = g.client.get_npc(slug), [], None
    for _ in range(int(seconds * 60)):
        before, was_moving = npc.tile_pos, npc.moving
        g.step()
        if npc.moving and not was_moving:
            start = (g.frame, before)
        elif was_moving and not npc.moving and start:
            steps.append((start[0], start[1], npc.tile_pos, g.frame - start[0], npc.facing.value))
            start = None
    return steps


def show(g, slug):
    npc = g.client.get_npc(slug)
    return npc and (npc.tile_pos, npc.facing.value, "moving" if npc.moving else "still", npc.moverate)


def put(g, slug, x, y):
    g.action("create_npc", slug, x, y)
    return g.client.get_npc(slug)


if part == "pace":
    g = Game(map="spyder_route1", tile=(24, 3))
    steps = moves(g, BJORN, 600)
    waits = Counter(b[0] - a[0] for a, b in zip(steps, steps[1:]))
    print("Bjorn, 600 s:", len(steps), "steps; frames a step takes", Counter(s[3] for s in steps))
    print("frames from start to start", sorted(waits.items()))
    print("tiles", len({s[2] for s in steps}), "directions", Counter(s[4] for s in steps))
    print("same way as the step before", sum(a[4] == b[4] for a, b in zip(steps, steps[1:])))
    tiles = {s[2] for s in steps}
    print("x", min(t[0] for t in tiles), max(t[0] for t in tiles), "y", min(t[1] for t in tiles), max(t[1] for t in tiles))
    for frequency in ("0.3", "0", "8"):
        g.action("char_wander", BJORN, frequency)
        steps = moves(g, BJORN, 60)
        print("frequency", frequency, Counter(b[0] - a[0] for a, b in zip(steps, steps[1:])).most_common(3))

elif part == "look":
    g = Game(map="spyder_paper_town", tile=(20, 13))
    for facing in ("left", "right", "up"):
        npc = g.client.get_npc(PROBE) or put(g, PROBE, 19, 13)
        g.action("char_position", PROBE, 19, 13)
        g.action("char_wander", PROBE)
        g.face(facing)
        steps = moves(g, PROBE, 20)
        print("at (19,13), player at (20,13) faces", facing, "steps in 20 s:", len(steps))
        print("  onto the player's tile:", any(s[2] == g.tile for s in steps))
    g.action("char_position", PROBE, 18, 13)
    g.face("left")
    print("two tiles away, player faces left:", len(moves(g, PROBE, 5)))

elif part == "screens":
    def beside(g):
        """Put the probe at a tile where the player does not look at it."""
        g.action("char_position", PROBE, 17, 13)

    g = Game(map="spyder_paper_town", tile=(20, 13), items={"potion": 1})
    put(g, PROBE, 17, 13)
    g.action("char_wander", PROBE, 0.5, 15, 13, 18, 14)  # Never beside the player.
    print("free", len(moves(g, PROBE, 10)))
    g.run_event("lock_controls", "wait 10", "unlock_controls")
    g.step(2)
    print("locked", list(g.client.active_state_names), len(moves(g, PROBE, 9)))
    g.wait_free()
    npc = g.client.get_npc(PROBE)
    g.wait_until(lambda: npc.moving, "a step")
    g.run_event("translated_dialog spyder_papertown_home")
    g.step(2)
    print("dialog opened in mid-step", show(g, PROBE), end=" -> ")
    g.step(40)
    print(show(g, PROBE), "steps in 10 s", len(moves(g, PROBE, 10)))
    g.read_dialogs()
    g.run_event("translated_dialog_choice yes:no,probe")
    g.step(30)
    print("choice", list(g.client.active_state_names), len(moves(g, PROBE, 10)))
    g.press("a")
    g.step(20)
    g.wait_until(lambda: npc.moving, "a step")
    g.press("menu")
    print("menu", list(g.client.active_state_names), show(g, PROBE), len(moves(g, PROBE, 10)), show(g, PROBE))
    g.press("b")
    g.step(20)
    print("closed", list(g.client.active_state_names), len(moves(g, PROBE, 10)))
    g.press("up")
    beside(g)
    before = show(g, PROBE)
    frame = g.frame
    g.start_wild("rockitten", 2)
    names, count, tiles = set(), 0, set()
    for _ in range(600):
        g.step()
        names |= set(g.client.active_state_names)
        tiles.add(npc.tile_pos)
    print("battle", sorted(names), "tiles seen in 10 s", sorted(tiles))

elif part == "run":
    g = Game(map="spyder_paper_town", tile=(20, 13))
    npc = put(g, PROBE, 17, 13)
    g.action("char_run", PROBE)
    print("char_run while still", show(g, PROBE))
    g.run_event(f"pathfind {PROBE},17,17")
    g.step(5)
    print("then a path", show(g, PROBE))
    g.action("char_run", PROBE)
    print("char_run in mid-step", show(g, PROBE), "velocity", tuple(npc.velocity))
    at = []
    while npc.moving or npc.path:
        g.step()
        if not at or at[-1][0] != npc.tile_pos:
            at.append((npc.tile_pos, g.frame, round(max(map(abs, npc.velocity)), 2)))
    print("  tiles, frames, speed", at)
    print("  after", show(g, PROBE))
    g.run_event(f"pathfind {PROBE},17,14")
    g.step(5)
    print("next path", show(g, PROBE), "velocity", tuple(npc.velocity))
    g.wait_until(lambda: not npc.moving, "the path")

    print("Bjorn, talked to:")
    h = g
    h.teleport("spyder_route1", (13, 15), "up")
    h.talk(BJORN)
    b = h.client.get_npc(BJORN)
    print("  dialog", h.dialog(), show(h, BJORN), "player", h.tile, h.player.facing.value)
    h.read_dialogs()
    h.press("down")
    speeds = Counter()
    steps = []
    for _ in range(1200):
        h.step()
        if b.moving:
            speeds[round(max(map(abs, b.velocity)), 2)] += 1
    print("  speeds in 20 s after", speeds)

elif part == "blocked":
    # A one-tile-wide way is made of characters: the probe walks along row 13 of Paper Town.
    g = Game(map="spyder_paper_town", tile=(20, 13))
    npc = put(g, PROBE, 17, 13)
    g.run_event(f"pathfind {PROBE},23,13", "set_variable there:yes")
    path = [npc.tile_pos]
    for _ in range(600):
        g.step()
        if npc.tile_pos != path[-1]:
            path.append(npc.tile_pos)
        if g.variables().get("there"):
            break
    print("player stands on the way:", path, "event went on:", g.variables().get("there"))
    g.set_variables({"there": None})
    g.run_event(f"pathfind {PROBE},20,13", "set_variable there:yes")
    g.step(5)
    print("goal is the player's tile:", show(g, PROBE), "event went on:", g.variables().get("there"))
    # The player steps into the way in the middle of a walk, and then onto the goal.
    g.set_variables({"there": None})
    g.action("char_position", PROBE, 17, 13)
    g.run_event(f"pathfind {PROBE},23,13", "set_variable there:yes")
    g.wait_until(lambda: npc.tile_pos == (18, 13), "the first tile")
    g.action("char_position", "player", 23, 13)
    path = [npc.tile_pos]
    for _ in range(600):
        g.step()
        if npc.tile_pos != path[-1]:
            path.append(npc.tile_pos)
        if g.variables().get("there"):
            break
    print("player takes the goal:", path, show(g, PROBE), "event went on:", g.variables().get("there"))
    # Two characters that wander in a box of 2 by 2.
    g.teleport("spyder_paper_town", (20, 13))
    for slug, x in ((PROBE, 17), (BJORN, 18)):
        put(g, slug, x, 13)
        g.action("char_wander", slug, 0.5, 17, 13, 18, 14)
    a, b, shared, still, tiles = g.client.get_npc(PROBE), g.client.get_npc(BJORN), 0, 0, set()
    for _ in range(3600):
        g.step()
        shared += a.tile_pos == b.tile_pos
        still += a.tile_pos == b.tile_pos and not a.moving and not b.moving
        tiles |= {a.tile_pos, b.tile_pos}
    print("two in a box of 2 by 2, 60 s: frames on one tile", shared, "both still", still, "tiles", sorted(tiles))

elif part == "move":
    g = Game(map="spyder_paper_town", tile=(20, 13))
    npc = put(g, PROBE, 19, 13)
    g.run_event(f"char_move {PROBE},down,left 2,up", "set_variable there:yes")
    path = [npc.tile_pos]
    for _ in range(300):
        g.step()
        if npc.tile_pos != path[-1]:
            path.append(npc.tile_pos)
    print("down, left 2, up:", path, show(g, PROBE), g.variables().get("there"))
    g.set_variables({"there": None})
    g.action("char_position", PROBE, 19, 13)
    g.run_event(f"char_move {PROBE},right 2", "set_variable there:yes")
    g.step(300)
    print("into the player, after 5 s:", show(g, PROBE), "event went on:", g.variables().get("there"))
    g.action("char_position", "player", 20, 16)
    g.step(120)
    print("player gone:", show(g, PROBE), "event went on:", g.variables().get("there"))
    g.teleport("spyder_greenwash", (9, 28))
    print("Greenwash, Move Right:", g.tile, end=" ")
    g.action("char_position", "player", 9, 29)
    g.step(60)
    print(g.tile, g.player.facing.value)

elif part == "reach":
    # Which tiles can each wandering character of the campaign get to? Doors, edges, ledges.
    if len(sys.argv) == 2:
        import re
        from pathlib import Path

        maps = Path(__file__).resolve().parents[3] / "upstream/mods/tuxemon/maps"
        found = {}
        for file in sorted(maps.glob("spyder*")):
            text = file.read_text()
            for slug, x, y in re.findall(r"create_npc (\w+),(\d+),(\d+),wander", text):
                found.setdefault((file.stem, slug), [x, y, ""])
            for slug, args in re.findall(r"char_wander (\w+),?([\d.,]*)", text):
                near = "".join(f.read_text() for f in maps.glob(f"{file.stem}.*"))
                spot = re.search(rf"create_npc {slug},(\d+),(\d+)", near)
                found[(file.stem, slug)] = [*(spot.groups() if spot else ("none", "none")), args]
        for (stem, slug), (x, y, args) in found.items():
            if x == "none":
                print(f"{stem} {slug}: this map's files do not create it")
                continue
            run = subprocess.run([sys.executable, __file__, part, stem, slug, x, y, args], capture_output=True, text=True)
            print(run.stdout.strip() or f"{stem} {slug}: FAILED {run.stderr.strip().splitlines()[-1:]}", flush=True)
        sys.exit()
    _, _, stem, slug, x, y, args = sys.argv
    g = Game(map=stem, tile=(int(x), int(y)), settle=False)
    numbers = [n for n in args.split(",")][1:] if args else []
    box = tuple(map(int, numbers)) if len(numbers) == 4 else None
    size = g.client.map_manager.map_size
    doors = {(t["x"], t["y"]) for t in g.teleports()}
    letters = {}
    seen, queue = {(int(x), int(y))}, [(int(x), int(y))]
    while queue:
        at = queue.pop()
        letters[at] = g.exits(at, ignore_npcs=True)
        for letter in letters[at]:
            to = neighbor(at, letter)
            if box and not (box[0] <= to[0] <= box[2] and box[1] <= to[1] <= box[3]):
                continue
            if to not in seen:
                seen.add(to)
                queue.append(to)
    back = {"u": "d", "d": "u", "l": "r", "r": "l"}
    one_way = sum(back[l] not in letters.get(neighbor(t, l), back[l]) for t, ls in letters.items() for l in ls)
    print(f"{stem} {slug} box {box}: {len(seen)} tiles, doors {sorted(seen & doors)}, map {size}, one-way steps {one_way}")
