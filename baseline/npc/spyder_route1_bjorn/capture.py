"""capture.py talk | states | ledge | start <seed>"""

import sys

from driver import DriverError, Game
from timeline import follow

BJORN, ROUTE = "spyder_route1_bjorn", "spyder_route1"
which = sys.argv[1]


def bjorn() -> tuple:
    n = g.client.get_npc(BJORN)
    return n.tile_pos, n.facing.value


def hold_still(tile: tuple[int, int]) -> None:
    """Put him on a tile and stop his wandering, so that a rare position can be looked at."""
    n = g.client.get_npc(BJORN)
    n.abort_movement()
    n.remove_collision()
    n.complete_tile_entry(tile)
    g.step(1)


def no_battles() -> None:
    events = g.client.map_manager.events
    events[:] = [e for e in events if not e.name.startswith("Encounters")]


if which == "talk":
    g = Game(map=ROUTE, tile=(20, 18), facing="up", settle=False)
    no_battles()
    n = g.client.get_npc(BJORN)
    print("frame", g.frame, "bjorn", n and bjorn())
    last = None
    for _ in range(600):
        if g.client.get_npc(BJORN) and bjorn() != last:
            last = bjorn()
            print("  frame", g.frame, last)
        g.step()
    n = g.client.get_npc(BJORN)
    print("name", n.name, "sprite", n.appearance_manager.state.sprite_name, "party", len(n.monsters))
    before = g.variables()
    for i in range(6):
        for _ in range(30):
            try:
                g.talk(BJORN)
                break
            except DriverError:  # He wandered into the way.
                g.step(20)
        print("talk", i + 1, "player", g.tile, g.player.facing.value, "bjorn", bjorn())
        follow(g, "talk" if i == 0 else "")
        print("   events", [e["name"] for e in g.event_log if e["name"].startswith("Talk")])
        at = bjorn()[0]
        g.step(300)
        print("   5 s later, still looked at:", at, "->", bjorn())
        g.press({"up": "down", "down": "up", "left": "right", "right": "left"}[g.player.facing.value], hold=1)
        steps, was, start = [], bjorn()[0], g.frame
        for _ in range(240):
            g.step()
            if bjorn()[0] != was:
                was = bjorn()[0]
                steps.append((g.frame - start, was))
        print("   the player looks away, 4 s:", steps)
    print("changed variables", {k: v for k, v in g.variables().items() if before.get(k) != v and "step" not in k})
    print("states", g.client.current_state.name, "battle", g.combat(), "sounds", g.sound_log)
elif which == "start":
    g = Game(map=ROUTE, tile=(20, 18), facing="up", settle=False, seed=int(sys.argv[2]))
    g.step(1)
    first = bjorn()
    tiles = []
    for second in range(4):
        g.step(60 if second else 30)
        tiles.append(bjorn()[0])
    print("seed", sys.argv[2], "made at", first, "after 0.5, 1.5, 2.5, 3.5 s", tiles)
elif which == "states":
    # One variable set after another, on one game: he is made again each time the map loads.
    g = Game(map=ROUTE, tile=(20, 18), facing="up")
    for v in ({}, {"seentimber": "yes"}, {"captainreturns": "yes"}):
        g.set_variables(v)
        g.teleport("spyder_paper_town", (20, 13))
        g.wait_free()
        g.teleport(ROUTE, (20, 18))
        no_battles()
        g.wait_free()
        print("with", v, "->", g.npcs())
        for _ in range(30):
            try:
                g.talk(BJORN)
                break
            except DriverError:
                g.step(20)
        print("   ", g.read_dialogs())
else:
    # He stands at the foot of the ledge when the player comes down.
    g = Game(map=ROUTE, tile=(13, 8), facing="down")
    no_battles()
    hold_still((20, 14))
    print("nobody below: down from (13,9) ->", g.walk("d"), g.walk_one("d"), g.tile)
    for attempt in range(20):  # He wanders all the time, so try until he is still there.
        g.teleport(ROUTE, (13, 9))
        hold_still((13, 11))
        g.walk_one("d")
        if g.tile == (13, 10) and bjorn()[0] == (13, 11):
            break
    print("attempt", attempt, "player", g.tile, g.player.facing.value, "bjorn", bjorn())
    print("open", g.exits(g.tile) or "none")
    g.shot("ledge")
    print("each way:", {d: g.walk_one(d) for d in "udlr"}, g.tile, "bjorn", bjorn())
    hold_still((13, 11))
    g.press("down", hold=1)
    g.step(1200)
    print("the player looks down for 20 s: player", g.tile, "bjorn", bjorn(), "open", g.exits(g.tile) or "none")
    g.press("a")
    print("A:", g.read_dialogs())
    g.press("left", hold=1)
    start = g.frame
    g.wait_until(lambda: "d" in g.exits(g.tile), "him to move")
    print("the player looks left: free after", g.frame - start, "frames, bjorn", bjorn())
    print("down:", g.walk_one("d"), g.tile)
print("errors", g.errors)
