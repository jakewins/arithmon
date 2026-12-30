"""capture.py <trainer> win | side <n> | loss | sight <x> <y> <step>: the nine trainers of the Wayfarer Inn. See BASELINE.md."""

import json
import signal
import sys

from driver import REPO, DriverError, Game

signal.alarm(560)  # SDL swallows a plain kill of a run that hangs.
name, mode = sys.argv[1], sys.argv[2]
slug = f"spyder_wayfarer1_{name}"
MAP = "spyder_wayfarer_inn2" if name in ("bravo", "james") else "spyder_wayfarer_inn1"
BASE = (5, 3) if name in ("bravo", "james") else (11, 9)
FACING = {"l": "left", "r": "right", "u": "up", "d": "down"}
HOME = {"morton": (4, 6), "jessie": (5, 15), "nightshade": (4, 13), "victor": (13, 2), "morningstar": (2, 2), "ratcher": (6, 7),
        "bismuth": (1, 15), "bravo": (13, 2), "james": (9, 7)}[name]
SIGHT = {"victor": [((11, 3), "u"), ((12, 3), "u")], "morningstar": [((1, 3), "r"), ((3, 3), "l")],
         "bravo": [((12, 3), "r"), ((13, 4), "u")]}.get(name, [])
SIDES = {"left": (-1, 0, "r"), "right": (1, 0, "l"), "above": (0, -1, "d"), "below": (0, 1, "u")}
g = Game(map=MAP, tile=BASE, party=[("rockitten", 60), ("nut", 60)] if mode == "win" else [("rockitten", 5)])
REACH = {tuple(map(int, t.split(","))) for t in json.loads((REPO / f"baseline/map/{MAP}/reach.json").read_text())["reachable"]}


SEEN = {"victor": {(11, 2), (12, 2)}, "morningstar": {(2, 3)}, "bravo": {(13, 3)}}.get(name, set())


def put(tile: tuple[int, int], facing: str) -> None:
    g.teleport(MAP, tile, facing)
    g.wait_free()


def trainer() -> tuple | None:
    return next(((n["x"], n["y"], n["facing"]) for n in g.npcs() if n["slug"] == slug), None)


def foe() -> list:
    g.wait_turn()
    return [(m.slug, m.level, m.hp, [t.slug for t in m.moves.current_moves]) for m in g.client.get_npc(slug).monsters]


def open_sides() -> dict:
    found = {}
    for side, (dx, dy, step) in SIDES.items():
        tile = HOME[0] + dx, HOME[1] + dy
        if tile in REACH and tile not in SEEN:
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
        print(g.read_dialogs(), [(m[0], m[1]) for m in foe()], "infected", [m.plague.is_infected() for m in g.client.get_npc(slug).monsters])
if mode == "side":
    # The nth open side, without the tiles where the trainer sees the player.
    print("open sides", open_sides())
    side, (tile, step) = list(open_sides().items())[int(sys.argv[3])]
    put(tile, FACING[step])
    g.press("a", after=20)
    print(side, tile, "->", repr(g.finish_text() or g.dialog()), "trainer", trainer())


def start() -> None:
    """Begin as a player would: by A from an open side, or by the trainer's sight if there is none."""
    sides = open_sides()
    if sides:
        tile, step = next(iter(sides.values()))
        put(tile, FACING[step])
        g.press("a")
    else:
        step_on(*SIGHT[0])


def ill() -> list:
    return [(m.slug, {k: v.value for k, v in m.plague.current_plagues.items()}) for m in g.player.monsters]


if mode == "win":
    sides = open_sides()
    if sides:
        tile, step = next(iter(sides.values()))
        put(tile, FACING[step])
        g.shot(f"{name}-standing")
    start()
    print("before", g.read_dialogs(shot=f"{name}-before"), "trainer", trainer(), "player at", g.tile)
    print("foe", foe(), "ill", [(m.slug, {k: v.value for k, v in m.plague.current_plagues.items()}) for m in g.client.get_npc(slug).monsters], "money", g.state()["money"])
    g.shot(f"{name}-menu")
    before = [(m["level"], m["exp"]) for m in g.party()]
    print("result", g.play_battle())
    print("after", g.read_dialogs(shot=f"{name}-after"), "trainer", trainer())
    g.wait_free()
    g.step(60)
    print("money", g.state()["money"], "exp", before, "->", [(m["level"], m["exp"]) for m in g.party()], "ill", ill(), "trainer", trainer())
    print("log", [line["text"] for line in g.dialog_log if "gains" in line["text"] or "won" in line["text"]])
    if trainer():
        g.talk(slug)
        g.step(20)
        print("again", g.read_dialogs(), "free", g.is_free(), "combat", g.combat(), "ill", ill())
    for spot in SIGHT:
        step_on(*spot)
    g.teleport("spyder_route2", (10, 1), "up")
    g.wait_free()
    put(BASE, "up")
    print("after another map", trainer())
if mode == "loss":
    g.action("set_teleport_faint", "player", "spyder_cotton_cafe.tmx", 1, 10)
    start()
    g.read_dialogs()
    g.wait_turn()
    for m in g.player.monsters:
        m.current_hp = 1
    try:
        print("result", g.play_battle())
    except DriverError as error:
        print("driver", error)
    g.wait_until(lambda: g.is_free() and g.map == "spyder_cotton_cafe", "the café", 60)
    g.step(120)
    print("wakes", g.map, g.tile, g.player.facing.value, "money", g.state()["money"], g.party()[0]["hp"], "ill", ill(),
          "log", [line["text"] for line in g.dialog_log][-3:], {k: v for k, v in g.variables().items() if "battle" in k})
    put(BASE, "up")
    print("back, trainer", trainer())
    if trainer():
        start()
        print("again:", g.read_dialogs(), "foe", [(m[0], m[1]) for m in foe()])
print("errors", g.errors)
