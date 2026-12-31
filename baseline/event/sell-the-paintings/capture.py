"""capture.py none | starry | trepidation | monsters | two | all, then yes | no: Tillie buys paintings in Candy Town. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
what, answer = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else ""
ITEMS = {"none": [], "starry": ["p_starry_night"], "trepidation": ["p_trepidation"], "monsters": ["p_monsters_eyes"], "two": ["p_starry_night", "p_trepidation"],
         "all": ["p_starry_night", "p_trepidation", "p_monsters_eyes"]}[what]
g = Game(map="spyder_candy_house1", tile=(6, 6), facing="up", party=[("rockitten", 30)], money=500, items=dict.fromkeys(ITEMS, 1))
g.wait_free()


def show(label: str) -> None:
    print(label, "money", g.state()["money"], "bag", g.items(), {k: v for k, v in g.variables().items() if "muse" in k}, "free", g.is_free())


def talk(slug: str, reply: str = "", shot: str = "") -> None:
    g.talk(slug)
    follow(g, shot)
    if g.menu():
        print("  menu", g.menu()["options"])
        if reply:
            g.choose(reply)
            g.step(30)
            follow(g, "")
    g.step(120)


show("before")
talk("spyder_candyhouse1_sawyer")
talk("spyder_candyhouse1_tillie", answer, what)
show("after")
if g.menu() or not g.is_free():
    g.press("b", after=30)
for _ in range(2):
    talk("spyder_candyhouse1_tillie", "no")
show("asked again")
talk("spyder_candyhouse1_sawyer")
if what == "starry" and answer == "yes":
    # Another painting later on.
    g.action("add_item", "p_trepidation")
    talk("spyder_candyhouse1_tillie", "yes")
    show("with another painting")
print("errors", sorted(set(g.errors)))
