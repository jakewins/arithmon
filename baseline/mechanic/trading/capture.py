"""capture.py watch|skip|names|last|gone|status: the `trading` action. See BASELINE.md."""

import signal
import sys

from driver import Game

signal.alarm(100)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
party = [("budaye", 20)] if which == "last" else [("rockitten", 12), ("budaye", 20), ("nut", 5)]
g = Game(map="spyder_paper_town", tile=(20, 13), party=party, scale=5)
g.wait_free()
mine = next(m for m in g.player.monsters if m.slug == "budaye")
mine.current_hp = 5
if which == "names":
    mine.name = "FLUFFY"
if which == "status":
    from tuxemon.status.status import Status

    poison = Status.create("poison", mine, mine.steps)
    mine.status.apply_status(g.session, poison)
    mine.moves.current_moves.pop()
g.set_variables({"budaye": mine.instance_id.hex if which != "gone" else "no_choice"})


def show(what: str) -> None:
    print(what, [(m.slug, m.name, m.level, m.total_experience, f"{m.current_hp}/{m.hp}", m.acquisition.value, m.bond_handler.bond, m.status.current_status and m.status.current_status.slug, [t.slug for t in m.moves.current_moves]) for m in g.player.monsters])


show("before")
sounds = len(g.sound_log)
g.run_event("trading budaye,conileaf", "set_variable after:yes")
g.step(2)
show("at once")
print("states", g.client.active_state_names)
if which == "skip":
    g.press("a", after=10)
    print("dialog after one A:", g.dialog(), g.client.active_state_names)
else:
    half = 0
    for i in range(1, 19):
        g.step(30)
        if which == "watch" and i in (1, 4, 6, 7, 8, 9, 13, 15, 18):
            g.shot(f"at-{i * 5:03d}")
        if g.dialog():
            print("dialog after half seconds:", i, g.dialog())
            break
for i in range(4):
    if g.is_free():
        break
    g.press("a", after=20)
    print("A:", g.dialog(), g.client.active_state_names, "after", g.variables().get("after"))
print("sounds", g.sound_log[sounds:])
show("after")
print("caught", g.player.tuxepedia.is_caught("conileaf"), "after", g.variables().get("after"), "free", g.is_free(), "errors", sorted(set(g.errors)))
