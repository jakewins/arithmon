"""capture.py share|over|load|bank: what the bill does after the visit. See BASELINE.md."""

import sys

from driver import Game

scene = sys.argv[1]
WHERE = ("spyder_cotton_town", (24, 30)) if scene == "bank" else ("spyder_route2", (6, 3))
g = Game(map=WHERE[0], tile=WHERE[1], scale=3 if scene == "bank" else 1, party=[("rockitten", 40)], items={"nu_phone": 1, "app_banking": 1})


def money() -> tuple:
    manager = g.player.money_controller.money_manager
    return g.state()["money"], {k: vars(b) for k, b in manager.bills.items()}, "bank", manager.bank_account


def win(slug: str) -> None:
    g.talk(slug)
    while g.combat() is None:
        g.read_dialogs() if g.dialog() is not None else g.step()
    g.wait_turn()
    print("before", money())
    mark = len(g.dialog_log)
    g.play_battle()
    g.read_dialogs()
    g.wait_free()
    print("won", [d["text"] for d in g.dialog_log[mark:] if "received" in d["text"]], "after", money())


print("at the start", money())
g.action("modify_bill", "player", "bill_cathedral", {"over": 20}.get(scene, 190))
print("with a bill", money())
if scene in ("share", "over"):
    win("spyder_route2_roddick")
    g.step(30)
    print("a moment later", money())
    if scene == "share":
        print("60 s later", (g.step(3600), money())[1])
        g.teleport("spyder_route2", (23, 9))
        win("spyder_route2_marion")
elif scene == "load":
    g.action("save_game", 1)
    g.read_dialogs()
    g.action("load_game", 1)
    g.step(120)
    print("loaded", money())
    win("spyder_route2_roddick")
else:
    # Pay by the phone: the menu, NU PHONE, the picture of the app, PAY, the bill, an amount.
    g.press("menu", after=30)
    g.choose("nu phone")

    def look(name: str) -> None:
        g.step(40)
        menu = g.menu()
        print(name, g.client.current_state.name, menu and (menu["options"], menu["selected"]), "text", g.dialog(), money()[:2])
        if name in ("apps", "bank", "bills", "raised"):
            g.shot(f"phone-{name}")

    look("apps")
    g.press("a")
    look("bank")
    g.choose("pay")
    look("bills")
    g.press("a")
    look("amount")
    g.press("right", after=10)
    look("raised")
    g.press("a")
    look("paid")
    g.press("a")
    look("again")
    for _ in range(2):
        g.press("right", after=10)
    look("again-raised")
    g.press("a")
    look("again-paid")
    for _ in range(4):
        g.press("b", after=30)
    print("closed", g.client.current_state.name, money())
print("errors", g.errors)
