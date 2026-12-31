"""What a battle looks like, moment by moment. One part for each run."""

import sys

from driver import Game

part = sys.argv[1]
TRAINER = "spyder_route2_graf"


def sides(g):
    return [player.monsters for player in g.client.combat_session.players]


def watch(g, name, frames, every, until=None):
    """A picture at each `every` frames from now, named by its frame."""
    for frame in range(0, frames + 1, every):
        g.shot(f"{name}-{frame:03}")
        texts = g.dialog_log[-1]["text"] if g.dialog_log else ""
        print(name, frame, repr(texts), g.menu() and g.menu()["state"])
        if until and until():
            return
        g.step(every)


def begin(g, start):
    """Starts the battle without waiting for its menu."""
    wait, g.wait_menu = g.wait_menu, lambda *_: None
    turn, g.wait_turn = g.wait_turn, lambda *_: None
    start()
    g.wait_menu, g.wait_turn = wait, turn


def weaken(monster, hp=1):
    monster.current_hp = hp


def sure(monster):
    for technique in monster.moves.moves:
        technique.accuracy = 1


if part == "wild":
    g = Game(party=[("rockitten", 5)], seed=3, scale=5)
    begin(g, lambda: g.start_wild("pairagrin", 4))
    watch(g, "open", 420, 30)
    g.wait_menu()
    g.shot("menu")
    g.choose("fight")
    g.wait_menu()
    g.shot("techniques")
    g.choose("Ram")
    watch(g, "turn", 420, 20)
    g.wait_menu()
    sure(sides(g)[0][0])
    weaken(sides(g)[1][0])
    g.choose("fight")
    g.choose("Ram")
    watch(g, "win", 900, 20, lambda: g.combat() is None)
elif part == "level":
    g = Game(party=[("rockitten", 5)], seed=3, scale=5)
    g.start_wild("pairagrin", 14)
    sure(sides(g)[0][0])
    weaken(sides(g)[1][0])
    g.choose("fight")
    g.choose("Ram")
    watch(g, "level", 700, 20, lambda: "LevelUp" in str(g.menu()))
    g.step(30)
    g.shot("level-up")
elif part in ("trainer", "swap"):
    g = Game(party=[("rockitten", 10), ("budaye", 10), ("grintot", 10)], seed=3, scale=5)
    g.action("create_npc", TRAINER, 0, 0)
    for slug, level in (("cardiling", 7), ("cataspike", 7), ("pairagrin", 7)):
        g.action("add_monster", slug, level, TRAINER, 5, 10)
    begin(g, lambda: g.start_trainer(TRAINER))
    if part == "trainer":
        watch(g, "trainer", 720, 30)
        g.wait_menu()
        g.shot("trainer-menu")
        sure(sides(g)[0][0])
        weaken(sides(g)[1][0])
        g.choose("fight")
        g.choose("Ram")
        watch(g, "next", 780, 30, lambda: g.menu() and g.menu()["state"] == "MainCombatMenuState")
    else:
        g.wait_menu()
        g.choose("tuxemon")
        g.wait_menu()
        g.choose("Budaye")
        watch(g, "swap", 420, 20)
        g.wait_menu()
        weaken(sides(g)[0][1])
        weaken(sides(g)[0][0])
        g.choose("fight")
        g.choose(g.menu()["options"][0])
        watch(g, "own-faint", 900, 20, lambda: "MonsterMenu" in str(g.menu()))
elif part in ("caught", "free"):
    g = Game(party=[("rockitten", 5)], items={"tuxeball": 9}, seed=3, scale=5)
    g.start_wild("pairagrin", 4)
    g.set_variables({"method_capture": None})
    foe = sides(g)[1][0]
    foe.catch_rate = 255 if part == "caught" else 1
    if part == "caught":
        weaken(foe)
    turn, g.wait_turn = g.wait_turn, lambda *_: None
    g.use_item("Tuxeball")
    g.wait_turn = turn
    watch(g, part, 720, 20, lambda: g.combat() is None)
print("errors", g.errors)
