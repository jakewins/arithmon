"""capture.py room | before | after: the daycare. `before` and `after` are about Timber Town (`seentimber`)."""

import sys

from driver import Game
from room import map_picture, report_doors, report_events, report_presses

which = sys.argv[1]
MAP = "spyder_paper_daycare"
PIPER = "spyder_grannypiper"
after = {"seentimber": "yes"} if which == "after" else None
g = Game(map=MAP, tile=(3, 7), facing="up", variables=after, scale=5 if which == "after" else 1)


def piper(what: str, shot: str | None = None) -> None:
    before, mark = g.variables(), len(g.event_log)
    g.talk(PIPER)
    print(f"{what}: Granny {g.npcs()}, player {g.tile}")
    for page in g.read_dialogs(shot=shot):
        print("    ", page)
    print("     events", [e["name"] for e in g.event_log[mark:]], "then", g.client.current_state.name,
          "sets", {k: v for k, v in g.variables().items() if before.get(k) != v})


def pamphlet(shot: str) -> None:
    g.walk_to(8, 6)
    g.turn("up")
    g.press("a")
    print("pamphlet", g.read_dialogs(shot=shot))


if which == "room":
    print("music", g.state()["music"], "npcs", g.npcs())
    map_picture(g, "map")
    report_presses(g)
    g.set_variables({"seentimber": "yes"})
    print("with seentimber:")
    report_presses(g)
    g.set_variables({"seentimber": None})
    report_doors(g)
    report_events(g)
elif which == "before":
    piper("first talk", "piper")
    piper("second talk")
    piper("third talk")
    pamphlet("pamphlet")
else:
    piper("first talk after Timber Town")
    piper("again, one monster in the party")
    g.action("add_monster", "budaye", 5)
    piper("two monsters in the party")
    g.step(30)
    g.shot("daycare-screen")
    print("screen", g.menu())
    print("  texts", [w.get_title() for w in g.client.current_state.menu.get_widgets() if w.get_title()])
    g.press("b", after=30)
    print("cancel ->", g.client.current_state.name, g.is_free())
    pamphlet("pamphlet-open")
    g.set_variables({"return_monster": "no"})
    g.step(5)
    print("return_monster no ->", g.variables().get("return_monster"))
print("errors", g.errors)
