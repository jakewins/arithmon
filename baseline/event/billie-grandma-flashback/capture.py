"""capture.py no | cancel | yes: the package in Billie's house, and each answer. The scene has its own baseline."""

import sys

from driver import Game

which = sys.argv[1]
MAP = "spyder_paper_rival_downstairs"
g = Game(map=MAP, tile=(7, 9), facing="right", scale=5 if which == "no" else 1)


def package(what: str, shot: str | None = None) -> bool:
    """Press A at the package. True if it asks."""
    g.press("a")
    pages = g.read_dialogs(shot=shot)
    menu = g.menu()
    print(f"{what}: {pages} menu {menu and menu['options']} selected {menu and menu['selected']}")
    return menu is not None


def tell(what: str) -> None:
    s = g.state()
    print(f"{what}: {s['map']} {s['tile']} {s['facing']} free {s['free']} music {s['music']}",
          {k: s["variables"].get(k) for k in ("billie_grandma", "flashback")},
          "sprite", g.player.appearance_manager.state.sprite_name)


package("first press", "package" if which == "no" else None)
g.step(20)
if which == "no":
    g.shot("question")
if which == "cancel":
    g.press("b", after=30)
    tell("after cancel")
    package("second press")
    g.press("b", after=30)
else:
    g.choose(which)
    g.step(5)
    tell(f"after {which}")
    maps = [(g.map, g.state()["music"])]
    pages = 0
    while not (g.is_free() and not g.busy_events()):
        if g.dialog():
            g.finish_text()
            pages += 1
            g.press("a")
        g.step()
        now = g.map, g.state()["music"]
        if now != maps[-1]:
            maps.append(now)
    g.step(60)
    print("scene:", pages, "pages, maps and music", maps, "sounds", g.sound_log)
    tell("at the end")
    package("second press")
    g.teleport("spyder_paper_town", (32, 7))
    g.wait_free()
    door = next(t for t in g.teleports() if t["to_map"] == MAP)
    print("out and in again", g.go_through(door))
    g.walk_to(7, 9)
    g.turn("right")
    package("third press")
    g.teleport("spyder_paper_daycare", (3, 7), "up")
    print("daycare afterwards", g.npcs(), "variables", {k: g.variables().get(k) for k in ("billie_grandma", "flashback")})
    g.press("a")
    print("Granny", g.read_dialogs())
print("errors", g.errors)
