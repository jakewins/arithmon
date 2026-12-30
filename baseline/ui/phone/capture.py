"""One Game per process: capture.py given | apps | keys | outside"""

import sys

from driver import Game
from screens import keys, look

part = sys.argv[1]
APPS = {"app_map": 1, "app_banking": 1, "app_contacts": 1, "app_radio": 1, "app_tuxepedia": 1}
items = {"nu_phone": 1}
if part in ("given", "keys", "outside"):
    # The order in which Mom gives them.
    items |= {"app_banking": 1, "app_map": 1}
if part == "apps":
    items |= APPS
where = {"map": "spyder_route1", "tile": (23, 5)} if part == "outside" else {"map": "spyder_cotton_town", "tile": (31, 18)}
g = Game(scale=5, money=500, items=items, variables={"visitedcottoncafe": "yes"}, **where)
print("map type", g.client.map_manager.map_type, "locations", list(g.player.tracker.locations))


def cursor(*buttons: str) -> None:
    """The lines are numbered down the columns: an app's picture, then its name."""
    for button in buttons:
        keys(g, button)
        print("     line", (g.menu() or {}).get("selected"))


def open_phone() -> None:
    g.press("menu")
    print("pause menu", g.menu())
    g.choose("nu phone")


open_phone()
g.step(20)
look(g, part, shot=part != "keys", full=True, places=True)
if part == "apps":
    cursor(*["right"] * 5, *["down"] * 9, "left")
if part == "keys":
    cursor("right", "right", "right", "left", "down", "down", "up", "up", "up", "up")
    keys(g, "a", "a")
    cursor("down")
    keys(g, "a", "a", "b")
    g.choose("nu phone")
    keys(g, "menu")
if part == "outside":
    keys(g, "a")
    cursor("a", "right")
    keys(g, "a")
print("state", g.client.current_state.name)
print("errors", g.errors)
