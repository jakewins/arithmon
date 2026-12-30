"""One Game per process: capture.py start | full | keys | hidden | missions | exit"""

import sys

from driver import Game
from screens import keys, look, where

part = sys.argv[1]
full = {"nu_phone": 1, "app_tuxepedia": 1, "potion": 1}
g = Game(
    map="spyder_cotton_town" if part == "keys" else "spyder_paper_town",
    scale=5,
    party=[] if part == "start" else [("rockitten", 5)],
    items=full if part in ("full", "exit") else {},
)


def options() -> list[str]:
    g.press("menu")
    found = g.wait_menu()["options"]
    keys(g, "b")
    return found


if part == "start":
    g.press("menu")
    look(g, "start", places=True)
    keys(g, "b")
    g.action("add_monster", "rockitten", 5)
    print("a monster", options())
    for item in ("friendship_scroll", "potion", "nu_phone", "app_tuxepedia"):
        g.action("add_item", item)
        print("and", item, options())

if part == "full":
    g.key("menu", True)
    g.step(2)
    g.key("menu", False)
    for _ in range(12):
        print("  left edge", round(g.client.current_state.menu.get_rect().left / 5), end="")
        g.step(2)
    print()
    look(g, "full", places=True)
    keys(g, *["down"] * 9, "up", "left", "right")
    for button in ("b", "menu"):
        keys(g, button, "menu")
    for option in ("tuxepedia", "tuxemon", "bag", "player", "save", "options", "nu phone"):
        g.choose(option)
        print(option, "->", where(g))
        keys(g, "b")

if part == "keys":
    g.key("right", True)
    g.step(20)
    g.press("menu", after=30)
    print("while walking:", where(g))
    g.key("right", False)
    keys(g, "b")
    before = g.now
    g.press("menu")
    names = {npc["slug"]: (npc["x"], npc["y"]) for npc in g.npcs()}
    g.step(60 * 30)
    after = {npc["slug"]: (npc["x"], npc["y"]) for npc in g.npcs()}
    moved = [slug for slug in names if names[slug] != after.get(slug)]
    print("30 s with the menu open; people who moved:", moved)
    keys(g, "b")
    print("30 s without the menu;", end=" ")
    g.step(60 * 30)
    print("people who moved:", [n["slug"] for n in g.npcs() if after.get(n["slug"]) != (n["x"], n["y"])])
    g.client.event_engine.execute_action("lock_controls")
    g.step(5)
    keys(g, "menu")
    g.client.event_engine.execute_action("unlock_controls")
    g.step(5)
    keys(g, "menu")

if part == "hidden":
    g.action("add_item", "potion")
    print("all", options())
    for call in ("minimal", "raw", "full", "disable", "enable", "disable,menu_bag:menu_player", "reset"):
        g.action("menu", *call.split(","))
        print(call, options())

if part == "missions":
    from tuxemon.mission.mission import Mission

    controller = g.player.mission_controller
    g.set_variables({"maniac_achievements": "yes"})
    g.action("set_mission", "player")
    print("after set_mission with its prerequisite:", controller.get_missions(), options())
    # Nothing in upstream fills this list. This does it by hand, to see the entry.
    controller.assign_mission(Mission.create("spyder_maniac_achievement1"))
    print("a mission put in by hand", options())
    for item in ("nu_phone", "app_tuxepedia"):
        g.action("add_item", item)
        print("and", item, options())
    g.press("menu")
    look(g, "missions-by-hand")
    g.choose("missions")
    look(g, "missions-by-hand-list")
    keys(g, "b", "b")
    g.action("menu", "disable")
    print("disable", options())

if part == "exit":
    g.press("menu")
    g.choose("exit")
    look(g, "after-exit")

print("errors", g.errors)
