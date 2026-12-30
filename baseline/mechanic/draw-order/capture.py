"""Record what upstream draws in front of what. Run without arguments.

`drawn()` reads the list that pyscroll gives to pygame, so it is the real order of one frame.
"""

from driver import DIR_NAMES, Game
from pyscroll.orthographic import BufferedRenderer

DAYCARE, TOWN, ROUTE = "spyder_paper_daycare", "spyder_paper_town", "spyder_route1"
last_frame: list[dict] = []


def watch_drawing() -> None:
    """Note each picture that pyscroll puts on the screen after the ground, first to last."""
    draw_surfaces = BufferedRenderer._draw_surfaces

    def watched(renderer, surface, offset, surfaces):
        npcs = list(g.client.npc_manager.npcs)
        names = {}
        for i, (picture, rect, _layer, *_rest) in enumerate(surfaces):
            names[id(picture), rect[0], rect[1]] = npcs[i] if i < len(npcs) else "bubble"
        width, height = renderer.data.tile_size
        view = renderer._tile_view

        class Spy:
            def blits(self, pictures, doreturn=False):
                last_frame.clear()
                for picture, (x, y), *_rest in pictures:
                    name = names.get((id(picture), x, y))
                    if name:
                        last_frame.append({"who": name})
                    else:
                        tile = (
                            (x + offset[0]) // width + view.left,
                            (y + offset[1]) // height + view.top,
                        )
                        last_frame.append({"tile": tile})
                surface.blits(pictures, doreturn=doreturn)

        draw_surfaces(renderer, Spy(), offset, surfaces)

    BufferedRenderer._draw_surfaces = watched


def drawn(slugs: list[str]) -> dict:
    """Who of `slugs` is drawn, from back to front, and the tiles drawn after the player."""
    g.client.draw()
    who = [p.get("who") for p in last_frame]
    first = who.index("npc_red")
    over = sorted({tuple(p["tile"]) for p in last_frame[first:] if "tile" in p})
    return {"back_to_front": [w for w in who if w in slugs or w == "bubble"], "tiles_over": over}


def look(name: str, *slugs: str, picture: bool = True) -> dict:
    seen = drawn(["npc_red", *slugs])
    if picture:
        g.shot(name)
    at = tuple(round(v, 2) for v in g.player.position)
    print(f"{name}: player at {at}: {seen['back_to_front']}, tiles over: {seen['tiles_over']}")
    return seen


def step_and_look(direction: str, name: str, *slugs: str, picture: bool = True) -> None:
    """Take one step with a held key and look at a quarter, half and three quarters of it."""
    start = tuple(g.player.position)
    key = DIR_NAMES[direction]
    g.key(key, True)
    for part, label in ((0.25, "early"), (0.5, "half"), (0.75, "late")):
        g.wait_until(
            lambda: max(abs(a - b) for a, b in zip(g.player.position, start)) >= part, "a step", 2
        )
        look(f"{name}-{label}", *slugs, picture=picture and label == "half")
    g.key(key, False)
    g.wait_until(lambda: not g.player.moving, "the step to end")


# At scale 5, the size players get, pyscroll's `tall_sprites=2` is less than half a pixel of the art.
g = Game(map=DAYCARE, tile=(6, 8), scale=5)
watch_drawing()

PIPER = "spyder_grannypiper"
for side, tile in {"below": (3, 7), "above": (3, 5), "left": (2, 6), "right": (4, 6)}.items():
    g.teleport(DAYCARE, tile)
    look(f"piper-{side}", PIPER)
for side, row in {"below": 7, "above": 5}.items():
    g.teleport(DAYCARE, (2, row))
    step_and_look("r", f"piper-pass-{side}-1", PIPER)
    step_and_look("r", f"piper-pass-{side}-2", PIPER)
g.teleport(DAYCARE, (3, 7))
g.action("set_bubble", PIPER, "question")
g.action("set_bubble", "player", "heart")
look("bubbles", PIPER)
g.action("set_layer", "102:51:0:128")
g.step(4)
look("bubbles-tint", PIPER)
g.action("set_layer")
g.action("set_bubble", "player")
g.action("set_bubble", PIPER)

g.teleport(TOWN, (24, 4))
look("fence-behind")
g.teleport(TOWN, (24, 5))
look("fence-in-front")
g.action("create_npc", "spyder_billie", 24, 4)
g.step(30)
look("fence-between", "spyder_billie")
for name, tile in {"roof-inside": (9, 2), "tree-row": (20, 16), "door-front": (20, 5)}.items():
    g.teleport(TOWN, tile)
    look(name)
step_and_look("u", "door", picture=False)
g.wait_until(lambda: g.map == DAYCARE and g.is_free(), "the door to lead indoors")

g.teleport(ROUTE, (14, 14))
step_and_look("d", "tree-step")
look("tree-top")
# Off a tile that covers, down to one that does not: how long does the first one still cover?
g.teleport(TOWN, (15, 11))
print("exits", g.exits((15, 11)))
g.key("down", True)
for _ in range(5):
    g.step()
    look("leave-cover", picture=False)
g.key("down", False)
g.wait_until(lambda: not g.player.moving, "the step to end")
look("leave-cover-end", picture=False)

g.teleport("spyder_cotton_town", (4, 8))
look("statue-above", "spyder_statue_blue")
g.teleport("spyder_cotton_town", (4, 10))
look("statue-below", "spyder_statue_blue")
for side, tile in {"above-1": (7, 17), "above-2": (8, 17), "below-2": (8, 19)}.items():
    g.teleport("spyder_omnichannel1", tile)
    look(f"screen-{side}", "spyder_screen")
for side, tile in {"above": (12, 3), "below": (14, 5), "tail": (17, 4)}.items():
    g.teleport("spyder_dragonscave", tile)
    look(f"drokoro-{side}", "spyder_drokoro")
g.teleport("spyder_flower_city", (6, 17))
look("small-sign-below", "spyder_sign_flower1")
g.teleport("spyder_cotton_artshop", (7, 3))
look("painting-below", "p_one")
g.teleport("spyder_cotton_town", (26, 5))
look("roof-ridge")

g.teleport(TOWN, (20, 13))
print("tile layers", list(g.client.map_manager.current_map.renderer.data.visible_tile_layers))
print("errors", g.errors)
