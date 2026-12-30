"""One Game per process: capture.py wallet | bank | bills | broke | keys"""

import sys

from driver import Game
from screens import keys, look

part = sys.argv[1]
items = {"nu_phone": 1, "app_banking": 1, "app_map": 1}
money = {"broke": 0, "keys": 450}.get(part, 500)
g = Game(scale=5, money=money, items=items, variables={"visitedcottoncafe": "yes"}, map="spyder_cotton_town", tile=(31, 18))
mm = g.player.money_controller.money_manager
if part in ("bank", "bills", "keys"):
    mm.deposit_to_bank(250)
if part in ("bills", "keys"):
    mm.set_bill("bill_cathedral", 120, 0.1, 100, 0.5)


def state() -> None:
    bills = {name: bill.amount for name, bill in mm.bills.items()}
    print("     wallet", mm.get_money(), "bank", mm.get_bank_balance(), "bills", bills)


g.press("menu")
g.choose("nu phone")
g.step(20)
keys(g, "a")
look(g, part, shot=part in ("bills", "wallet"), full=True, places=True)
state()
if part == "wallet":
    keys(g, "a")
    look(g, "picker", full=True, places=True)
    keys(g, "left", "right", "right", "up", "down", "a")
    state()
    keys(g, "a", "b", "b")
if part == "broke":
    keys(g, "down", "a", "b")
if part == "keys":
    keys(g, "down", "down", "down", "down", "up", "up", "up", "left", "right")
    keys(g, "up", "up", "a")
    look(g, "choice", shot=False)
    keys(g, "b", "a", "a", *["right"] * 5, "a")
    state()
    keys(g, "a", "down", "a", *["right"] * 4, "a")
    state()
    look(g, "after", shot=False)
print("errors", g.errors)
