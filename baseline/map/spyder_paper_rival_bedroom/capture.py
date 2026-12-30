"""capture.py room | radio <hour>: Billie's bedroom, and what the radio plays at an hour of the day."""

import sys

from driver import Game
from room import map_picture, report_doors, report_events, report_presses

MAP = "spyder_paper_rival_bedroom"
which = sys.argv[1]

if which == "room":
    g = Game(map=MAP, tile=(2, 4), facing="up")
    print("music", g.state()["music"], "npcs", g.npcs())
    map_picture(g, "map")
    report_presses(g)
    for name, tile, facing in (("bed", (5, 4), "down"), ("shelf", (5, 3), "up"), ("weights", (1, 5), "down")):
        g.walk_to(*tile)
        g.turn(facing)
        g.press("a")
        print(name, tile, facing, g.read_dialogs(shot=name))
    g.walk_to(2, 4)
    g.turn("up")
    g.press("a")
    print("computer", g.wait_menu())
    g.choose("log off")
    report_doors(g)
    report_events(g)
else:
    hour = int(sys.argv[2])
    g = Game(map="spyder_paper_rival_downstairs", tile=(2, 3), facing="right", hour=hour, scale=5)
    g.walk_one("r")
    g.wait_until(lambda: g.map == MAP and g.is_free(), "the bedroom")
    g.step(30)
    print("hour", hour, "stage_of_day", g.variables().get("stage_of_day"))
    g.walk_to(0, 4)
    g.turn("down")
    g.press("a", after=60)
    state = g.client.current_state

    def screen() -> list[str]:
        return [f"{w.get_title()} {w.get_value() if hasattr(w, 'get_value') and type(w).__name__ in ('RangeSlider', 'ProgressBar') else ''}".strip()
                for w in g.client.current_state.menu.get_widgets() if w.get_title()]

    print(state.name, screen(), "music", g.state()["music"])
    print("  first chosen", g.menu()["options"][g.menu()["selected"]])
    if hour == 12:
        g.shot("radio", full=True)
        for key in ("right", "right", "right", "left", "left", "left", "left"):
            g.press(key, after=10)
            if g.client.current_state.name == "DialogState":
                print("  ", key, "tunes in, and a text comes by itself:", g.read_dialogs())
            print("  ", key, screen())
    while "Play" not in g.menu()["options"][g.menu()["selected"]]:
        g.press("down", after=10)
    g.press("a", after=60)
    print("  play:", g.dialog())
    if hour == 9:
        g.shot("radio-plays")
    g.read_dialogs()
    print("  then", g.client.current_state.name, "music", g.state()["music"])
    g.press("b", after=30)
    print("  cancel ->", g.client.current_state.name, g.is_free())
print("errors", g.errors)
