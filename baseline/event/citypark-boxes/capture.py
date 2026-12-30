"""capture.py: the five boxes of the City Park. See BASELINE.md."""

import json

from driver import REPO, Game

BOXES = {"potion1": (16, 3), "potion2": (19, 15), "restoration": (2, 6), "cd1": (2, 16), "cd2": (7, 24)}
SIDES = (("above", 0, -1, "down"), ("left", -1, 0, "right"), ("right", 1, 0, "left"), ("below", 0, 1, "up"))
g = Game(map="spyder_citypark", tile=(10, 32), party=[("rockitten", 5)])
# Where a player can stop. 19,15 is beside a ledge, so nobody stands left of it.
walk = json.loads((REPO / "baseline/map/spyder_citypark/reach.json").read_text())
REACH = {tuple(map(int, t.split(","))) for t in walk["reachable"] if t != "18,15"}


def put(tile: tuple[int, int], facing: str) -> None:
    g.teleport("spyder_citypark", tile, facing)
    g.wait_free()
    events = g.client.map_manager.events
    events[:] = [e for e in events if "encounter" not in e.name and e.name != "Talk Bobette"]


def there(name: str) -> list:
    return [n for n in g.npcs() if n["slug"] == f"spyder_citypark_{name}"]


reached = {name: [(side, (x + dx, y + dy), facing) for side, dx, dy, facing in SIDES if (x + dx, y + dy) in REACH]
           for name, (x, y) in BOXES.items()}
for name, (x, y) in BOXES.items():
    print("==", name, (x, y), there(name), "can stand", [r[:2] for r in reached[name]])
    for side, tile, facing in reached[name]:
        put(tile, facing)
        g.set_variables({f"citypark_{name}": None})
        g.step(20)
        before, mark = g.items(), len(g.sound_log)
        if side == reached[name][0][0]:
            g.shot(f"{name}-before")
        g.press("a")
        pages = g.read_dialogs(shot=name if side == reached[name][0][0] else None)
        got = {k: v - before.get(k, 0) for k, v in g.items().items() if v != before.get(k, 0)}
        print(side, tile, facing, "text", pages, "got", got, "box", there(name), "variable", g.variables().get(f"citypark_{name}"),
              "sounds", g.sound_log[mark:], "walks on it", {"down": "d", "up": "u", "left": "l", "right": "r"}[facing] in g.exits(g.tile))
        g.press("a")
        print("  again:", g.read_dialogs(), g.is_free())
    put((10, 32), "down")
    print("  after leaving and coming back:", there(name))
print("errors", g.errors)
