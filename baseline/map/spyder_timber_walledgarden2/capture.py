"""capture.py <mode> [args]: the second room of the Walled Garden, Midas and Billie. The modes of baseline/tools/tour.py, and midas | billie | tap <augustus or midas> <frames> | loss | after. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow, look
from tour import main

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
args = sys.argv[1:]
HOME, START = "spyder_timber_walledgarden2", (7, 18)
weak = args[0] in ("lose", "loss")
g = Game(map=HOME, tile=START, facing="up", party=[("rockitten", 5)] if weak else [("rockitten", 100), ("nut", 100)],
         items={"gold_pass": 1}, variables={"kernelquest": "done", "datacenterbillie": "yes"})  # fmt: skip
if args[0] == "press":
    g.set_variables({"walledbillie": "yes"})
g.action("set_teleport_faint", "player", "spyder_timber_center.tmx", 6, 7)
g.wait_free()
MIDAS = "spyder_walled_midas"


def beaten(*slugs: str) -> None:
    for slug in slugs:
        g.action("set_battle", "player", "won", f"spyder_walled_{slug}")


def scene(name: str = "") -> None:
    follow(g, name, most=30)
    if g.combat():
        g.wait_turn()
        print("fight", [(m["slug"], m["level"], m["max_hp"], m["techniques"]) for m in g.combat()["enemy"]["party"]], "music", g.state()["music"])
        if name:
            g.shot("battle")
        money = g.state()["money"]
        print(g.play_battle(120), "money", g.state()["money"] - money)


def show(what: str) -> None:
    now = look(g)
    print(what, g.map, now["player"], now["npcs"], "free", g.is_free(), "running", g.busy_events(), "music", g.state()["music"], g.variables().get("walledbillie"))


if args[0] == "midas":
    # The way to see Midas's battle: Musa and Augustus are beaten, and the room is entered again.
    beaten("rufus", "crassus", "osman", "alexander", "musa", "augustus")
    scene("midas")
elif args[0] == "tap":
    # tap augustus|midas <frames>: A every so many frames from the end of the battle on, or 0: never.
    who, every = args[1], int(args[2])
    beaten("rufus", "crassus", "osman", "alexander", "musa", *(["augustus"] if who == "midas" else []))
    g.teleport(HOME, (4, 9) if who == "augustus" else (12, 9), "up")
    if who == "augustus":
        g.wait_free()
        g.walk_one("u")
    follow(g)
    g.wait_turn()
    print("battle with", [m["slug"] for m in g.combat()["enemy"]["party"]])
    was, update = None, g.client.update

    def traced(dt: float) -> None:
        # Each change of the screens and the running events, from the last blow on.
        global was
        update(dt)
        now = (g.client.active_state_names, g.busy_events(), [n["slug"] for n in g.npcs() if n["slug"] in (MIDAS, "spyder_billie")])
        if now != was and len(now[1]) > 1:
            print(f"  frame {g.frame}", *now)
        was = now

    g.client.update = traced
    try:
        while g.combat():
            g.use_technique()
        for frame in range(3000):
            if every and frame % every == 0:
                g.press("a", hold=2, after=0)
            g.step()
            now = (g.client.active_state_names, g.busy_events(), g.dialog(), g.map)
            if now != was:
                print(f"  +{frame}", *now)
            was = now
            if g.combat():
                break
    except (ValueError, AssertionError) as error:
        print("CRASH", type(error).__name__, error, "after", was)
    show("end")
elif args[0] == "billie":
    # Midas is beaten, and the room is entered again, as after a restart.
    beaten("rufus", "crassus", "osman", "alexander", "musa", "augustus", "midas")
    follow(g, "billie")
    g.step(300)
    show("after")
    g.shot("end")
    g.walk_to(7, 17)
    g.walk_to(7, 18)
    g.key("down", True)
    g.wait_until(lambda: g.map != HOME, "the door", 10)
    g.key("down", False)
    g.wait_free()
    show("through the door")
elif args[0] == "loss":
    beaten("rufus", "crassus", "osman", "alexander", "musa", "augustus")
    scene()
    for _ in range(8):
        follow(g)
        g.step(100)
    show("after the loss")
    g.action("add_monster", "nut", 100)
    g.teleport(HOME, START, "up")
    print("back in the room")
    scene()
    follow(g)
    show("then")
elif args[0] == "after":
    beaten("rufus", "crassus", "osman", "alexander", "musa", "augustus", "midas")
    g.set_variables({"walledbillie": "yes"})
    g.teleport("spyder_timber_walledgarden1", (7, 3), "down")
    g.wait_free()
    g.teleport(HOME, START, "up")
    g.wait_free()
    show("later")
elif not main(g, START, [(4, 9), (11, 9), (8, 7), (2, 18), (13, 18)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
