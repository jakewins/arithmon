"""capture.py <mieke|fez|cady|sandy> trade|without|no|back|box|two: the four trades of Flower City. See BASELINE.md."""

import signal
import sys

from driver import Game

signal.alarm(280)  # SDL swallows a plain kill of a run that hangs.
who, which = sys.argv[1], sys.argv[2]
WANTS = {"mieke": "budaye", "fez": "ignibus", "cady": "grintot", "sandy": "tweesher"}[who]
START = {"mieke": (21, 32), "fez": (22, 30), "cady": (29, 32), "sandy": (27, 26)}[who]
party = [("rockitten", 12)] if which in ("without", "box") else [("rockitten", 12), (WANTS, 20)]
if which == "two":
    party.append((WANTS, 7))
g = Game(map="spyder_flower_city", tile=START, party=party)
g.wait_free()
NPC = f"spyder_flower_{who}"


def show(what: str) -> None:
    print(what, "party", [(m.slug, m.level, m.name, m.current_hp, m.hp, m.gender.value, [t.slug for t in m.moves.current_moves]) for m in g.player.monsters], "exp", [m["exp"] for m in g.party()],
          {k: v for k, v in g.variables().items() if who in k or k == WANTS}, "free", g.is_free())


def quiet_end() -> None:
    for _ in range(20):
        if g.is_free():
            return
        g.press("a", after=60)


def ask(shot: str | None = None) -> None:
    g.talk(NPC)
    print("says", g.read_dialogs(shot=shot), g.menu())


if which == "box":
    g.action("add_monster", WANTS, 20)
    box = g.player.monster_boxes
    monster = g.player.monsters[1]
    g.player.monsters[:] = g.player.monsters[:1]
    box.create_box("Kennel") if not box.has_box("Kennel", "monster") else None
    box.add_monster("Kennel", monster)
    show("in the box")
ask(who if which == "trade" else None)
if g.menu():
    if which == "no":
        g.choose("no")
        g.step(60)
        show("after no")
        quiet_end()
        ask()
        g.choose("yes")
        g.finish_text()
        print("asked again, yes:", g.read_dialogs())
    else:
        g.choose("yes")
        print("yes:", g.read_dialogs())
    g.step(40)
    print("picks", g.menu())
    if which == "trade":
        g.shot(f"{who}-pick")
    if which == "back":
        g.press("b", after=60)
        show("after going back")
        print("menu", g.menu(), "dialog", g.dialog())
        quiet_end()
        ask()
        for _ in range(4):
            g.press("b", after=40)
        show("asked again and refused")
    else:
        options = g.menu()["options"]
        print("options", options, g.menu()["enabled"])
        g.press("a", after=20)
        for i in range(12):
            if which == "trade" and i in (1, 4):
                g.shot(f"{who}-trading-{i}")
            g.step(40)
        quiet_end()
        show("after")
        ask()
        quiet_end()
        g.step(120)
        show("spoken to again")
print("errors", sorted(set(g.errors)))
