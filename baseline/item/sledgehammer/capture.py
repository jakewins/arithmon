"""capture.py world | battle: where the sledgehammer and the hatchet work. See BASELINE.md."""

import signal
import sys

from driver import Game

signal.alarm(280)  # SDL swallows a plain kill of a run that hangs.
g = Game(map="spyder_route3", tile=(32, 9), facing="up", party=[("rockitten", 40)], items={"sledgehammer": 1, "hatchet": 1})
g.wait_free()


def use(item: str, name: str = "") -> str:
    g.open_bag()
    g.choose(item)
    g.step(20)
    if g.menu():
        g.press("a", after=30)
    g.finish_text()
    said = g.dialog()
    if name:
        g.shot(name)
    for _ in range(8):
        if g.is_free():
            break
        g.press("a" if g.dialog() is not None else "b", after=20)
    return repr(said)


if sys.argv[1] == "world":
    for what, map_name, tile, facing, npc in (
        ("boulder", "spyder_route3", (32, 8), "up", "spyder_boulder"),
        ("log", "spyder_route6", (12, 13), "right", "spyder_log"),
        ("person", "spyder_route3", (36, 15), "right", "spyder_route3_miner2"),
    ):
        for item in ("hatchet", "sledgehammer") if what == "boulder" else ("sledgehammer", "hatchet"):
            g.teleport(map_name, tile, facing)
            g.wait_free()
            here = any(n["slug"] == npc for n in g.npcs())
            print(item, "on the", what, map_name, tile, "there" if here else "NOT THERE", g.exits(tile), "->", use(item, f"{item}-{what}"),
                  "| there after:", any(n["slug"] == npc for n in g.npcs()), g.exits(tile), {k: v for k, v in g.variables().items() if v == "remove_entity"}, g.items())
    g.action("save_game", 1)
    g.action("load_game", 1)
    g.step(120)
    g.teleport("spyder_route6", (12, 13), "right")
    g.wait_free()
    print("after a load, log there:", any(n["slug"] == "spyder_log" for n in g.npcs()), g.items())
if sys.argv[1] == "battle":
    g.start_wild("nut", 5)
    g.choose("item")
    g.step(60)
    print("in a battle, the bag:", [str(i.game_object.slug) for i in g.client.current_state.menu_items if i.game_object], g.menu(), g.dialog())
    g.shot("in-battle")
print("errors", sorted(set(g.errors)))
