"""capture.py look|trainer|fossil|doors|press|wild|night: the caves below the tunnel. See BASELINE.md."""

import sys

from driver import Game
from room import map_picture, report_events, report_presses

MAP = "spyder_tunnel_below"
part = sys.argv[1] if len(sys.argv) > 1 else "look"
g = Game(map=MAP, tile=(7, 1), party=[("nut", 50)], **({"scale": 1} if part == "look" else {}))
if part == "look":
    map_picture(g, "map")
    print("npcs", [(n["slug"], n["x"], n["y"], n["facing"]) for n in g.npcs()])
    print("music", g.state()["music"])
elif part == "trainer":
    g.teleport(MAP, (15, 14))
    g.walk_one("d")
    g.wait_until(lambda: g.dialog(), "a dialog")
    print("seen at", g.state()["tile"], [(n["x"], n["y"]) for n in g.npcs() if "meitner" in n["slug"]])
    print(g.read_dialogs(shot="meitner"))
    print("combat", g.combat())
elif part == "fossil":
    g.teleport(MAP, (3, 38))
    g.talk("spyder_tunnelb_shammer")
    print(g.read_dialogs(shot="fossil"))
    print("items", g.items(), "npcs", [n["slug"] for n in g.npcs()])
elif part == "doors":
    events = g.client.map_manager.events
    events[:] = [e for e in events if e.name != "Encounters"]
    for tile in [(7, 1), (13, 13), (14, 24)]:
        events = g.client.map_manager.events
        events[:] = [e for e in events if e.name != "Encounters"]
        g.teleport(MAP, tile)
        g.walk_one("d")
        g.step(60)
        if g.map == MAP:
            g.walk_one("d")
        g.wait_free()
        print(tile, "->", g.state()["map"], g.state()["tile"], g.state()["facing"])
elif part == "press":
    import floor

    events = g.client.map_manager.events
    events[:] = [e for e in events if "Teleport" not in e.name]  # A turn on a door's tile leads away.
    floor.press(g)
elif part in ("wild", "night"):
    import floor

    if part == "night":
        g.set_time(23)
    # The capture walks to and fro in the first cave.
    g.teleport(MAP, (9, 5), "down")
    g.wait_free()
    print("at", g.tile, "exits", g.exits(g.tile), "music", g.state()["music"])
    floor.grass(g, "rl", steps=600)
    floor.wild(g, "rl", part)
    print("music", g.state()["music"])
print("errors", g.errors)
