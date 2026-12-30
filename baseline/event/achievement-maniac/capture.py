"""capture.py yes|no|cancel: the Achievement Maniac asks for help. See BASELINE.md."""

import signal
import sys

from driver import DriverError, Game
from timeline import follow

signal.alarm(300)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
HOUSE, MANIAC = "spyder_citypark_house1", "spyder_citypark_house_maniac"
g = Game(map=HOUSE, tile=(6, 6), facing="up", party=[("rockitten", 5)])
g.wait_free()


def talk() -> None:
    for _ in range(40):  # He wanders.
        try:
            return g.talk(MANIAC)
        except DriverError:
            g.step(40)


def show(what: str) -> None:
    v = g.variables()
    print(what, {k: v.get(k) for k in ("maniac_achievements", "maniac_help")}, "book", g.items().get("book_wishes"),
          "missions", [m.slug for m in g.player.mission_controller.get_missions()], "npcs", g.npcs(), "player", g.tile, g.player.facing.value)


def visit(answer: str, name: str = "") -> None:
    talk()
    print(" says", g.read_dialogs(shot=name and f"{name}-ask"), "menu", g.menu())
    if g.menu():
        g.step(20)
        g.sound_log.clear()
        g.press("b", after=20) if answer == "cancel" else g.choose(answer)
        follow(g, name)
        print(" sounds", [s["sound"] for s in g.sound_log if "menu" not in s["sound"]])
    g.wait_free()
    show("after")


show("before")
visit(which, which if which == "yes" else "")
visit("no" if which != "yes" else "yes", "again" if which == "yes" else "")
if which == "yes":
    visit("yes")
    g.press("menu")
    print("pause menu", g.menu()["options"])
    g.press("b", after=30)
    g.open_bag()
    print("bag", g.menu())
    g.highlight("book of wishes")
    g.step(20)
    g.shot("bag")
    g.choose("book of wishes")
    g.step(30)
    print("the book chosen in the bag:", g.client.current_state.name, g.read_dialogs())
    for _ in range(20):
        if g.is_free():
            break
        g.press("b", after=30)
    # The variables of the later story: he has nothing to say about them.
    for state in ({"got_shammer": "yes"}, {"got_both_fossils": "yes"}, {"catgirl_candy_hastraded": "yes"}):
        g.set_variables(state)
        visit("yes")
print("errors", g.errors)
