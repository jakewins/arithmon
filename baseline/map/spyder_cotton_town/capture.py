"""capture.py day|night|doors <first> <last>|far <which>|states|late|monk: Cotton Town. See BASELINE.md."""

import sys

from driver import DriverError, Game
from room import map_picture, report_doors, report_events, report_presses, walkable
from timeline import follow

which = sys.argv[1]
TOWN = "spyder_cotton_town"
SCENES = {"spokencottonhacker": "yes", "visitedcottoncafe": "yes", "spokenmomcotton": "yes"}
LATE = {**SCENES, "dragonscavedrokoro": "yes"}
WALKERS = ("spyder_cottontown_monk",)
g = Game(map=TOWN, tile=(24, 30), hour=22 if which == "night" else 12, variables=LATE if which == "late" else SCENES)
if which == "late":
    g.action("set_battle", "player", "won", "spyder_dragonscave_benden")
    for slug in [n["slug"] for n in g.npcs()]:
        g.action("remove_npc", slug)
    g.step(30)


def look(what: str) -> None:
    print(what, "music", g.state()["music"])
    for n in g.npcs():
        print("   ", n)


look("at first")
if which in ("day", "night", "late"):
    map_picture(g, {"day": "map", "night": "map-night", "late": "map-late"}[which])
if which in ("day", "late"):
    for slug in WALKERS:
        if g.client.get_npc(slug):
            events = g.client.map_manager.events
            events[:] = [e for e in events if e.name != "Create Monk"]
            g.action("remove_npc", slug)
    g.step(10)
    report_presses(g)
if which == "late":
    doors = {(1, 7): "grove", (1, 8): "grove", (2, 36): "tunnel"}
    print("reached", [(t, n) for t, n in doors.items() if t in walkable(g)])
if which == "day":
    for name, tile, facing in (("scoop", (27, 36), "up"), ("cathedral", (17, 27), "up"), ("omnichannel", (22, 10), "up"),
                               ("town", (24, 38), "up"), ("fountain", (9, 25), "up"), ("locked1", (20, 35), "up"),
                               ("locked2", (35, 27), "up")):
        g.teleport(TOWN, tile, facing)
        g.wait_free()
        g.press("a")
        print(name, tile, g.read_dialogs(shot=f"sign-{name}"))
    g.teleport(TOWN, (24, 30))
    g.wait_free()
if which == "day":
    for slug in ("spyder_dragonscave_lazybrute", "spyder_statue_red"):
        try:
            g.talk(slug)
            print(slug, g.read_dialogs())
        except Exception as error:
            print(slug, str(error)[:200])
        g.wait_free()
if which == "doors":
    first, last = int(sys.argv[2]), int(sys.argv[3])
    doors = g.teleports(active_only=True)[first:last]
    g.teleports = lambda active_only=True: doors  # Only a part, to keep a run short.
    report_doors(g)
if which == "far":
    # The doors that report_doors cannot take: a scene waits behind one, the others are reached in a special way.
    if sys.argv[2] == "garden":
        g.teleport(TOWN, (27, 4), "down")
        g.wait_free()
        g.walk_one("d")
        g.wait_until(lambda: g.map != TOWN, "the door", 10)
    elif sys.argv[2] == "test":
        g.teleport(TOWN, (38, 26), "up")
        g.wait_free()
        g.walk_to(38, 20)
        print("on foot at", g.tile, "exits", g.exits(g.tile))
        g.walk_one("u")
        g.step(60)
        print("on", g.tile, "facing", g.player.facing.value, "map", g.map)
        g.shot("test-door")
        g.press("left")
        g.wait_until(lambda: g.map != TOWN, "the door", 10)
    else:
        g.teleport(TOWN, (17, 10), "up")
        g.wait_free()
        if sys.argv[2] == "desk-cured":
            g.set_variables({"hospitalcure": "yes"})
        g.walk_one("u")
        g.wait_until(lambda: g.map != TOWN, "the door", 10)
        print("arrived", g.map, g.tile, g.player.facing.value)
        follow(g)
    g.step(60)
    print("now", g.map, g.tile, g.player.facing.value, "free", g.is_free(), "npcs", [n["slug"] for n in g.npcs()])
if which == "states":
    start = g.variables()
    for name in ("bumpintomom", "dragonscavedrokoro", "kernelquestbegin", "spokencottonhacker", "spokenmomcotton",
                 "visitedcottoncafe"):
        for value in ("yes", None):
            g.set_variables({**start, name: value})
            for slug in [n["slug"] for n in g.npcs()]:
                g.action("remove_npc", slug)
            g.step(30)
            tiles = walkable(g)
            print(name, value, "npcs", [n["slug"] for n in g.npcs()], "tiles", len(tiles), "tunnel (2,36)", (2, 36) in tiles,
                  "grove (0,7)", (1, 7) in tiles or (1, 8) in tiles, "test map (39,19)", (39, 19) in tiles)
        g.set_variables({name: start.get(name)})
if which == "monk":
    for _ in range(20):  # The monk walks about.
        try:
            g.talk("spyder_cottontown_monk")
            break
        except DriverError:
            g.step(30)
    print(g.read_dialogs(shot="monk"))
if which in ("day", "night"):
    report_events(g)
print("errors", g.errors)
