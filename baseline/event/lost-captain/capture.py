"""capture.py story|friends|return <x>|before|lost|josephine yes|no: the lost captain, and the only way through the mansion. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow
from trainers import fights

signal.alarm(110)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
arg = sys.argv[2] if len(sys.argv) > 2 else ""
HALL, CELLAR, TOP = "spyder_mansion", "spyder_mansion_basement", "spyder_mansion_top"
START = {"story": (HALL, (10, 16)), "friends": (HALL, (10, 16)), "return": (CELLAR, (6, 20)), "before": (CELLAR, (6, 20)), "lost": (CELLAR, (13, 3)), "josephine": (CELLAR, (11, 20))}[mode]
weak = mode == "lost"
g = Game(map=START[0], tile=START[1], party=[("rockitten", 5)] if weak else [("rockitten", 70), ("nut", 70), ("budaye", 70)],
         variables={"foundcaptain": "yes"} if mode == "return" else None)


def no_wild() -> None:
    """No wild monsters, and no monster of ours that evolves in between."""
    events = g.client.map_manager.events
    events[:] = [e for e in events if e.name != "Evolution all" and not any(a.type == "random_encounter" for a in e.acts)]


def fight() -> str:
    """The fight that a step has begun, if one has. Prints who."""
    first = g.frame
    while g.is_free() and g.frame - first < 5:
        g.step()
    if g.is_free():
        return ""
    before = g.read_dialogs()
    if g.combat() is None and not before:
        return ""
    g.wait_turn()
    print("  FIGHT at", g.map, g.tile, [(m["slug"], m["level"]) for m in g.combat()["enemy"]["party"]], before)
    result = g.play_battle(120)
    print("   ", result, g.read_dialogs())
    g.wait_free()
    for m in g.player.monsters:
        m.current_hp = m.hp
        for t in m.moves.current_moves:
            t.next_use = 0
    return result


def go(x: int, y: int) -> None:
    """Walk there with real keys, and fight whoever is met. Avoids every fight that can be avoided."""
    no_wild()
    fought = []
    while g.tile != (x, y):
        sights = {t for slug, f in fights(g).items() for t in f["sight"] if slug not in beaten}
        path = g.find_path([(x, y)], sights)
        if path is None:
            path = g.find_path([(x, y)])
        if path is None:
            print("NO WAY from", g.map, g.tile, "to", (x, y))
            return
        g.walk_one(path[0])
        g.step(2)
        here = {slug for slug, f in fights(g).items() if g.tile in f["sight"]} - beaten
        if here:
            if fight() != "won":
                return
            beaten.update(here)
            fought += here
    print("walked to", g.map, g.tile, "by way of", fought)


def door(letter: str) -> None:
    home = g.map
    g.key({"u": "up", "d": "down"}[letter], True)
    g.wait_until(lambda: g.map != home, "the next map", 10)
    g.key({"u": "up", "d": "down"}[letter], False)
    g.wait_free()
    no_wild()
    print("door to", g.map, g.tile, g.player.facing.value, "npcs", len(g.npcs()))


def people() -> list:
    return [n["slug"] for n in g.npcs()]


beaten: set[str] = set()
no_wild()
if mode == "friends":
    go(4, 8)
    print("exits beside the friends", g.exits((4, 8)), g.exits((4, 9)))
    g.shot("friends")
if mode == "story":
    go(15, 4)
    g.shot("hole")
    door("u")
    print("up from the arrival:", g.exits((13, 3)))
    g.shot("cellar-arrival")
    go(3, 5)
    g.talk("spyder_basement_flick")
    print("captain", g.read_dialogs(shot="captain"), {k: g.variables().get(k) for k in ("foundcaptain", "captainreturns")})
    go(6, 20)
    door("u")
    print("friends there", "spyder_mansion_drinkingbuddya" in people())
    go(1, 14)
    g.walk_one("u")
    follow(g, "return")
    g.wait_free()
    print("after", people(), {k: g.variables().get(k) for k in ("foundcaptain", "captainreturns")}, "at", g.tile)
    go(1, 2)
    door("u")
    go(6, 2)
    g.talk("spyder_top_lenny")
    print("magician", g.read_dialogs(), g.items())
    go(1, 16)
    door("d")
    go(10, 16)
    door("d")
    print("all fights", beaten)
if mode in ("return", "before"):
    door("u")
    go(int(arg or 1), 14)
    g.walk_one("u")
    pages = follow(g)
    print("pages", pages, "captainreturns", g.variables().get("captainreturns"), people())
if mode == "lost":
    g.action("set_teleport_faint", "player", "spyder_flower_center.tmx", 6, 7)
    go(3, 5)
    g.talk("spyder_basement_flick")
    g.read_dialogs()
    go(6, 20)
    g.wait_until(lambda: g.map == "spyder_flower_center", "the centre", 60)
    g.step(120)
    print("wakes", g.map, g.tile, {k: g.variables().get(k) for k in ("foundcaptain", "captainreturns")})
if mode == "josephine":
    beaten.add("spyder_basement_catholi")
    g.client.map_manager.events[:] = [e for e in g.client.map_manager.events if e.name != "Talk Catholi"]
    for m in g.player.monsters:
        m.current_hp = 5
    for turn in range(3):
        g.talk("spyder_basement_josephine")
        g.step(20)
        print("text", g.read_dialogs(shot="josephine" if not turn else None), "menu", g.menu())
        if g.menu():
            g.choose(arg.upper())
            g.step(10)
            print("  then", g.read_dialogs(shot=f"josephine-{arg}"))
        g.wait_free()
        g.step(60)
        print("  hp", [m["hp"] for m in g.party()], {k: g.variables().get(k) for k in ("offer_josephine", "healed_josephine")})
        for m in g.player.monsters:
            m.current_hp = 5
print("errors", sorted(set(g.errors)))
