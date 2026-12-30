"""capture.py no-bill|alone|no|disagree|sell|last|over: the buyer in the cathedral. See BASELINE.md."""

import sys

from driver import Game

SHADY = "spyder_shady"
scene = sys.argv[1]
party = [("rockitten", 5), ("nut", 8), ("budaye", 12)]
if scene == "alone":
    party = party[:1]
elif scene == "last":
    party = party[:2]
g = Game(map="spyder_healing_center", tile=(6, 7), party=party)
g.wait_free()
if scene != "no-bill":
    g.action("modify_bill", "player", "bill_cathedral", {"over": 300, "last": 2000}.get(scene, 1000))
g.step(60)


def show(what: str) -> None:
    bills = {k: b.amount for k, b in g.player.money_controller.money_manager.bills.items()}
    names = ("selltuxemon", "isitok", "info_level", "scoop_price", "scoop_coeff")
    print(what, "party", [(m["slug"], m["level"]) for m in g.party()], "money", g.state()["money"], "bill", bills,
          {k: g.variables().get(k) for k in names}, "buyer", [n for n in g.npcs() if n["slug"] == SHADY], "free", g.is_free())


def deal(name: str, pick: int, agree: str = "yes", first: str = "yes") -> None:
    g.talk(SHADY)
    print(" says", g.read_dialogs(shot=f"{name}-offer" if name == "sell" else None), g.menu()["options"])
    g.step(20)
    g.choose(first)
    print(" says", g.read_dialogs(shot=f"{name}-which" if name == "sell" else None))
    if first != "yes":
        return
    print(" menu", g.wait_menu())
    g.step(20)
    if name == "sell":
        g.shot(f"{name}-pick")
    g.press("b", after=30)
    print(" after cancel", g.client.current_state.name)
    for _ in range(pick):
        g.press("down", after=10)
    g.press("a", after=20)
    print(" says", g.read_dialogs(shot=f"{name}-price" if name == "sell" else None), g.menu() and g.menu()["options"])
    g.step(20)
    g.choose(agree)
    print(" says", g.read_dialogs(shot=f"{name}-end" if name == "sell" else None))


show("before")
if scene in ("no", "disagree", "sell", "last", "over"):
    deal(scene, 1 if scene != "over" else 2, "no" if scene == "disagree" else "yes", "no" if scene == "no" else "yes")
    g.step(60)
    show("after")
if scene == "last":
    deal("last-one", 0)
    g.step(60)
    show("after the last one")
if scene == "over":
    g.talk(SHADY)
    g.step(60)
    print("talk with the bill paid: text", g.dialog(), "free", g.is_free())
if scene == "last":
    g.teleport("spyder_cotton_town", (20, 27), "down")
    g.wait_free()
    show("outside without a party")
print("errors", g.errors)
