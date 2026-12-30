"""capture.py <roddick|marion|graf> win | sight <x> <y> <step>: the trainers of Route 2. See BASELINE.md."""

import sys

from driver import Game

name, mode = sys.argv[1], sys.argv[2]
slug = f"spyder_route2_{name}"
FACING = {"l": "left", "r": "right", "u": "up", "d": "down"}
HOME = {"roddick": (5, 3), "marion": (22, 9), "graf": (29, 3)}[name]
start, step = ((int(sys.argv[3]), int(sys.argv[4])), sys.argv[5]) if mode == "sight" else ((HOME[0] + 1, HOME[1]), "l")
g = Game(map="spyder_route2", tile=start, facing=FACING[step], party=[("rockitten", 40 if mode == "win" else 5)])
events = g.client.map_manager.events
events[:] = [e for e in events if not e.name.startswith("random battle")]


def trainer() -> tuple:
    return next((n["x"], n["y"], n["facing"]) for n in g.npcs() if n["slug"] == slug)


def foe() -> list:
    g.wait_turn()
    return [(m.slug, m.level, m.hp, [t.slug for t in m.moves.current_moves]) for m in g.client.get_npc(slug).monsters]


if mode == "sight":
    g.key(FACING[step], True)
    g.wait_until(lambda: g.tile != start, "the step", 3)
    g.key(FACING[step], False)
    first = g.frame
    while g.dialog() is None and g.frame - first < 600:
        g.step()
    frames = g.frame - first
    g.finish_text()
    print(f"{name}: from {start} to {g.tile}, trainer {trainer()} after {frames} frames, player faces",
          g.player.facing.value, g.read_dialogs())
    print("  battle", [(m[0], m[1]) for m in foe()])
else:
    if name != "roddick":
        g.shot(f"{name}-standing")
    print("sides", {FACING[s]: g.map for s in g.exits(start)}, "at", trainer())
    g.talk(slug)
    print("before", g.read_dialogs(shot=f"{name}-before"), "faces", trainer())
    print("foe", foe(), "money", g.state()["money"])
    g.shot(f"{name}-menu")
    before = [(m["level"], m["exp"]) for m in g.party()]
    print("result", g.play_battle())
    print("after", g.read_dialogs(shot=f"{name}-after"))
    g.wait_free()
    print("money", g.state()["money"], "exp", before, "->", [(m["level"], m["exp"]) for m in g.party()])
    for line in g.dialog_log:
        print("log", line)
    g.talk(slug)
    print("again", g.read_dialogs(), "free", g.is_free(), "combat", g.combat())
    x, y = HOME[0], HOME[1] + 2
    g.teleport("spyder_route2", (x, y + 1), "up")
    g.wait_free()
    g.walk_one("u")
    g.step(120)
    print("walks through the sight at", g.tile, "free", g.is_free(), "trainer", trainer())
print("errors", g.errors)
