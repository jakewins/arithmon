"""capture.py screen | train | both | full | born [party size] | save: Granny Piper's daycare. See BASELINE.md."""

import signal
import sys

from driver import Game

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, args = sys.argv[1], sys.argv[2:]
PARTIES = {
    "screen": [("rockitten", 10), ("rockat", 20), ("nut", 12)],
    "train": [("rockitten", 10), ("rockat", 20), ("propellercat", 20)],
    "both": [("rockat", 20), ("propellercat", 20)],
    "full": [("rockitten", 10), ("rockat", 20)] + [("nut", 12)] * 4,
    "born": [("rockitten", 10), ("rockat", 20), ("propellercat", 24)] + [("nut", 12)] * (int(args[0]) - 1 if args else 0),
    "save": [("rockitten", 10), ("rockat", 20)],
}
VARIABLES = {"seentimber": "yes", "introducedaycare": "yes"}
g = Game(map="spyder_paper_daycare", tile=(3, 7), facing="up", party=PARTIES[mode], variables=VARIABLES, money=1000)
g.wait_free()
care = g.player.daycare


def names(monsters) -> list:
    return [(m.name, m.level, str(m.gender), m.stage.value, m.total_experience, m.current_hp) for m in monsters]


def tell(what: str) -> None:
    boxes = g.player.monster_boxes.monster_boxes
    print(f"{what}: party", names(g.player.monsters), "daycare", names(care.parents), "boxes", {k: names(v) for k, v in boxes.items() if v},
          "money", g.state()["money"], "steps", round(care.progress_steps, 1), "variables", {k: v for k, v in g.variables().items() if "daycare_" in k})


def texts() -> list:
    return [w.get_title() for w in g.client.current_state.menu.get_widgets() if w.get_title()]


def open_care(shot: str | None = None) -> None:
    g.talk("spyder_grannypiper")
    print("Granny:", g.read_dialogs())
    g.step(40)
    if shot:
        g.shot(shot)
    print("screen", g.client.current_state.name, g.menu() and g.menu()["options"])


def add(index: int, shot: str | None = None) -> None:
    g.choose("Add Tuxemon")
    g.step(30)
    if shot:
        g.shot(shot)
    for _ in range(index):
        g.press("down", after=15)
    g.press("a", after=30)
    print("added", index, "->", g.client.current_state.name, g.menu() and g.menu()["options"][-4:])


def close() -> None:
    g.press("b", after=30)
    print("closed", g.client.current_state.name, "free", g.is_free())


def pace(n: int) -> None:
    done = 0
    g.drawing = False
    for i in range(n * 3):
        done += g.walk_one("lr"[i % 2])
        if done >= n:
            break
    g.drawing = True
    print("walked", done, "at", g.tile, "steps of the player", round(g.player.steps, 1))


tell("before")
if mode == "screen":
    open_care("empty")
    print(texts())
    for i in range(9):
        g.press("down", after=10)
        print("  down", i, g.menu()["selected"], end="")
        g.shot(f"scroll-{i}") if i in (4,) else None
    print()
    g.choose("Add Tuxemon")
    g.step(30)
    g.shot("choose")
    g.press("b", after=30)
    print("back in the list ->", g.client.current_state.name)
    if g.client.current_state.name == "MonsterMenuState":
        g.press("a", after=30)
    tell("the first one (basic) chosen")
    print(texts()[1:3])
if mode == "train":
    open_care()
    add(1)
    g.shot("one")
    print(texts())
    tell("one inside")
    close()
    pace(200)
    tell("after the walk")
    open_care()
    add(1)
    g.shot("two")
    tell("two inside")
    close()
    pace(100)
    tell("after the walk")
    open_care()
if mode == "both":
    open_care()
    add(0)
    add(0)
    tell("both inside")
    print(texts()[:4])
    close()
    g.talk("spyder_grannypiper")
    print("Granny:", g.read_dialogs(), g.client.current_state.name)
    g.wait_free()
    g.press("menu")
    print("menu", g.wait_menu())
if mode == "full":
    open_care()
    add(1)
    close()
    g.action("add_monster", "nut", 12)
    tell("six again")
    open_care()
    g.choose("Withdraw All")
    tell("withdrawn")
if mode == "born":
    for m, gender in zip(g.player.monsters[1:3], ("male", "female"), strict=True):
        m.gender = type(m.gender)(gender)
    open_care()
    add(1)
    add(1)
    print(texts())
    close()
    if args and int(args[0]) > 1:
        while len(g.player.monsters) < 6:
            g.action("add_monster", "nut", 12)
    pace(100)
    tell("after the walk")
    care.progress_steps = 9990.0  # 10,000 steps, near enough
    pace(20)
    tell("ready")
    open_care("ready")
    print(texts())
    g.choose("Collect Newborn")
    tell("collected")
    print(texts())
    close()
    child = next((m for m in g.player.monsters if m.level not in (10, 12)), None)
    if child:
        print("child", child.slug, child.name, child.level, [t.slug for t in child.moves.get_moves()])
if mode == "save":
    open_care()
    add(1)
    close()
    pace(20)
    tell("saved")
    g.press("menu")
    g.wait_menu()
    g.choose("save")
    g.wait_menu()
    g.press("a", after=20)
    if not g.dialog():
        g.choose("overwrite")
    print("save", g.dialog())
    g.next_page()
    g.press("b", after=30)
    g.press("b", after=30)
    care.withdraw_parents()
    tell("changed")
    g.press("menu")
    g.wait_menu()
    g.choose("load")
    g.wait_menu()
    g.press("a", after=2)
    g.wait_free()
    g.step(60)
    g.player = g.session.player
    care = g.player.daycare
    tell("loaded")
print("errors", sorted(set(g.errors)))
