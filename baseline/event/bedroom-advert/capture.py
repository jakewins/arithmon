"""capture.py yes | no | cancel: the question in the bedroom of a new game, and each answer to it."""

import sys

from driver import Game

which = sys.argv[1]
g = Game(title=True, scale=5)
g.new_game()
for option in ("tuxemon: spyder and the cathedral", "female", "black female"):
    g.choose(option)
SEEN = ("question_intro", "spyder_intro")


def tell(what: str) -> None:
    print(f"{what}: frame {g.frame} map {g.map} {g.tile} {g.player.facing.value} free {g.is_free()}, "
          f"states {list(g.client.active_state_names)}, music {g.state()['music']}, dialog {g.dialog()!r},",
          {k: g.variables().get(k) for k in SEEN})


g.wait_until(lambda: g.map == "spyder_bedroom" and g.dialog(), "the question")
g.finish_text()
tell("question")
for button in ("down", "b", "menu"):
    g.press(button, hold=10)
tell("after down, cancel and menu")
g.press("a")
menu = g.wait_menu()
tell("menu")
print(menu)
if which == "cancel":
    g.shot("menu")
    g.press("b")
    g.step(30)
    tell("after cancel")
    print(g.read_dialogs(), g.menu())
elif which == "yes":
    g.choose("yes")
    g.wait_until(lambda: g.map == "spyder_paper_scoop", "the scoop")
    tell("yes, first frame of the scoop")
    g.finish_text()
    tell("yes, the first page")
    g.shot("after-yes")
else:
    g.choose("no")
    pages = 0
    while g.map == "spyder_bedroom":
        if g.dialog():
            g.finish_text()
            pages += 1
            print(f"page {pages}: frame {g.frame} {g.dialog()!r} music {g.state()['music']}",
                  {k: g.variables().get(k) for k in SEEN})
            if pages in (1, 9):
                g.press("b", hold=10)
                g.press("menu", hold=10)
                print("    cancel and menu leave it open:", g.dialog())
            g.press("a")
        else:
            g.step()
    tell("no, first frame of the scoop")
print("sounds", g.sound_log)
print("events", [(e["frame"], e["name"]) for e in g.event_log if e["frame"] > 200])
print("errors", g.errors)
