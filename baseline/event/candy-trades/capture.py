"""capture.py <cateye|rhincus|shammer|both> yes | no | back | without: the trades of Candy Town. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
which, answer = sys.argv[1], sys.argv[2]
house, slug = ("house2", "spyder_candyhouse2_indiana") if which == "cateye" else ("house3", "spyder_candyhouse3_joanie")
mine = {"cateye": ["cateye"], "rhincus": ["rhincus"], "shammer": ["shammer"], "both": ["rhincus", "shammer"]}[which]
g = Game(map=f"spyder_candy_{house}", tile=(6, 6), facing="up", party=[("rockitten", 30), *((m, 21) for m in mine if answer != "without")])
g.wait_free()


def show(label: str) -> None:
    print(label, [(m.slug, m.level, m.name) for m in g.player.monsters], {k: v for k, v in g.variables().items() if "trade" in k}, "missions", len(getattr(g.player.mission_controller, "missions", [])), "free", g.is_free())


def talk(reply: str) -> None:
    g.talk(slug)
    for _ in range(4):
        follow(g, "")
        if not g.menu():
            break
        print("  menu", g.menu()["options"])
        g.shot(f"{which}-menu")
        if "YES" in g.menu()["options"]:
            g.choose(reply)
        elif answer == "back" and reply == "yes":
            print("  enabled", g.menu()["enabled"])
            g.press("b", after=30)
        else:
            g.choose(mine[0])
            g.wait_until(lambda: g.dialog() is not None, "the end of the pictures", 20)
            g.finish_text()
            print("  says", g.dialog())
            for _ in range(3):
                if not g.is_free():
                    g.press("a", after=60)  # One for the text, one for the picture.
        g.step(30)
    g.step(180)


show("before")
talk("no" if answer == "no" else "yes")
show("after")
if g.menu():
    print("still a menu", g.menu())
talk("yes" if answer == "no" else "no")
show("again")
print("errors", sorted(set(g.errors)))
