"""capture.py yes|no|poor|cancel|left|back: the way into the art shop costs $50. See BASELINE.md."""

import sys

from driver import Game
from timeline import follow

which = sys.argv[1]
SHOP = "spyder_cotton_artshop"
g = Game(map="spyder_cotton_town", tile=(16, 17), facing="up", money=49 if which == "poor" else 500,
         variables={"spokencottonhacker": "yes", "artshop_billie": "yes"})
g.walk_one("u")
g.wait_until(lambda: g.map == SHOP, "the shop", 10)
g.wait_free()
print("arrived", g.tile, "money", g.state()["money"])


def pay(answer: str, name: str = "", x: int = 2) -> None:
    g.walk_to(x, 10)
    g.key("up", True)
    g.wait_until(lambda: g.client.current_state.name != "WorldState", "the question", 5)
    g.key("up", False)
    print(" on", g.tile, g.player.facing.value)
    follow(g, name)
    print(" menu", g.menu() and g.menu()["options"])
    g.step(20)
    if name:
        g.shot(f"{name}-choice")
    if answer == "cancel":
        g.press("b", after=60)
        print(" after B", g.client.current_state.name, repr(g.dialog()))
        return
    try:
        g.choose(answer)
        follow(g)
    except ValueError as error:
        print(" THE GAME STOPS:", error)
        sys.exit()
    g.step(60)
    print(" then", g.map, g.tile, g.player.facing.value, "money", g.state()["money"], "paygallery", g.variables().get("paygallery"), "free", g.is_free())


pay("yes" if which in ("poor", "left", "back") else which, "fee" if which == "yes" else "", 1 if which == "left" else 2)
if which == "yes":
    g.walk_to(6, 7)
    print("in the room at", g.tile, "money", g.state()["money"])
if which == "back":
    g.walk_one("d")
    print("went back to", g.tile, "text", g.dialog())
    g.press("up", after=10)
    print("up again on", g.tile, g.player.facing.value)
    follow(g)
    print(" menu", g.menu() and g.menu()["options"])
print("errors", g.errors)
