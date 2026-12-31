"""capture.py yes | no | cancel | again: the security tape on floor 3 of Scoop. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow, look

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
g = Game(map="spyder_scoop3", tile=(9, 4), party=[("rockitten", 80)], variables={"timberdantewarn": "yes", "timbermom": "yes"})
g.wait_free()


def ask(answer: str | None, shot: str | None = None) -> None:
    g.walk_to(10, 4)
    g.turn("up")
    g.press("a")
    print("asks", g.read_dialogs(shot=shot), g.menu() and g.menu()["options"], g.menu() and g.menu()["selected"])
    g.step(40)
    if answer:
        g.choose(answer)
    else:
        g.press("b", after=30)
    g.step(10)
    print(answer or "back", "->", g.variables().get("cctv_scoop"), g.client.current_state.name)


ask(mode if mode in ("yes", "no") else "yes" if mode == "again" else None, "ask" if mode == "yes" else None)
for turn in range(2 if mode == "again" else 1):
    if turn:
        ask("yes")
    if mode in ("yes", "again"):
        before = g.party()
        follow(g, "tape" if mode == "yes" else "")
        for _ in range(8):  # The fight on the tape, and what follows.
            if g.combat():
                print("battle", {k: [(m["slug"], m["level"]) for m in side["party"]] for k, side in g.combat().items() if isinstance(side, dict) and "party" in side}, g.client.current_state.name)
                first = g.frame
                while g.combat() and g.frame - first < 60 * 240:
                    if g.dialog():
                        g.press("a")
                    g.step(3)
                print("over after", (g.frame - first) // 60, "seconds", "battle still on" if g.combat() else "")
            elif not g.is_free():
                follow(g, "")
            else:
                break
        print("end", look(g), "free", g.is_free(), "cctv_scoop", g.variables().get("cctv_scoop"), "party as before", before == g.party(), "money", g.state()["money"])
        print("on the player's list", [(b.fighter, b.opponent, str(b.outcome)) for b in g.player.battle_handler.get_battles()])
if mode in ("no", "cancel"):
    g.wait_free()
    print("free", g.tile)
    ask("no")
print("errors", sorted(set(g.errors)))
