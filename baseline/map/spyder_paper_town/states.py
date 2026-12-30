"""states.py <state> | captain | yard | swim | swim-returned

<state>: the whole map, what A does from each tile, and the open doors, in one state of the story.
captain: the captain's boat. yard: the yard of the daycare and the strip in the east. swim: the pier behind the "Under repairs" sign, from the water."""

import json
import sys
from pathlib import Path

from driver import DriverError, Game
from room import map_picture, report_events, report_presses, send_away, walkable
from walkability import moves

TOWN = "spyder_paper_town"
BEFORE = {"firstfightdue": None, "firstfightend": None, "mymonchoice": None}
STATES = {  # Variables that differ from after the first fight, and has the player a monster?
    "not-met": ({**BEFORE, "dantefirst": None, "dantebin": None}, False),
    "met": ({**BEFORE, "dantebin": None}, False),
    "bins": (BEFORE, False),
    "free": ({}, True),
    "timber": ({"seentimber": "yes"}, True),
    "returned": ({"seentimber": "yes", "captainreturns": "yes"}, True),
    "night": ({}, True),
}
FROLICKING = {
    "spyder_rockittenfrolicking": "Create Conileaf",
    "spyder_conileaffrolicking": "Create Rockitten",
}


def boat() -> None:
    for state in ({}, {"seentimber": "yes"}, {"seentimber": "yes", "seencandy": "yes"}):
        g.set_variables(state)
        for tile, facing in (((3, 14), "right"), ((5, 14), "left"), ((4, 13), "down")):
            g.walk_to(*tile)
            g.turn(facing)
            g.press("a")
            pages = g.read_dialogs(shot="captain" if state.get("seencandy") and facing == "down" else None)
            print("state", state, "from", tile, pages, g.wait_menu()["options"],
                  "captain faces", g.client.get_npc("spyder_captain").facing.value)
            g.step(20)
            if state.get("seencandy") and facing == "down":
                g.shot("captain-choice")
            g.press("b", after=40)
            print("  cancel ->", g.is_free(), g.tile, "rivergoto", g.variables().get("rivergoto"))
    for place in ("paper", "leather", "flower", "timber", "candy port"):
        g.teleport(TOWN, (4, 13), "down")
        g.wait_free()
        g.press("a")
        g.read_dialogs()
        g.choose(place)
        g.step(120)
        g.wait_free()
        print(place, "->", g.map, g.tile, g.player.facing.value, "rivergoto", g.variables().get("rivergoto"))


def yard() -> None:
    """The two parts of the map that are open only by way of other maps."""
    print("npcs", g.npcs())
    for slug in FROLICKING:
        for _ in range(20):
            try:
                g.talk(slug)
                break
            except DriverError:  # It wandered into the way.
                g.step(30)
        g.step(30)
        print("A at", slug, "->", g.dialog(), "free", g.is_free(), g.player.facing.value)
    for slug, event in FROLICKING.items():
        send_away(g, slug, event)
    report_presses(g)
    g.teleport(TOWN, (37, 7))
    print("the strip by the east exit:", walkable(g))
    report_presses(g)


def pier() -> None:
    def say(what: str) -> None:
        g.step(20)
        print(f"{what}: at {g.tile} {g.player.facing.value}, open {g.exits(g.tile) or 'none'},",
              g.player.appearance_manager.state.sprite_name, "swimming", g.variables().get("swimming"))

    events = g.client.map_manager.events
    events[:] = [e for e in events if not e.name.startswith("Swim Encounters")]
    say("start, in the water")
    print("the swimmer gets to", {t: t in walkable(g) for t in ((4, 14), (4, 15), (4, 16), (4, 17))})
    g.walk_to(4, 17)
    say("below the pier")
    g.walk("u")
    say("up")
    g.shot(which)
    for letter in "dlr":
        print("  steps", letter, g.walk_one(letter))
    g.walk_one("u")
    say("up again")
    g.press("a")
    print("A:", g.read_dialogs())
    g.step(30)
    if g.menu():
        print("  it is the captain:", g.menu()["options"])
        g.press("b", after=40)
    if g.tile == (4, 15):
        g.walk("d")
    g.press("down", hold=1)
    say("the player looks at the water")
    g.press("a")
    print("A:", g.read_dialogs(), g.wait_menu()["options"])
    g.step(20)
    g.choose("yes")
    g.step(30)
    print("steps d", g.walk_one("d"))
    say("in the water again")
    g.walk_to(1, 15)
    g.walk_one("l")
    g.wait_until(lambda: g.map != TOWN and g.is_free(), "Route C")
    print("the west edge ->", g.map, g.tile, g.player.facing.value)
    g.key("right", True)
    g.wait_until(lambda: g.map == TOWN, "Paper Town")
    g.key("right", False)
    g.wait_free()
    print("back to the right ->", g.map, g.tile, g.player.facing.value)


which = sys.argv[1]
if which == "captain":
    g = Game(map=TOWN, tile=(5, 13), variables={"captainreturns": "yes"})
    boat()
elif which == "yard":
    g = Game(map=TOWN, tile=(22, 3), variables={"captainreturns": "yes"})
    yard()
elif which.startswith("swim"):
    back = {"captainreturns": "yes"} if which == "swim-returned" else {}
    g = Game(map=TOWN, tile=(0, 15), facing="right", variables={"swimming": "yes", **back},
             items={"surfboard": 1})
    pier()
else:
    variables, monster = STATES[which]
    party = {} if monster else {"party": []}
    g = Game(map=TOWN, tile=(20, 13), variables=variables, hour=22 if which == "night" else 12, **party)
    print("npcs", g.npcs(), "music", g.state()["music"], 
          [e["name"] for e in g.event_log if "Environment" in e["name"]])
    if which in ("free", "returned", "night"):
        map_picture(g, "map" if which == "free" else f"map-{which}")
    if which != "night":
        for slug, event in FROLICKING.items():
            if g.client.get_npc(slug):
                send_away(g, slug, event)
        same = json.loads((Path(__file__).parent / "walkability.json").read_text())["moves"]
        now = {f"{x},{y}": letters for (x, y), letters in moves(g).items()}
        print("steps as in walkability.json:", now == same)
        report_presses(g)
        print("doors that are open now:", sorted({(d["x"], d["y"], d["to_map"]) for d in g.teleports(active_only=True)}))
        if which == "free":
            report_events(g)
    if which == "timber":
        g.walk_to(16, 5)
        g.turn("up")
        g.press("a")
        print("daycare sign", g.read_dialogs(shot="daycare_open"))
    if which == "free":
        g.walk_to(12, 13)
        g.turn("up")
        g.press("a")
        print("manor sign", g.read_dialogs(shot="manor_sign"))
        g.walk_to(28, 6)
        g.turn("up")
        g.press("a")
        print("rival sign", g.read_dialogs(shot="rival_sign"))
print("errors", g.errors)
