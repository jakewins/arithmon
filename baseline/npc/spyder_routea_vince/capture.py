"""capture.py talk|loss: Vince, who fights the third time. See BASELINE.md."""

import signal
import sys

from driver import Game

signal.alarm(280)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
VINCE = "spyder_routea_vince"
g = Game(map="spyder_routea", tile=(5, 18), facing="left", party=[("rockitten", 60 if which == "talk" else 5)])
g.wait_free()


def show(what: str) -> None:
    print(" ", what, [(n["x"], n["y"], n["facing"]) for n in g.npcs() if n["slug"] == VINCE], {k: v for k, v in g.variables().items() if "vince" in k and "battle" not in k},
          "free", g.is_free(), "money", g.state()["money"])


show("start")
g.shot("standing")
sides = {tile: g.exits(tile) for tile in ((3, 18), (5, 18), (4, 17), (4, 19))}
print("exits around him", sides)
for i in (1, 2):
    g.talk(VINCE)
    print(f"talk {i}", g.read_dialogs(shot=f"talk{i}" if which == "talk" else None))
    show("then")
    if i == 1 and which == "talk":
        g.teleport("spyder_flower_city", (27, 1), "down")
        g.wait_free()
        g.teleport("spyder_routea", (5, 18), "left")
        g.wait_free()
        show("after another map")
g.talk(VINCE)
print("talk 3", g.read_dialogs(shot="talk3" if which == "talk" else None))
g.wait_turn()
print("foe", [(m.slug, m.level, m.hp, [t.slug for t in m.moves.current_moves]) for m in g.client.get_npc(VINCE).monsters])
if which == "loss":
    g.action("set_teleport_faint", "player", "spyder_cotton_cafe.tmx", 1, 10)
    for m in g.player.monsters:
        m.current_hp = 1
print("result", g.play_battle())
print("after", g.read_dialogs())
g.wait_until(g.is_free, "control", 60)
g.step(60)
show("after the battle")
print("  at", g.map, g.tile)
if g.map != "spyder_routea":
    g.teleport("spyder_routea", (5, 18), "left")
    g.wait_free()
g.talk(VINCE)
g.step(60)
print("talk 4", g.read_dialogs(), "combat", g.combat() is not None)
print("errors", g.errors)
