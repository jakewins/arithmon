"""capture.py yes|no|cancel|poor|poor-required|poor-refuse|twice|line|side <1|2|3>|side-refuse <1|2|3>: the way into the museum. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow

signal.alarm(200)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
HOUSE = "spyder_leather_museum"
MONEY = {"poor": 49, "poor-required": 99, "poor-refuse": 99}
REFUSED = which in ("poor-required", "poor-refuse", "side-refuse")
g = Game(map="spyder_leather_town", tile=(25, 15), facing="up", money=MONEY.get(which, 500),
         variables={"notpaidmuseum": "yes"} if REFUSED else {})
g.wait_free()


def show(what: str) -> None:
    v = g.variables()
    print(what, "|", g.map, g.tile, g.player.facing.value, "money", g.state()["money"],
          {k: v.get(k) for k in ("paymuseum", "notpaidmuseum")}, "free", g.is_free(), "text", g.dialog())


def enter() -> None:
    g.walk_one("u")
    g.wait_until(lambda: g.map == HOUSE and g.is_free(), "the museum", 10)
    g.step(20)
    show("in the door")


def ask(answer: str, name: str = "") -> bool:
    """Walk up over the line at y 9 and answer. False if nothing was asked."""
    g.key("up", True)
    g.step(50)
    g.key("up", False)
    if g.client.current_state.name == "WorldState":
        g.step(60)
        show("not asked")
        return False
    show("asked on")
    follow(g, name)
    print("  menu", g.menu() and g.menu()["options"], "selected", g.menu() and g.menu()["selected"])
    g.step(20)
    if name:
        g.shot(f"{name}-choice")
    g.sound_log.clear()
    if answer == "cancel":
        g.press("b", after=60)
    else:
        g.choose(answer)
    try:
        follow(g, name and f"{name}-{answer}")
    except ValueError as error:
        print("  THE GAME STOPS:", error)
        show("  then")
        sys.exit()
    g.step(90)
    print("  sounds", [s["sound"] for s in g.sound_log if "menu" not in s["sound"]])
    show(f"  after {answer}")
    return True


def leave() -> None:
    g.walk_to(1, 9)
    g.walk_one("d")
    g.wait_until(lambda: g.map != HOUSE and g.is_free(), "the town", 10)
    g.step(20)
    g.press("up", hold=1)
    show("outside")


enter()
if which.startswith("side"):
    if g.tile[0] != int(sys.argv[2]) - 1:
        print("tiles of row 10 and 9", [(x, y, sorted(g.exits((x, y)))) for y in (10, 9) for x in range(3)])
    g.teleport(HOUSE, (int(sys.argv[2]) - 1, 10), "up")
    ask("yes" if which == "side" else "no")
elif which == "twice":
    ask("yes", "")
    leave()
    enter()
    ask("yes", "")
    leave()
    enter()
    ask("no")
    leave()
    enter()
    ask("no", "required")
    enter()
    ask("yes", "required")
    leave()
    enter()
    ask("no")
elif which == "line":
    ask("no")
    g.walk_to(1, 9)
    show("back on the line, facing down")
    ask("no")
else:
    ask({"poor": "yes", "poor-required": "yes", "poor-refuse": "no"}.get(which, which), which if which in ("yes", "no", "poor") else "")
    if which == "cancel":
        ask("cancel")
print("errors", g.errors)
