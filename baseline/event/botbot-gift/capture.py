"""capture.py yes|no|full|cheat: the maniac gives away his Botbot. See BASELINE.md."""

import signal
import sys

from driver import Game

signal.alarm(280)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
MAP = "spyder_wayfarer_inn1"
party = [("rockitten", 9), ("nut", 5)] + ([("squabbit", 5)] * 4 if which == "full" else [])
g = Game(map=MAP, tile=(8, 2), facing="down", party=party)
g.wait_free()
if which == "cheat":
    g.player.name = "ApexPlayer"


def party_now() -> list:
    return [(m.slug, m.level, f"{m.current_hp}/{m.hp}", str(m.acquisition), {k: v.value for k, v in m.plague.current_plagues.items()}, [t.slug for t in m.moves.current_moves])
            for m in g.player.monsters]


def names() -> dict:
    return {k: v for k, v in g.variables().items() if "botbot" in k}


print("before", party_now())
g.press("a")
print("asks", g.read_dialogs(shot="asks"), g.menu())
g.shot("choice")
g.sound_log.clear()
g.choose("no" if which == "no" else "yes")
g.step(30)
for i in range(1, 9):
    if g.dialog() is None:
        g.step(40)
    if g.dialog() is None:
        break
    g.finish_text()
    print("says", repr(g.dialog()), g.client.current_state.name)
    g.shot(f"{which}-{i}")
    g.press("a", after=20)
g.wait_free()
print("sounds", [s["sound"] for s in g.sound_log], names())
print("after", party_now())
if which == "full":
    boxes = g.player.monster_boxes
    print("boxes", {i: [(m.slug, m.level, m.plague.is_infected()) for m in boxes.get_monsters(i)] for i in boxes.get_box_ids("monster")})
for time in ("again", "after another map"):
    if time != "again":
        g.teleport("spyder_route2", (10, 1), "up")
        g.teleport(MAP, (8, 2), "down")
        g.wait_free()
    g.talk("spyder_wayfarer1_wes")
    print(time, g.read_dialogs(), g.menu(), len(g.party()))
print("errors", g.errors)
