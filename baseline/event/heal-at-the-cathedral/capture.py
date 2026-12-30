"""capture.py pay|exact|short|no|cancel|well|stale|bill: one clean visit to the nurse. See BASELINE.md."""

import sys

from driver import Game

NURSE = "spyder_cathedral_nurse"
scene = sys.argv[1]
PICTURES = scene in ("pay", "short", "stale")
MONEY = {"exact": 30, "short": 29, "bill": 29}.get(scene, 500)
g = Game(map="spyder_healing_center", tile=(6, 7), party=[("rockitten", 5), ("nut", 5)], money=MONEY)
g.wait_free()


def bill() -> dict:
    return {k: vars(b) for k, b in g.player.money_controller.money_manager.bills.items()}


def show(what: str) -> None:
    print(what, "hp", [(m["hp"], m["max_hp"], m["status"]) for m in g.party()], "money", g.state()["money"],
          "bill", bill(), "party_lost_hp", repr(g.variables().get("party_lost_hp")),
          "npcs", [n["slug"] for n in g.npcs()])


def hurt(*lost: int) -> None:
    """Take HP away and open the menu once, as the price is counted only while a menu is open."""
    for monster, points in zip(g.player.monsters, lost):
        monster.current_hp -= points
    if scene != "stale":
        g.press("menu", after=30)
        g.press("b", after=30)


def visit(name: str, answer: str) -> None:
    show("before")
    g.walk_to(5, 6)
    g.turn("up")
    g.sound_log.clear()
    g.press("a")
    print(" says", g.read_dialogs(shot=f"{name}-ask" if PICTURES else None), g.menu()["options"], "mark on", g.menu()["selected"])
    if PICTURES:
        g.shot(f"{name}-choice")
    first, seen, page, pages = g.frame, None, None, 0
    if answer == "cancel":
        g.step(20)
        g.press("b")
    else:
        g.choose(answer)
    for _ in range(3000):
        nurse = next(n["facing"] for n in g.npcs() if n["slug"] == NURSE)
        if g.dialog() is not None and g.client.current_state.name == "DialogState":
            g.finish_text()
        now = (nurse, [m["hp"] for m in g.party()], g.state()["money"], bill().get("bill_cathedral", {}).get("amount"),
               g.dialog(), g.is_free(), [s["sound"] for s in g.sound_log if "menu" not in s["sound"]])
        if now != seen:
            print(f"  {g.frame - first:4}", *now)
        seen = now
        if now[4]:
            if now[4] != page and PICTURES:
                pages += 1
                g.shot(f"{name}-{pages}")
            page = now[4]
            g.press("a")
        elif g.is_free() and not g.busy_events():
            break
        else:
            g.step()
    show("after")


if scene in ("pay", "no", "cancel", "stale"):
    hurt(20, 7)
elif scene == "well":
    hurt(0, 0)
else:
    hurt(20, 10)
visit(scene, {"no": "no", "cancel": "cancel"}.get(scene, "yes"))
if scene == "bill":
    # The same visit goes on: leaving and coming back would double the nurse's events.
    for lost in ((40, 5), (0, 0)):
        hurt(*lost)
        visit(f"bill-again-{sum(lost)}", "yes")
print("errors", g.errors)
