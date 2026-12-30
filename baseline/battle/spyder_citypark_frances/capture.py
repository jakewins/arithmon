"""capture.py <frances|bobette|edith> win | side <n> | loss, and bobette sight <x> <y> <step>. See BASELINE.md."""

import json
import sys

from driver import REPO, DriverError, Game

name, mode = sys.argv[1], sys.argv[2]
slug = f"spyder_citypark_{name}"
FACING = {"l": "left", "r": "right", "u": "up", "d": "down"}
HOME = {"frances": (28, 24), "bobette": (16, 17), "edith": (35, 17)}[name]
SIDES = {"left": (-1, 0, "r"), "right": (1, 0, "l"), "above": (0, -1, "d"), "below": (0, 1, "u")}
g = Game(map="spyder_citypark", tile=(10, 32), party=[("rockitten", 40 if mode == "win" else 5)])
REACH = {tuple(map(int, t.split(","))) for t in json.loads((REPO / "baseline/map/spyder_citypark/reach.json").read_text())["reachable"]}


def quiet() -> None:
    events = g.client.map_manager.events
    events[:] = [e for e in events if "encounter" not in e.name]


def put(tile: tuple[int, int], facing: str) -> None:
    g.teleport("spyder_citypark", tile, facing)
    g.wait_free()
    quiet()


def trainer() -> tuple:
    return next((n["x"], n["y"], n["facing"]) for n in g.npcs() if n["slug"] == slug)


def foe() -> list:
    g.wait_turn()
    return [(m.slug, m.level, m.hp, [t.slug for t in m.moves.current_moves]) for m in g.client.get_npc(slug).monsters]


def open_sides() -> dict:
    found = {}
    for side, (dx, dy, step) in SIDES.items():
        tile = HOME[0] + dx, HOME[1] + dy
        if tile in REACH and (name, side) != ("bobette", "left"):
            found[side] = (tile, step)
    return found


def step_on(start: tuple[int, int], step: str) -> None:
    """Walk one tile and wait until the trainer speaks, or ten seconds."""
    put(start, FACING[step])
    g.key(FACING[step], True)
    g.wait_until(lambda: g.tile != start, "the step", 3)
    g.key(FACING[step], False)
    first = g.frame
    while g.dialog() is None and g.frame - first < 600:
        g.step()
    print(f"from {start} to {g.tile}: trainer {trainer()} after {g.frame - first} frames, player faces",
          g.player.facing.value, "text", g.dialog())


if mode == "sight":
    step_on((int(sys.argv[3]), int(sys.argv[4])), sys.argv[5])
    if g.dialog() is not None:
        g.finish_text()
        g.shot(f"{name}-sight-{g.tile[0]}")
        print("with the whole text: trainer", trainer(), "player faces", g.player.facing.value)
        print(g.read_dialogs(), [(m[0], m[1]) for m in foe()])
if mode == "side":
    # The nth open side; bobette's left is in her sight.
    print("open sides", open_sides())
    side, (tile, step) = list(open_sides().items())[int(sys.argv[3])]
    put(tile, FACING[step])
    g.press("a", after=20)
    print(side, tile, "->", repr(g.finish_text() or g.dialog()), "trainer", trainer())
if mode == "win":
    tile, step = next(iter(open_sides().values()))
    put(tile, FACING[step])
    g.shot(f"{name}-standing")
    g.press("a")
    print("before", g.read_dialogs(shot=f"{name}-before"), "trainer", trainer(), "player at", g.tile)
    print("foe", foe(), "money", g.state()["money"])
    g.shot(f"{name}-menu")
    before = [(m["level"], m["exp"]) for m in g.party()]
    print("result", g.play_battle())
    print("after", g.read_dialogs(shot=f"{name}-after"))
    g.wait_free()
    print("money", g.state()["money"], "exp", before, "->", [(m["level"], m["exp"]) for m in g.party()])
    print("log", [line["text"] for line in g.dialog_log])
    g.press("a")
    print("again", g.read_dialogs(), "free", g.is_free(), "combat", g.combat())
    if name == "bobette":
        for start in ((15, 18), (14, 18), (13, 18)):
            step_on(start, "u")
    g.teleport("spyder_route2", (10, 1), "up")
    g.wait_free()
    put(tile, FACING[step])
    g.press("a")
    print("after another map", g.read_dialogs(), "combat", g.combat())
if mode == "loss":
    g.action("set_teleport_faint", "player", "spyder_cotton_cafe.tmx", 1, 10)
    tile, step = next(iter(open_sides().values()))
    if name == "bobette":
        step_on((15, 18), "u")
    else:
        put(tile, FACING[step])
        g.press("a")
    g.read_dialogs()
    g.wait_turn()
    g.player.monsters[0].current_hp = 1
    try:
        print("result", g.play_battle())
    except DriverError as error:
        print("driver", error)
    g.wait_until(lambda: g.is_free() and g.map == "spyder_cotton_cafe", "the café", 60)
    g.step(120)
    print("wakes", g.map, g.tile, g.player.facing.value, "money", g.state()["money"], g.party()[0]["hp"],
          "log", [line["text"] for line in g.dialog_log][-3:], {k: v for k, v in g.variables().items() if "battle" in k})
    if name == "bobette":
        step_on((15, 18), "u")
    else:
        put(tile, FACING[step])
        g.press("a")
    print("back:", g.read_dialogs(), "foe", [(m[0], m[1]) for m in foe()])
print("errors", g.errors)
