"""Count wild encounters on Route 1 of the running game.

  capture.py walk <hour> <seed> <steps>   key presses; each roll is recorded, its battle is not started
  capture.py hold <hour> <seed> <steps>   the same with the key held down across tiles
  capture.py shares <hour> <seed> <rolls> no walking: calls upstream's encounter code directly
  capture.py edge <hour> <seed>           into the grass, along it, out of it, and against something solid
  capture.py battle <hour> <seed>         walks until a real battle starts, then takes a screenshot
"""

import json
import sys
import time
from collections import Counter

from driver import DIR_NAMES, Game

mode, hour, seed = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
count = int(sys.argv[4]) if len(sys.argv) > 4 else 0
# The middle row of the grass at 10,3 to 18,5.
LEFT, RIGHT, ROW = 11, 17, 4
g = Game(map="spyder_route1", tile=(LEFT, ROW), hour=hour, seed=seed)

from tuxemon.encounter import Encounter  # noqa: E402  Game must set up upstream first.

rolls: list[tuple[str, int] | None] = []
roll_once = Encounter.get_single_encounter


def recorded(self, character, total_prob):
    result = roll_once(self, character, total_prob)
    rolls.append((result.monster.monster, result.level) if result else None)
    assert total_prob == 11
    return result if mode == "battle" else None


Encounter.get_single_encounter = recorded
began = time.monotonic()
steps = 0
if mode == "shares":
    manager = g.client.encounter_manager
    assert manager.load_zone("spyder_route1")
    for _ in range(count):
        manager.attempt_single_encounter(g.player, 11)
elif mode == "hold":
    direction, last = "r", g.tile
    g.key("right", True)
    while steps < count:
        g.step()
        if g.tile != last:
            steps, last = steps + 1, g.tile
            turn = {RIGHT: "l", LEFT: "r"}.get(g.tile[0])
            if turn and turn != direction:
                g.key(DIR_NAMES[direction], False)
                direction = turn
                g.key(DIR_NAMES[direction], True)
    g.key(DIR_NAMES[direction], False)
    g.step(30)
elif mode == "edge":
    boxes = [
        event.box
        for event in g.client.map_manager.events
        if (event.box.x, event.box.y) != (0, 0)  # The sea encounters of spyder.yaml.
        and any(act.type == "random_encounter" for act in event.acts)
    ]
    print("grass", [(b.x, b.y, b.width, b.height) for b in boxes])
    outside = next(
        (x, y)
        for y in range(1, 9)
        for x in range(8, 21)
        if (x, y) not in {(gx, gy) for gx in range(10, 19) for gy in range(3, 6)}
        and any(abs(x - gx) + abs(y - gy) == 1 for gx in range(10, 19) for gy in range(3, 6))
        and g.exits((x, y))
        and g.find_path([(x, y)])
    )
    path = g.find_path([outside])
    for letter in path + {"u": "d", "d": "u", "l": "r", "r": "l"}[path[-1]]:
        before = len(rolls)
        g.walk_one(letter)
        g.step(4)
        print("step", letter, "to", g.tile, "rolls", len(rolls) - before)
    before = len(rolls)
    g.step(300)
    print("standing still for 300 frames at", g.tile, "rolls", len(rolls) - before)
    grass = [(b.x + i, b.y + j) for b in boxes for i in range(b.width) for j in range(b.height)]
    bumps = [(t, d) for t in grass for d in "udlr" if g.exits(t) and d not in g.exits(t)]
    print("grass tiles", len(grass), "with a blocked side", len({t for t, _ in bumps}))
    for tile, d in bumps[:1] + bumps[-1:]:
        g.teleport("spyder_route1", tile)
        for _ in range(3):
            before = len(rolls)
            moved = g.walk_one(d)
            g.step(4)
            print("press", d, "at", g.tile, "moved", moved, "rolls", len(rolls) - before)
        before = len(rolls)
        g.key(DIR_NAMES[d], True)
        g.step(120)
        g.key(DIR_NAMES[d], False)
        g.step(4)
        print("hold", d, "for 120 frames at", g.tile, "rolls", len(rolls) - before)
else:
    direction = "r"
    while mode == "battle" or steps < count:
        assert g.walk_one(direction), g.brief()
        steps += 1
        g.step(2)
        if mode == "battle" and any(rolls):
            break
        direction = {RIGHT: "l", LEFT: "r"}.get(g.tile[0], direction)

hits = [r for r in rolls if r]
print(
    json.dumps(
        {
            "mode": mode,
            "hour": hour,
            "seed": seed,
            "daytime": g.variables().get("daytime"),
            "steps": steps,
            "rolls": len(rolls),
            "encounters": len(hits),
            "species": dict(sorted(Counter(s for s, _ in hits).items())),
            "levels": dict(sorted(Counter(level for _, level in hits).items())),
            "wall_s": round(time.monotonic() - began),
        }
    )
)
if mode == "battle":
    g.wait_turn()
    g.shot(f"battle_{'day' if g.variables()['daytime'] == 'true' else 'night'}")
    enemy = g.combat()["enemy"]
    print(json.dumps({"rolled": hits, "enemy": enemy["party"], "music": g.state()["music"]}))
print("errors", g.errors)
