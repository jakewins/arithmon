"""capture.py without | trade | no | back | box: Zed's trade. The room itself: `capture.py house ...` of spyder_timber_center. See BASELINE.md."""

import signal
import sys

from driver import Game

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
party = [("rockitten", 12)] + ([("chillimp", 20)] if mode in ("trade", "no", "back") else [])
g = Game(map="spyder_timber_house", tile=(6, 6), facing="up", party=party)
g.wait_free()
ZED = "spyder_timberhouse_zed"


def show(what: str) -> None:
    print(what, "party", [(m.slug, m.level, m.current_hp, m.hp, [t.slug for t in m.moves.current_moves]) for m in g.player.monsters],
          {k: v for k, v in g.variables().items() if "fire_timber" in k or k == "chillimp"}, "free", g.is_free())


def ask(shot: str | None = None) -> None:
    g.talk(ZED)
    g.step(20)
    print("from", g.tile, "says", g.read_dialogs(shot=shot), (g.menu() or {}).get("options"), "at", (g.menu() or {}).get("selected"))


def settle() -> None:
    """Press A until the player is free, at most 20 times."""
    for _ in range(20):
        if g.is_free():
            return
        g.press("a", after=60)
    print("still busy:", g.brief())


show("before")
if mode == "box":
    g.action("add_monster", "chillimp", 20)
    monster = g.player.monsters.pop()
    g.player.monster_boxes.create_box("Kennel") if not g.player.monster_boxes.has_box("Kennel", "monster") else None
    g.player.monster_boxes.add_monster("Kennel", monster)
ask("zed" if mode == "trade" else None)
if g.menu():
    g.step(20)
    g.choose("no" if mode == "no" else "yes")
    if mode == "no":
        g.step(60)
        show("after no")
        ask()
        g.step(20)
        g.choose("yes")
    print("then", g.read_dialogs())
    g.step(40)
    print("picks", g.menu())
    if mode == "back":
        g.press("b", after=60)
        show("after going back")
        print("menu", g.menu(), "dialog", g.dialog())
        settle()
    else:
        g.press("a", after=20)
        for _ in range(12):
            g.step(40)
        settle()
    show("after")
    ask()
    settle()
    g.step(120)
    show("spoken to again")
print("errors", sorted(set(g.errors)))
