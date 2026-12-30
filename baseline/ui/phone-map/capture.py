"""One Game per process: capture.py mom | all | elsewhere <map> | visits

Nobody is named as the artist of upstream's map picture, so a grey block of its size takes its place here.
"""

import sys

from driver import Game
from screens import keys, look

part = sys.argv[1]
TOWNS = ["paper_town", "cotton_town", "leather_town", "flower_city", "timber_town", "candy_town"]


def without_picture() -> None:
    import pygame
    from tuxemon.states.phone_map import NuPhoneMap, data
    from tuxemon.tools import transform_resource_filename

    real_image = NuPhoneMap._create_image

    def image(self, path: str, *position: str):  # noqa: ANN001, ANN202
        if path != data.map_path:
            return real_image(self, path, *position)
        size = pygame.image.load(transform_resource_filename(path)).get_size()
        print("picture", size)
        block = pygame.Surface(size)
        block.fill((200, 200, 200))
        return self._create_image_from_surface(block)

    NuPhoneMap._create_image = image


PLACES = {"mom": ("spyder_cotton_town", (31, 18)), "all": ("spyder_cotton_town", (31, 18)), "visits": ("spyder_cotton_town", (31, 18)),
          "elsewhere": (sys.argv[2] if len(sys.argv) > 2 else "spyder_route1", (23, 5))}
here, tile = PLACES[part]
g = Game(scale=5, map=here, tile=tile, items={"nu_phone": 1, "app_banking": 1, "app_map": 1},
         variables={"visitedcottoncafe": "yes"})
without_picture()
print("map slug", g.client.map_manager.map_slug)


def open_map() -> None:
    g.press("menu")
    g.choose("nu phone")
    keys(g, "right", "a")


if part == "visits":
    # The first tile after the door or the road into each town, and one that is not.
    for town, spot in (("spyder_leather_town", (20, 20)), ("spyder_leather_town", (38, 32)), ("spyder_flower_city", (38, 4)),
                       ("spyder_timber_town", (4, 1)), ("spyder_candy_town", (20, 20)), ("spyder_paper_town", (20, 13)),
                       ("spyder_cotton_town", (31, 18))):
        g.teleport(town, spot)
        g.step(60)
        print(town, spot, list(g.player.tracker.locations))
else:
    for town in ["cotton_town", "paper_town"] if part != "all" else TOWNS:
        g.action("add_tracker", "player", town)
    open_map()
    look(g, part, full=True, places=True, check=True)
    for widget in g.client.current_state.menu.get_widgets():
        if widget.get_title():
            print("  ", widget.get_title(), "underlined", bool(getattr(widget, "_underline", False)), "selectable", widget.is_selectable)
    keys(g, "down", "down", "right", "up", "a")
    keys(g, "b")
print("errors", g.errors)
