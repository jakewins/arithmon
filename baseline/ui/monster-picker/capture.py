"""capture.py match|none|free|fainted: choosing a monster of the party for an event. See BASELINE.md."""

import signal
import sys

from driver import Game

signal.alarm(100)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
g = Game(map="spyder_paper_town", tile=(20, 13), party=[("rockitten", 12), ("budaye", 20), ("nut", 5), ("budaye", 7)], scale=5)
g.wait_free()
FILTER = {"match": ",slug,budaye", "none": ",slug,agnite", "free": "", "fainted": ",slug,budaye"}[which]


def name(value: object) -> object:
    for i, m in enumerate(g.player.monsters):
        if m.instance_id.hex == value:
            return f"{i} {m.slug} {m.level}"
    return value


def show(what: str) -> None:
    print(what, "| picker", "MonsterMenuState" in g.client.active_state_names, "| chosen", name(g.variables().get("chosen")), "| free", g.is_free())


def open_picker() -> None:
    g.run_event(f"get_player_monster chosen{FILTER}", "set_variable after:yes")
    g.step(60)


if which == "fainted":
    for m in g.player.monsters:
        if m.slug == "budaye":
            m.current_hp = 0
open_picker()
show("open")
print("menu", g.menu())
g.shot(f"{which}")
for button in ("a", "down", "a", "down", "down", "down"):
    sounds = len(g.sound_log)
    g.press(button, after=40)
    show(f"{button}: sounds {g.sound_log[sounds:]} at {(g.menu() or {}).get('selected')}")
    if g.is_free():
        open_picker()
        show("opened again")
sounds = len(g.sound_log)
g.press("b", after=40)
show(f"b: sounds {g.sound_log[sounds:]}")
print("after", g.variables().get("after"), "errors", sorted(set(g.errors)))
