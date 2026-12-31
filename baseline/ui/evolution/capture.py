"""One Game per process: capture.py yes | no | keys | held | skip | two | keep | battle | save"""

import sys

from driver import Game
from screens import keys, look, where

part = sys.argv[1]


def level_up(g: Game, monster) -> None:
    level = monster.level
    while monster.level == level:
        monster.give_experience(10)
    print(monster.name, "level", level, "->", monster.level, "waiting", monster.waiting_to_evolve)


def facts(m) -> dict:
    s = m.base_stats
    return {
        "slug": m.slug, "name": m.name, "level": m.level, "hp": (m.current_hp, m.hp), "id": m.instance_id.hex[:6],
        "xp": m.total_experience, "gender": m.gender.value, "tastes": (m.taste_warm, m.taste_cold), "bond": m.bond_handler.bond,
        "acquisition": m.acquisition.value, "steps": m.steps, "moves": [t.slug for t in m.moves.get_moves()],
        "status": [x.slug for x in m.status.get_statuses()], "individual": m.individual_values.to_dict(), "height": round(m.height, 3),
        "weight": round(m.weight, 3), "stats": s.to_dict(),
    }  # fmt: skip


def wait_question(g: Game) -> None:
    g.wait_until(lambda: g.client.current_state.name == "EvolutionState", "the question")


def registry(g: Game):
    return dict(g.player.evolution_registry.encode_registry())


g = Game(party=[("rockitten", 23), ("nut", 8)], scale=5 if part in ("yes", "no") else 1)
first, second = g.player.monsters

if part == "yes":
    level_up(g, first)
    wait_question(g)
    look(g, "question", places=True)
    print("music", g.state()["music"])
    g.sound_log.clear()
    keys(g, "a", after=1)
    print("after yes", where(g), [m["slug"] for m in g.party()])
    for frame in range(1, 600):
        g.step(1)
        if frame in (30, 100, 170, 200, 215, 300, 390, 440, 470):
            g.shot(f"change-{frame}")
        if g.dialog():
            print("text after", frame, "frames:", g.dialog())
            break
    g.step(30)
    g.shot("evolved")
    print("sounds", [s["sound"] for s in g.sound_log], "states", [s.name for s in g.client.active_states])
    for _ in range(3):
        g.press("a", after=30)
        print("a ->", where(g), [s.name for s in g.client.active_states])

if part == "no":
    level_up(g, first)
    wait_question(g)
    keys(g, "down", "up", "up", "down")
    g.highlight("NO")
    keys(g, "a")
    print("states", [s.name for s in g.client.active_states], [m["slug"] for m in g.party()], registry(g))
    g.step(200)
    print("free", g.is_free(), "waiting", first.waiting_to_evolve)
    level_up(g, first)
    g.step(60)
    print("a level later:", where(g))

if part == "keys":
    level_up(g, first)
    wait_question(g)
    keys(g, "b")
    print("b: states", [s.name for s in g.client.active_states], "waiting", first.waiting_to_evolve)
    g.step(120)
    print("later", where(g))
    keys(g, "menu")
    g.step(120)
    print("menu:", where(g))
    print("hold a from now on")
    g.key("a", True)
    for frame in range(1, 1200):
        g.step(1)
        if [m["slug"] for m in g.party()][0] != "rockitten":
            print("held: evolved at frame", frame, where(g))
            break
    g.step(900)
    print("held 15 s more:", where(g), [s.name for s in g.client.active_states])
    g.key("a", False)

if part == "held":
    g.key("a", True)
    g.step(5)
    level_up(g, first)
    g.step(300)
    print("a was down before the question came:", where(g), [m["slug"] for m in g.party()])
    g.key("a", False)

if part == "skip":
    level_up(g, first)
    wait_question(g)
    g.press("a", after=60)
    print("one second in", where(g))
    keys(g, "a", after=5)
    keys(g, "a", after=30)
    keys(g, "a", after=30)

if part == "two":
    level_up(g, first)
    level_up(g, second)
    wait_question(g)
    print("first", g.client.current_state.monster.slug)
    keys(g, "a", after=600)
    keys(g, "a", "a", after=60)
    print("then", where(g), getattr(getattr(g.client.current_state, "monster", None), "slug", None))
    print([m["slug"] for m in g.party()])

if part == "keep":
    first.name = "RUFF"
    first.current_hp = first.hp - 11
    first.bond_handler.bond = 3
    first.steps = 77
    g.set_variables({"it": first.instance_id.hex})
    g.action("set_monster_attribute", "it", "acquisition", "gifted")
    first.bond_handler.bond = 3
    second.current_hp = 0
    for m in (first, second):
        level_up(g, m)
        print("before", facts(m))
    for _ in range(2):
        wait_question(g)
        g.press("a", after=600)
        g.press("a", after=30)
        g.press("a", after=60)
    for m in g.player.monsters:
        print("after", facts(m))
    print("caught", [s for s in ("rockat", "bolt") if g.player.tuxepedia.is_caught(s)], "registry", registry(g))

if part == "battle":
    first.experience_handler.set_total_experience(first.experience_required(1) - 1)
    g.start_wild("pairagrin", 5)
    print(g.play_battle(), first.level, first.waiting_to_evolve)
    for frame in range(600):
        g.step(1)
        if g.client.current_state.name == "EvolutionState":
            print("question", frame, "frames after the battle's result")
            break
    print("log", g.dialog_log[-3:])

if part == "save":
    level_up(g, first)
    g.action("save_game", 1)
    g.action("load_game", 1)
    g.step(300)
    print("a save with the flag, loaded:", where(g), [(m.slug, m.level, m.waiting_to_evolve) for m in g.player.monsters])

print("errors", g.errors)
