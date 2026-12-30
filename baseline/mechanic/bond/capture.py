"""One Game per process: capture.py steps | thousand | people | doors | load | battle scroll | battle none | floor | start | hearts | page | evolve <monster> <bond> <level> [gender] | trade | buy |
experience <acquisition> <bond>"""

import sys

from driver import Game
from screens import look

part = sys.argv[1]
SCROLL = {"friendship_scroll": 1}


def bonds() -> dict[str, int]:
    return {m.name: m.bond_handler.bond for m in g.session.player.monsters}


def left() -> float | None:
    tracker = g.session.player.step_tracker.get_tracker("steps_bonding")
    return tracker and tracker.countdown


if part == "steps":
    g = Game(party=[("rockitten", 5), ("budaye", 5)])
    g.walk("rl")
    print("no scroll: tracker", left(), "variable", g.variables().get("start_bonding"))
    g.action("add_item", "friendship_scroll", 1)
    g.step(30)
    print("the scroll: tracker", left(), "variable", g.variables().get("start_bonding"), bonds())
    for path in ("r", "r", "l", "l", "l", "d", "u", "r"):
        g.walk(path)
        print("step", path, "tile", g.tile, "left", left())
    g.session.player.step_tracker.get_tracker("steps_bonding").countdown = 3
    for path in ("r", "r", "l", "r", "r"):
        g.walk(path)
        g.step(20)
        print("3 left, step", path, "->", left(), bonds(), "dialog", g.dialog(), "variable", g.variables().get("start_bonding"))
    print("sounds", [s for s in g.sound_log if "step" not in str(s)][-3:])
    g.session.player.step_tracker.get_tracker("steps_bonding").countdown = 1
    g.walk("l")
    print("1 left, step l ->", left())
    g.walk("rr")
    g.step(20)
    print("again:", left(), bonds())
    bag = g.player.bag
    bag.remove_item(bag.find_item("friendship_scroll"))
    g.walk("rl")
    print("scroll gone: tracker", left(), "variable", g.variables().get("start_bonding"))

if part == "thousand":
    # A map without other people, who would count too (part people).
    g = Game(map="spyder_bedroom", tile=(3, 5), party=[("rockitten", 5)], items=SCROLL)
    g.step(30)
    print("start: left", left(), "people", [n["slug"] for n in g.npcs()])
    for _ in range(275):
        g.walk("rrll")
    print("1100 steps to and fro: left", left(), "tile", g.tile, "steps", g.player.steps, bonds())

if part == "people":
    g = Game(map="spyder_bedroom", tile=(3, 5), party=[("rockitten", 5)], items=SCROLL)
    g.step(30)
    for people in range(3):
        if people:
            g.run_event(f"create_npc {('spyder_billie', 'spyder_papertown_silver')[people - 1]},{people + 5},3")
            g.step(30)
        before, steps = left(), g.player.steps
        monster = g.player.monsters[0].steps
        g.walk("rr")
        print(people, "others: 2 steps right: left", before, "->", left(), "steps +", g.player.steps - steps, "monster +", g.player.monsters[0].steps - monster)
        g.walk("ll")
    before, steps = left(), g.player.steps
    g.run_event("pathfind spyder_billie,6,6")
    g.step(300)
    print("Billie walks 3 down:", before, "->", left(), "steps +", g.player.steps - steps)

if part == "doors":
    g = Game(party=[("rockitten", 5)], items=SCROLL)
    g.step(30)
    for tile in ((25, 14), (20, 13), (5, 13), (20, 13)):
        before = left()
        was = g.tile
        g.teleport("spyder_paper_town", tile)
        g.step(30)
        print("teleport on the same map", was, "->", g.tile, "left", before, "->", left())
    for name, tile in (("spyder_bedroom", (4, 4)), ("spyder_paper_town", (20, 13))):
        before, was = left(), g.tile
        g.teleport(name, tile)
        g.step(30)
        print("teleport to", name, was, "->", g.tile, "left", before, "->", left())

if part == "load":
    g = Game(party=[("rockitten", 5)], items=SCROLL)
    g.step(30)
    g.walk("rrr")
    g.session.player.monsters[0].bond_handler.bond = 60
    print("before:", left(), bonds())
    g.action("save_game", 1)
    g.action("load_game", 1)
    g.step(120)
    print("after a load:", left(), bonds(), "variable", g.variables().get("start_bonding"))
    g.walk("r")
    print("one step on:", left())
    g.walk("rrlld")
    print("five more:", left(), "steps", g.session.player.steps)
    g.teleport("spyder_bedroom", (3, 5))
    g.step(30)
    g.walk("rr")
    print("in another map, two more:", left())

if part == "battle":
    for_scroll = sys.argv[2] == "scroll"
    g = Game(party=[("rockitten", 30), ("budaye", 30)], items=SCROLL if for_scroll else {})
    print("before", bonds())
    g.start_wild("pairagrin", 2)
    print(g.play_battle(), bonds())
    g.step(120)
    g.start_wild("pairagrin", 2)
    print(g.play_battle(), bonds())
    g.step(120)
    for monster in g.player.monsters:
        monster.current_hp = 1
    g.start_wild("rockitten", 60)
    print(g.play_battle(), bonds())

if part == "floor":
    g = Game(party=[("rockat", 30)], items=SCROLL)
    monster = g.player.monsters[0]
    for value in (25, 5):
        monster.bond_handler.bond = value
        g.action("modify_monster_bond")
        print(monster.name, monster.stage.value, "bond", value, "+1 ->", monster.bond_handler.bond)
    for value in (100, 0):
        monster.bond_handler.bond = value
        g.action("modify_monster_bond")
        print("bond", value, "+1 ->", monster.bond_handler.bond)

if part == "start":
    g = Game(items=SCROLL)
    g.action("add_monster", "rockitten", 5)
    monster = g.player.monsters[-1]
    print("add_monster:", monster.acquisition.value, monster.bond_handler.bond)
    for way in ("gifted", "traded"):
        g.action("set_monster_attribute", "add_monster", "acquisition", way)
        print("attribute", way, "->", monster.acquisition.value, monster.bond_handler.bond, "experience times", monster.get_experience_multiplier())
    g.action("set_monster_attribute", "add_monster", "name", "RUFF")
    print("name", monster.name)
    for value in ("male", "female", "neuter", "nonsense"):
        g.action("set_monster_attribute", "add_monster", "gender", value)
        print("gender", value, "->", monster.gender.value, repr(monster.gender_symbol))
    g.action("set_monster_attribute", "nobody", "gender", "male")
    g.action("add_monster", "nut", 5)
    print("Nut:", g.player.monsters[-1].gender.value)
    g.action("set_monster_attribute", "add_monster", "gender", "male")
    print("Nut made male:", g.player.monsters[-1].gender.value)

if part in ("hearts", "page"):
    g = Game(party=[("rockitten", 5)], items=SCROLL if part == "hearts" else {}, scale=5)
    monster = g.player.monsters[0]
    for value in (0, 20, 21, 50, 51, 75, 76, 100) if part == "hearts" else (100,):
        monster.bond_handler.bond = value
        g.press("menu", after=30)
        g.choose("tuxemon")
        g.step(30)
        g.press("a", after=30)
        g.choose("info")
        g.step(30)
        print(value, monster.bond_handler.get_bond_icon_path())
        if part == "page" or value in (20, 50, 75, 100):
            g.shot(f"bond-{value}" if part == "hearts" else "no-scroll", full=True)
        for _ in range(5):
            if not g.is_free():
                g.press("b", after=30)

if part == "evolve":
    # evolve <monster> <bond> <level> [gender]: one level up, as after a battle, in the open air.
    slug, value, level = sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    g = Game(party=[(slug, level)], items=SCROLL)
    monster = g.player.monsters[0]
    monster.bond_handler.bond = value
    if len(sys.argv) > 5:
        g.set_variables({"it": monster.instance_id.hex})
        g.action("set_monster_attribute", "it", "gender", sys.argv[5])
    while monster.level == level:
        monster.give_experience(10)
    print(slug, monster.gender.value, "level", level, "->", monster.level, "bond", value)
    for _ in range(20):
        g.step(60)
        if g.dialog() or g.menu():
            print(g.dialog() or g.menu(), "evolves into", getattr(g.client.current_state, "target", None))
            break
    print("states", [s.name for s in g.client.active_states], "waiting", g.player.monsters[0].waiting_to_evolve)
    if g.dialog() or g.menu():
        for _ in range(12):
            g.press("a", after=60)
        g.step(600)
        print("now", g.player.monsters[0].name, g.player.monsters[0].bond_handler.bond)

if part == "buy":
    g = Game(party=[("rockitten", 5)], items=SCROLL, money=5000)
    g.action("create_npc", "spyder_shopassistant", 22, 13)
    g.action("set_economy", "spyder_shopassistant", "spyder_flower_petshop")
    g.run_event("open_shop spyder_shopassistant,buy_monster")
    g.step(60)
    print(g.menu(), [s.name for s in g.client.active_states])
    for _ in range(6):
        g.press("a", after=40)
        if len(g.player.monsters) > 1:
            break
    new = g.player.monsters[-1]
    print("bought:", new.name, new.level, new.acquisition.value, "bond", new.bond_handler.bond, "experience times", new.get_experience_multiplier())

if part == "trade":
    g = Game(party=[("rockitten", 5), ("budaye", 9)], items=SCROLL)
    g.set_variables({"mine": g.player.monsters[1].instance_id.hex})
    g.action("trading", "mine", "conileaf")
    g.step(900)
    new = g.player.monsters[-1]
    print("traded:", new.name, new.level, new.acquisition.value, "bond", new.bond_handler.bond, "experience times", new.get_experience_multiplier())

if part == "experience":
    for_way = sys.argv[2]
    g = Game(party=[("rockitten", 20)])
    monster = g.player.monsters[0]
    from tuxemon.db import Acquisition

    monster.acquisition = Acquisition(for_way)
    monster.bond_handler.bond = int(sys.argv[3])
    before = monster.total_experience
    g.start_wild("pairagrin", 10)
    g.play_battle()
    print(for_way, "bond", sys.argv[3], "experience", monster.total_experience - before)

print("errors", sorted(set(g.errors)))
