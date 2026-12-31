"""capture.py <case>: hold a key through a door and tell when the player walks on. See BASELINE.md.

One Game per process. A frame is 1/60 s, counted from the frame on which the new map is there.
"""

import signal
import sys

from driver import Game

signal.alarm(170)

# No scene of Cotton Town is in the way.
SCENES = {"spokencottonhacker": "yes", "visitedcottoncafe": "yes", "spokenmomcotton": "yes"}

# map, tile, the key that is held (from the tile before the door, or turning on the door), what the door is.
CASES = {
    "east-road": ("spyder_cotton_town", (38, 28), "right"),
    "route2-north": ("spyder_route2", (10, 1), "up"),
    "citypark-south": ("spyder_citypark", (10, 38), "down"),
    "route1-south": ("spyder_route1", (13, 18), "down"),
    "cafe-out": ("spyder_cotton_cafe", (7, 10), "down"),
    "scoop-in": ("spyder_cotton_town", (30, 35), "up"),
    "paper-scoop-out": ("spyder_paper_scoop", (6, 9), "down"),
    "stairs-down": ("spyder_bedroom", (6, 2), "right"),
    "stairs-down-left": ("spyder_bedroom", (8, 2), "left"),
    "stairs-up": ("spyder_downstairs", (0, 2), "up"),
    "tunnel-in": ("spyder_cotton_town", (2, 36), "up"),
    "omnichannel-in": ("spyder_cotton_town", (17, 10), "up"),
}


def ride(case: str, until: int | None = None, then: str | None = None, before: int | None = None, run: bool = False) -> None:
    """Hold the key. Let it go `until` frames after the arrival, or `before` frames after the door took the keys."""
    start, tile, key = CASES[case]
    g = Game(map=start, tile=tile, facing=key, money=500, variables=SCENES)
    g.wait_free()
    g.step(5)
    if run:
        g.key("b", True)
    g.key(key, True)
    move = g.client.movement_manager
    here, frame, locked, path, free = start, 0, 0, [], None
    changes = 0
    for _ in range(420):
        g.step()
        locked += not move.is_movement_allowed(g.player)
        if g.map != here:
            here, frame, changes = g.map, 0, changes + 1
            path.append((here, 0, g.tile, g.player.facing.value))
        else:
            frame += 1
        if before is not None and locked == before and changes == 0 or until is not None and changes and frame == until:
            g.key(key, False)
            if then:
                g.key(then, True)
        if changes and free is None and move.is_movement_allowed(g.player):
            free = frame
            path.append(("free", frame, tuple(round(v, 2) for v in g.player.position)[:2], g.player.facing.value))
        if changes and (path[-1][2], path[-1][3]) != (g.tile, g.player.facing.value):
            path.append((here if changes > 1 else "", frame, g.tile, g.player.facing.value))
        if g.dialog() or len(path) > 9:
            break
    how = f"{key}{' running' if run else ''}, let go at {'-' if until is None and before is None else until if before is None else f'fade out {before}'}{f', then {then}' if then else ''}"
    print(f"{case} | {how} | {path} | ends {g.map} {g.tile} {g.dialog() or ''}"[:900])


args = sys.argv[1:]
options = dict(a.split("=") for a in args[1:])
ride(
    args[0],
    until=int(options["until"]) if "until" in options else None,
    before=int(options["before"]) if "before" in options else None,
    then=options.get("then"),
    run="run" in options,
)
