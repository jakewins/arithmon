"""capture.py day|night|signs|doors <first> <last>|sarah|captain|sail <place>|swim <y>: Leather Town. See BASELINE.md."""

import sys

from driver import Game
from room import map_picture, report_doors, report_events, report_presses, walkable

which = sys.argv[1]
TOWN = "spyder_leather_town"
CAPTAIN = {"captainreturns": "yes"}
g = Game(map=TOWN, tile=(37, 32), facing="left", hour=22 if which == "night" else 12, party=[("rockitten", 20)],
         variables=CAPTAIN if which in ("captain", "sail") else None)
g.wait_free()


def at(tile: tuple[int, int], facing: str) -> None:
    g.teleport(TOWN, tile, facing)
    g.wait_free()


def tell(name: str, tile: tuple[int, int], facing: str, picture: bool = True) -> None:
    at(tile, facing)
    g.press("a")
    print(name, tile, facing, g.read_dialogs(shot=name if picture else None), "menu", g.menu(), "npcs", g.npcs())


if which in ("day", "night", "captain"):
    print("music", g.state()["music"], "npcs", g.npcs())
    map_picture(g, {"day": "map", "night": "map-night", "captain": "map-captain"}[which])
if which == "day":
    g.walk_to(38, 32)
    g.step(10)
    print("trackers", list(g.player.tracker.locations) if hasattr(g.player, "tracker") else None)
    doors = {(t["x"], t["y"]) for t in g.teleports(active_only=True)}
    report_presses(g, [t for t in walkable(g) if t not in doors])
if which == "signs":
    for name, tile, facing in (
        ("sign-town", (36, 31), "up"), ("sign-cafe", (9, 25), "up"), ("sign-cbd", (18, 12), "up"),
        ("sign-scoop", (12, 10), "up"), ("sign-route3", (5, 2), "up"), ("sign-shaft1", (14, 4), "up"),
        ("sign-shaft2", (21, 4), "up"), ("locked1", (13, 35), "up"), ("locked2", (24, 28), "up"),
        ("locked3", (27, 35), "up"), ("note1", (31, 14), "left"), ("note2", (31, 13), "left"),
        ("note3", (31, 12), "left"), ("note4", (31, 11), "left"),
        ("filbur", (18, 16), "up"), ("filbur-side", (19, 15), "left"),
    ):
        tell(name, tile, facing)
    at((23, 10), "up")
    g.shot("clinic-outside")
if which == "doors":
    doors = g.teleports(active_only=True)[int(sys.argv[2]):int(sys.argv[3])]
    g.teleports = lambda active_only=True: doors  # Only a part, to keep a run short.
    report_doors(g)
if which == "captain":
    print("presses near him")
    report_presses(g, [t for t in walkable(g) if 13 <= t[0] <= 18 and 17 <= t[1] <= 21])
    for late in ({}, {"seentimber": "yes"}, {"seentimber": "yes", "seencandy": "yes"}):
        g.set_variables({"seentimber": None, "seencandy": None, **late})
        g.talk("spyder_captain")
        print(late, g.read_dialogs(shot="captain" if not late else None), g.menu(), "from", g.tile, g.npcs())
        g.step(20)
        g.shot(f"captain-menu-{len(late)}")
        g.press("b", after=30)
        print("  after B free", g.is_free(), "rivergoto", g.variables().get("rivergoto"), g.map, g.tile)
        g.wait_free()
if which == "sail":
    g.set_variables({"seentimber": "yes", "seencandy": "yes"})
    at((17, 19), "left")
    g.talk("spyder_captain")
    g.read_dialogs()
    options = g.menu()["options"]
    print(options)
    g.choose(options[int(sys.argv[2])])
    for _ in range(300):
        g.step()
    print("arrived", g.map, g.tile, g.player.facing.value, "music", g.state()["music"], "rivergoto",
          g.variables().get("rivergoto"), "npcs", g.npcs(), "free", g.is_free(), "text", g.dialog())
if which == "swim":
    y = int(sys.argv[2])
    g.set_variables({"swimming": "yes"})
    g.wait_until(lambda: (0, y) in walkable(g), "the river to open", 5)
    door = next(t for t in g.teleports(active_only=True) if (t["x"], t["y"]) == (0, y))
    print("swims to", (0, y), "->", g.go_through(door), g.player.facing.value, "music", g.state()["music"])
    g.shot(f"swim-{y}")
if which in ("day", "night", "signs"):
    report_events(g)
print("errors", g.errors)
