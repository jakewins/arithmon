"""capture.py list|steps <one|two|all>|delete|two|save: the mission screens, with a mission put in by hand. See BASELINE.md."""

import signal
import sys

from driver import Game

signal.alarm(300)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
SLUG = "spyder_maniac_achievement1"
g = Game(map="spyder_citypark_house1", tile=(6, 6), facing="up", party=[("rockitten", 5)], scale=5)
g.wait_free()

from tuxemon.mission.mission import Mission  # noqa: E402  Game must set up upstream first.

controller = g.player.mission_controller


def widgets() -> list[str]:
    return [f"{type(w).__name__} {w.get_title()!r}" + (f" {w.get_value()}" if type(w).__name__ == "ProgressBar" else "")
            for w in g.client.current_state.menu.get_widgets()]


def state(what: str) -> None:
    print(what, [(m.slug, m.status.value, round(m.get_progress(), 1), sorted(m.completed_steps)) for m in controller.mission_manager.missions.values()])


def open_list(name: str = "") -> bool:
    g.press("menu", after=30)
    options = g.menu()["options"]
    print("pause menu", options)
    if "MISSIONS" not in [o.upper() for o in options]:
        g.press("b", after=30)
        return False
    g.choose("missions")
    g.step(40)
    print("list", g.client.current_state.name, widgets())
    if name:
        g.shot(name, full=True)
    return True


def close() -> None:
    while not g.is_free():
        g.press("b", after=30)


g.set_variables({"maniac_achievements": "yes", "maniac_help": "yes"})  # As after his talk.
controller.assign_mission(Mission.create(SLUG))
state("given")
if which == "list":
    open_list("list")
    g.press("a", after=60)
    print("one", g.client.current_state.name, widgets(), "chosen", g.menu())
    g.shot("one", full=True)
    for key in ("left", "right", "up", "down"):
        g.press(key, after=20)
        print(key, "->", g.client.current_state.name, g.menu())
    g.press("b", after=30)
    print("b ->", g.client.current_state.name)
    g.press("b", after=30)
    print("b ->", g.client.current_state.name)
if which == "steps":
    orders = {"one": ("got_shammer", "catgirl_candy_hastraded", "got_both_fossils"),
              "two": ("got_both_fossils", "catgirl_candy_hastraded", "got_shammer"),
              "all": ("catgirl_candy_hastraded", "got_shammer", "got_both_fossils")}
    print("start", open_list())
    close()
    for name in orders[sys.argv[2]]:
        g.set_variables({name: "yes"})
        g.action("set_mission", "player")
        state(name)
        if open_list(f"steps-{name}" if sys.argv[2] == "one" else ""):
            close()
if which == "delete":
    open_list()
    g.press("a", after=60)
    for answer in ("no", "yes"):
        while "elete" not in str(g.menu()["options"][g.menu()["selected"]]):
            g.press("down", after=10)
        g.press("a", after=40)
        g.finish_text()
        print("asks", g.dialog(), g.menu(), [s.name for s in g.client.active_states])
        g.shot(f"delete-{answer}", full=True)
        g.choose(answer)
        g.step(40)
        print(answer, "->", [s.name for s in g.client.active_states])
        state("now")
    close()
    open_list()
    print("the maniac gives it again?")
    g.action("set_mission", "player")
    state("after set_mission")
if which == "two":
    second = Mission.create(SLUG)
    second.slug, second.name, second.repeatable = "zz_second", "Second", True
    controller.assign_mission(second)
    open_list("two-list")
    g.press("a", after=60)
    for key in ("right", "right", "left"):
        g.press(key, after=40)
        print(key, "->", widgets()[0], g.client.current_state.name)
    g.shot("two-one", full=True)
    g.set_variables({"maniac_achievements": None})
    close()
    print("without the prerequisite:", open_list("empty-list"))
if which == "save":
    g.set_variables({"got_shammer": "yes"})
    g.action("set_mission", "player")
    print("saved", controller.encode_missions())
print("errors", g.errors)
