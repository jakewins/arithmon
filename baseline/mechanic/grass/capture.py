"""capture.py step | where: the grass that moves under the player on Route 1."""

import sys

from driver import Game
from room import send_away

which = sys.argv[1]
g = Game(map="spyder_route1", tile=(11, 13), facing="right", scale=5 if which == "step" else 1)
send_away(g, "spyder_route1_bjorn", "Create Beachcomber")
events = g.client.map_manager.events
for event in events:  # Only the battles are taken out, so that the walk goes on.
    event.acts[:] = [a for a in event.acts if a.type != "random_encounter"]


def grass() -> tuple | None:
    info = g.client.map_renderer.map_animations._cache.get("grass")
    if info is None or info.animation.is_finished():
        return None
    return info.position, info.layer, info.animation.frames_played


def close_up(name: str) -> None:
    """The 3 by 3 tiles around the player, as large as on the player's screen."""
    g.client.draw()
    screen = g.client.screen
    area = g._pg.Rect(0, 0, 240, 240)
    area.center = screen.get_rect().center
    g._pg.image.save(screen.subsurface(area), str(g.out / f"{name}.png"))


if which == "step":
    g.step(30)
    close_up("still")
    print("standing still for a second:", g.step(60), grass())
    for name, key, steps in (("one", "right", 1), ("held", "right", 3), ("left", "left", 1)):
        print(name, key, "- frame, player, position, (animation at, layer, picture)")
        g.key(key, True)
        last, held = None, True
        for frame in range(100):
            g.step()
            now = (g.tile, grass())
            if now != last:
                last = now
                print("  ", frame, now, tuple(round(v, 2) for v in g.player.position))
                if name == "one" and now[1]:
                    close_up(f"step-{now[1][2]}")
            if held and frame >= (steps - 1) * 16 + 5:
                g.key(key, False)
                held = False
    print("sounds", g.sound_log)
    for what, (tile, facing) in {"turn on the spot": ((10, 13), "left"), "ledge": ((13, 9), "down")}.items():
        g.teleport("spyder_route1", tile, facing)
        g.step(120)
        seen = []
        g.key(facing, True)
        for _ in range(12):
            g.step()
            seen.append(grass() and grass()[0])
        g.key(facing, False)
        for _ in range(60):
            g.step()
            seen.append(grass() and grass()[0])
        print(what, tile, facing, "->", g.tile, "grass at", list(dict.fromkeys(s for s in seen if s)))
else:
    # Each tile of the map: enter it by a real step, and see if the grass moves there.
    from walkability import place
    boxes = [e.box for e in events if e.name.startswith("Encounters")]
    inside = {(x, y) for b in boxes for x in range(b.x, b.x + b.width) for y in range(b.y, b.y + b.height)}
    g.drawing = False
    moved, still = set(), set()
    back = {"u": "down", "d": "up", "l": "right", "r": "left"}
    step = {"u": (0, -1), "d": (0, 1), "l": (-1, 0), "r": (1, 0)}
    doors = {(t["x"], t["y"]) for t in g.teleports()}
    for y in range(20):
        for x in range(40):
            if (x, y) in doors:
                continue
            for letter, (dx, dy) in step.items():
                before = (x - dx, y - dy)
                if letter in g.exits(before) and before not in doors:
                    place(g, before)
                    g.client.map_renderer.map_animations._cache.clear()
                    g.walk_one(letter)
                    g.step(2)
                    if g.tile == (x, y):
                        (moved if grass() and grass()[0] == (x, y) else still).add((x, y))
                        break
    print("grass moves on", len(moved), "tiles; those outside the zones:", sorted(moved - inside))
    print("in a zone but still:", sorted(still & inside), "; in a zone, nobody can step there:",
          sorted(inside - moved - still))
    for y in range(20):
        print(f"{y:2}", "".join("g" if (x, y) in moved else "." if (x, y) in still else " " for x in range(40)))
print("errors", g.errors)
