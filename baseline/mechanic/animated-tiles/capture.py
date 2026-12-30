"""Tiles that move by themselves. Argument: town, route, screens or behind.

A "picture" is the part of the screen that a tile takes up. Pictures get letters in the order they are first seen.
"""

import sys

from driver import Game

TOWN, ROUTE = "spyder_paper_town", "spyder_route1"
SIGN = [(16, 10), (16, 11)]
part = sys.argv[1]
seen: dict[tuple, dict[bytes, str]] = {}


def picture(tile: tuple[int, int]) -> str:
    """The letter of what the screen shows at the tile now, or - if it is not on the screen."""
    view = g.client.map_manager.current_map.renderer.view_rect
    screen = g.client.screen
    scale = screen.get_width() // 256
    size = 16 * scale
    box = g._pg.Rect(tile[0] * size - view.left, tile[1] * size - view.top, size, size)
    if not screen.get_rect().contains(box):
        return "-"
    letters = seen.setdefault((g.map, tile), {})
    pixels = g._pg.image.tobytes(screen.subsurface(box), "RGB")
    return letters.setdefault(pixels, chr(ord("A") + len(letters)))


def watch(what: str, tiles: list[tuple[int, int]], frames: int) -> None:
    """Print each run of equal pictures as letter and length in frames."""
    runs: dict[tuple, list[list]] = {tile: [] for tile in tiles}
    for _ in range(frames):
        g.step()
        g.client.draw()  # The driver itself does not draw each frame.
        for tile in tiles:
            letter = picture(tile)
            if runs[tile] and runs[tile][-1][0] == letter:
                runs[tile][-1][1] += 1
            else:
                runs[tile].append([letter, 1])
    print(what)
    for tile in tiles:
        print("  ", tile, " ".join(f"{letter}{n}" for letter, n in runs[tile]))


if part == "town":
    g = Game(map=TOWN, tile=(15, 12), settle=False)
    g.client.draw()
    watch("from the start", SIGN + [(20, 9), (21, 14), (16, 9), (15, 16)], 180)
    for n in range(4):
        g.shot(f"sign-{n + 1}")
        g.step(10)
elif part == "route":
    g = Game(map=ROUTE, tile=(27, 6))
    watch("nine tiles, first five", [(27, 3), (32, 5), (22, 7), (27, 9)], 180)
    for n in range(5):
        g.shot(f"flower-{n + 1}")
        g.step(16)
    g.teleport(ROUTE, (30, 14))
    watch("more", [(36, 13), (24, 16), (27, 17)], 180)
    g.teleport(ROUTE, (9, 5))
    watch("the last two", [(10, 1), (10, 9)], 180)
elif part == "screens":
    g = Game(map=TOWN, tile=(15, 12), party=[("rockitten", 30)])
    watch("free", SIGN, 60)
    g.action("lock_controls")
    watch("controls locked", SIGN, 60)
    g.action("unlock_controls")
    g.step(10)
    g.press("menu")
    print("open", g.state()["states"])
    watch("menu", SIGN, 60)
    g.press("menu", after=60)
    g.walk_to(12, 13)
    g.turn("up")
    g.press("a")
    print("open", g.state()["states"])
    watch("dialog", SIGN, 60)
    print(g.read_dialogs())
    g.start_wild("budaye", 2)
    print("battle", g.state()["states"][:2], g.play_battle())
    g.wait_free()
    watch("after a battle", SIGN, 60)
    g.teleport("spyder_downstairs", (4, 5))
    g.walk_one("d")
    g.wait_until(lambda: g.map == TOWN, "the town")
    g.wait_free()
    g.walk_to(12, 13)
    watch("back on the map", SIGN, 60)
elif part == "behind":
    g = Game(map=TOWN, tile=(16, 10))
    for tile in SIGN:
        g.teleport(TOWN, tile)
        g.step(60)
        watch(f"player on {tile}", SIGN, 90)
        g.shot(f"behind-{tile[1]}")
else:
    raise SystemExit(__doc__)
print("errors", g.errors)
