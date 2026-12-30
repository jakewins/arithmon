"""capture.py room | dante | page: the scoop after the first scene, when the player comes back."""

import sys

from driver import Game
from room import map_picture, report_doors, report_events, report_presses, send_away

which = sys.argv[1]
MAP = "spyder_paper_scoop"

if which == "room":
    g = Game(map=MAP, tile=(6, 9), facing="up", settle=False)
    g.step(2)
    print("on arrival", g.npcs(), "music", g.state()["music"])
    map_picture(g, "map")
    seen = set()
    for _ in range(60 * 60):
        g.step()
        seen.add(next((n["x"], n["y"]) for n in g.npcs() if n["slug"] == "spyder_dante"))
    print("Dante walks on", len(seen), "tiles in a minute:", sorted(seen))
    print("shopkeeper", [n for n in g.npcs() if n["slug"] == "spyder_shopkeeper"], "reached from",
          [t for t in ((0, 3), (0, 5), (1, 4)) if g.find_path([t]) is not None])
    send_away(g, "spyder_dante", "Create Dante")
    print("npcs during the presses", g.npcs())
    report_presses(g)
    g.walk_to(9, 6)
    g.turn("up")
    g.press("a")
    print("potions", g.read_dialogs(shot="potions"))
    report_doors(g)
    report_events(g)
elif which == "page":
    g = Game(map=MAP, tile=(8, 9), facing="up", scale=5)
    for x in range(8, 13):
        for y, facing in ((9, "up"), (7, "down")):
            g.teleport(MAP, (x, y), facing)
            g.press("a", after=40)
            state = g.client.current_state
            texts = [w.get_title() for w in state.menu.get_widgets() if w.get_title()] if hasattr(state, "menu") else []
            print((x, y), facing, state.name, texts[:1])
            if state.name != "WorldState":
                g.press("b", after=20)
                print("   closed", g.is_free())
else:
    ZOO = "spyder_route3_zoolander"
    g = Game(map=MAP, tile=(6, 9), facing="up", party=[], variables={"dantefirst": None})

    def dante(what: str, shot: str | None = None) -> None:
        before = g.variables()
        g.talk("spyder_dante")
        mark = len(g.event_log)
        npc = next(n for n in g.npcs() if n["slug"] == "spyder_dante")
        print(f"{what}: Dante {npc['x'], npc['y']} {npc['facing']}, player {g.tile} {g.player.facing.value}")
        for page in g.read_dialogs(shot=shot):
            print("    ", page)
        print("     events", [e["name"] for e in g.event_log[-6:] if "Dante" in e["name"]],
              "sets", {k: v for k, v in g.variables().items() if before.get(k) != v})

    dante("no monsters", "dante-no-party")
    dante("no monsters, again")
    g.action("set_battle", "player", "won", ZOO)
    dante("Zoolander beaten, no monsters")
    g.set_variables({"spokendante": None})
    g.action("add_monster", "rockitten", 5)
    dante("Zoolander beaten, first time", "dante-returns")
    dante("Zoolander beaten, second time")
    g.set_variables({"omnichannelradioannounce": "yes"})
    dante("after the radio")
    g.set_variables({"spokendante": None})
    dante("after the radio, first visit since Zoolander")
print("errors", g.errors)
