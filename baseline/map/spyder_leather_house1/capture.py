"""capture.py room|talk|radio <hour>: a house in Leather Town. See BASELINE.md."""

import sys

from driver import DriverError, Game
from room import map_picture, report_doors, report_events, report_presses, send_away

HOUSE = "spyder_leather_house1"
radio = sys.argv[1] == "radio"
g = Game(map="spyder_leather_town" if radio else HOUSE, tile=(19, 36) if radio else (4, 5), facing="up",
         hour=int(sys.argv[2]) if radio else 12)
g.wait_free()
if radio:
    g.walk_one("u")
    g.walk_one("u")  # stage_of_day is set by a change of map.
    g.wait_until(lambda: g.map == HOUSE and g.is_free(), "the house")
    g.step(30)
print("music", g.state()["music"], "npcs", g.npcs())
if sys.argv[1] == "room":
    map_picture(g, "map")
    seen = set()
    for _ in range(60 * 60):
        g.step()
        seen |= {(n["slug"], n["x"], n["y"], n["facing"]) for n in g.npcs()}
    print("in a minute", len(seen), sorted(seen))
    send_away(g, "spyder_leatherhouse1_roger", "Create Tennis Player")
    report_presses(g)
    report_doors(g)
    report_events(g)
elif not radio:
    g.talk("spyder_leatherhouse1_gail")
    print("gail", g.read_dialogs(shot="gail"), g.npcs())
    for answer in ("earth", "fire", "cancel"):
        for _ in range(40):
            try:
                g.talk("spyder_leatherhouse1_roger")
                break
            except DriverError:
                g.step(40)
        print("roger", g.read_dialogs(shot="roger" if answer == "earth" else None), g.menu())
        if answer == "earth":
            g.step(20)
            g.shot("roger-menu")
        if answer == "cancel":
            g.step(20)
            g.press("b", after=20)
        else:
            g.choose(answer)
        print("  ", answer, "->", g.read_dialogs(shot="roger-end" if answer == "earth" else None), g.menu(),
              "grinflaretype", g.variables().get("grinflaretype"))
        g.wait_free()
else:
    g.walk_to(6, 5)
    g.turn("right")
    g.press("a", after=60)
    state = g.client.current_state
    print("stage_of_day", g.variables().get("stage_of_day"), state.name, g.menu())
    if sys.argv[2] == "9":
        g.shot("radio")
    while "Play" not in g.menu()["options"][g.menu()["selected"]]:
        g.press("down", after=10)
    g.press("a", after=60)
    print("  play:", g.read_dialogs(shot="radio-static" if sys.argv[2] == "12" else None), g.client.current_state.name)
    g.press("b", after=30)
    print("  cancel ->", g.client.current_state.name, g.is_free())
print("errors", g.errors)
