"""capture.py menu <town> | trip <town> | again <town>: the captain's boat. See BASELINE.md.

Towns: paper_town, leather_town, flower_city, timber_town, candy_port."""

import signal
import sys

from driver import DriverError, Game
from room import walkable
from walkability import take_control

signal.alarm(110)  # SDL swallows a plain kill of a run that hangs.
mode, town = sys.argv[1:3]
# Where the boat lands, and how the menu calls the town.
PIERS = {
    "paper_town": ((4, 13), "paper"), "leather_town": ((17, 19), "leather"), "flower_city": ((17, 30), "flower"),
    "timber_town": ((8, 21), "timber"), "candy_port": ((37, 13), "candy port"),
}
SEEN = {"none": {}, "timber": {"seentimber": "yes"}, "both": {"seentimber": "yes", "seencandy": "yes"}, "candy": {"seencandy": "yes"}}
HOME = f"spyder_{town}"
g = Game(map=HOME, tile=PIERS[town][0], party=[("rockitten", 60)], variables={"captainreturns": "yes", "seentimber": "yes", "seencandy": "yes"})
g.wait_free()


def ask() -> list[str]:
    g.talk("spyder_captain")
    return g.read_dialogs()


def home() -> None:
    g.teleport(HOME, PIERS[town][0])
    g.wait_free()


if mode == "menu":
    captain = next(n for n in g.npcs() if n["slug"] == "spyder_captain")
    print("captain", (captain["x"], captain["y"]), captain["facing"], "lands at", PIERS[town][0], "exits", g.exits(PIERS[town][0]))
    for name, seen in SEEN.items():
        home()
        g.set_variables({"seentimber": None, "seencandy": None, **seen})
        g.step(5)
        print("==", name, {k: v for k, v in g.variables().items() if k.startswith("seen")})
        try:
            print("from", g.tile, end=" ")
            print(ask(), "from", g.tile, g.player.facing.value)
        except DriverError as error:
            print("no talk:", error)
            continue
        for _ in range(3):
            menu = g.menu()
            if not menu:
                break
            g.step(40)
            print("menu", g.menu()["options"], "at", g.menu()["selected"])
            if name == "both" and town == "leather_town":
                g.shot("menu")
            g.press("b", after=30)
            print("cancel: rivergoto", g.variables().get("rivergoto"), "map", g.map, g.tile, "free", g.is_free(), "text", g.read_dialogs())
        else:
            take_control(g)
            g.client.event_engine.resume()

if mode == "trip":
    for to, (pier, label) in PIERS.items():
        home()
        try:
            text = ask()
            stood = g.tile
            g.step(40)
            g.choose(label)
        except DriverError as error:
            print(to, "not chosen:", error)
            continue
        first, seen = g.frame, []
        for _ in range(60 * 12):
            now = (g.map, g.tile, g.player.facing.value)
            if not seen or seen[-1] != now:
                seen.append(now)
            g.step()
            if g.is_free() and g.frame - first > 90 and not g.busy_events():
                break
        g.step(60)
        captain = next(((n["x"], n["y"], n["facing"]) for n in g.npcs() if n["slug"] == "spyder_captain"), None)
        print(f"{town} {stood} -> {to}:", " > ".join(f"{m.removeprefix('spyder_')} {t} {f}" for m, t, f in seen), "frames", g.frame - first)
        print("   now", g.map, g.tile, g.player.facing.value, "captain", captain, "exits", g.exits(g.tile), "can reach", len(walkable(g)),
              "rivergoto", g.variables().get("rivergoto"), "music", g.state()["music"], "free", g.is_free())
        if town == "leather_town" and to in ("timber_town", "candy_port"):
            g.shot(f"arrive-{to}")
        # Speak to the captain where the boat landed.
        try:
            print("   again", ask(), "from", g.tile, (g.menu() or {}).get("options"))
        except DriverError as error:
            print("   captain out of reach:", error)
        take_control(g)
        g.client.event_engine.resume()

if mode == "again":
    # From how many tiles the captain answers, and Space held through the text and the list.
    captain = next(n for n in g.npcs() if n["slug"] == "spyder_captain")
    for facing, (dx, dy) in {"up": (0, 1), "down": (0, -1), "left": (1, 0), "right": (-1, 0)}.items():
        tile = captain["x"] + dx, captain["y"] + dy
        path = tile == g.tile or g.find_path([tile])
        print("beside", tile, "reached" if path or path == "" else "not reached")
    g.talk("spyder_captain")
    g.read_dialogs()
    for _ in range(6):
        g.press("a", after=4)
    g.step(200)
    print("mashed", g.map, g.tile, g.variables().get("rivergoto"), "free", g.is_free())
print("errors", sorted(set(g.errors)))
