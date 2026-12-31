"""capture.py no | mild | severe | back | full: the monk with the lost Tumblebee in Candy Port's inn. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
HOME, SLUG = "spyder_candy_inn2", "spyder_candyinn_monk"
g = Game(map=HOME, tile=(5, 3), facing="down", party=[("rockitten", 30)] * (6 if mode == "full" else 1))
g.wait_free()


def show(label: str) -> None:
    print(label, g.map, g.tile, g.player.facing.value, "free", g.is_free(), "bag", g.items(), "party", [(m.slug, m.level) for m in g.player.monsters][-2:], len(g.player.monsters),
          "boxes", {k: [m.slug for m in v] for k, v in g.player.monster_boxes.monster_boxes.items()}, {k: v for k, v in g.variables().items() if "bee" in k},
          "monk", [(n["x"], n["y"], n["facing"]) for n in g.npcs() if n["slug"] == SLUG])


show("before")
g.talk(SLUG)
follow(g, "ask" if mode == "no" else "")
print("menu", g.menu())
if mode == "back":
    g.step(100)  # B does nothing while the menu opens.
    g.press("b", after=60)
    follow(g, "")
    show("after Back")
    print("menu", g.menu())
    if not g.menu():
        g.talk(SLUG)
        follow(g, "")
        print("menu again", g.menu())
g.choose("no" if mode == "no" else "yes")
follow(g, "")
if g.menu():
    print("menu", g.menu())
    if mode == "back":
        g.step(100)
        g.press("b", after=60)
        follow(g, "")
        show("after Back at the second question")
        print("menu", g.menu())
    if g.menu():
        g.choose(g.menu()["options"][1 if mode == "severe" else 0])
for _ in range(20):
    follow(g, "sting" if mode == "mild" else "")
    g.step(60)
    if str(g.variables().get("beeevent")) == "end" and g.is_free():
        break
show("after")
g.step(200)
g.talk(SLUG)
print("spoken to again", g.read_dialogs())
g.teleport("spyder_candy_inn1", (3, 2), "left")
g.wait_free()
g.teleport(HOME, (5, 3), "down")
g.wait_free()
show("next visit")
print("errors", sorted(set(g.errors)))
