"""capture.py <monsters|starry|trepidation> <yes|no>|poor|bundle <yes|no>|bundle-poor|all|one-then-talk: see BASELINE.md."""

import sys

from driver import DriverError, Game
from timeline import follow

SHOP, BARMAID = "spyder_cotton_artshop", "spyder_cottontown_barmaid"
FRONT = {"monsters": (7, 4), "starry": (9, 4), "trepidation": (11, 4)}
ITEMS = ("p_monsters_eyes", "p_starry_night", "p_trepidation")
which = sys.argv[1]
answer = sys.argv[2] if len(sys.argv) > 2 else "yes"
money = {"poor": 999, "bundle-poor": 2999}.get(which, 5000)
g = Game(map=SHOP, tile=(6, 7), variables={"artshop_billie": "yes"}, money=money)
g.wait_free()


def show(what: str) -> None:
    names = [k for k in g.variables() if k.startswith(("bought", "has_sold", "barmaid"))]
    print(what, "money", g.state()["money"], "bag", {k: g.items().get(k) for k in ITEMS if g.items().get(k)},
          "wall", [(n["slug"], n["x"], n["y"]) for n in g.npcs() if n["slug"].startswith("p_")], {k: g.variables()[k] for k in names}, "errors", g.errors)


def answer_and_see(reply: str, shot: str) -> None:
    try:
        g.choose(reply)
        follow(g, f"{shot}-bought" if shot else "")
    except ValueError as error:
        show("at the end")
        print("THE GAME STOPS:", error)
        sys.exit()


def look_at(name: str, reply: str = "", shot: str = "") -> None:
    mark = len(g.event_log)
    g.walk_to(*FRONT[name])
    g.turn("up")
    g.press("a")
    follow(g, shot)
    print(name, "menu", g.menu() and g.menu()["options"])
    if g.menu():
        g.step(20)
        if shot:
            g.shot(f"{shot}-choice")
        answer_and_see(reply, shot)
    g.step(60)
    print(" ran", [e["name"] for e in g.event_log[mark:] if e["name"].startswith(("Barmaid", "Create"))])


def ask_barmaid(reply: str = "", shot: str = "") -> None:
    for _ in range(40):
        try:
            g.talk(BARMAID)
            break
        except DriverError:
            g.step(40)
    follow(g, shot)
    print("barmaid menu", g.menu() and g.menu()["options"])
    if g.menu():
        g.step(20)
        answer_and_see(reply, shot)
    g.step(60)


show("before")
if which in FRONT:
    look_at(which, answer, which if answer == "yes" else "")
    show("after")
    look_at(which, "no")
    if answer == "yes":
        g.shot(f"{which}-wall")
elif which == "poor":
    look_at("monsters", "yes")
elif which == "bundle":
    ask_barmaid(answer, "bundle" if answer == "yes" else "")
    show("after")
    ask_barmaid("no")
elif which == "bundle-poor":
    ask_barmaid("yes")
elif which == "one-then-talk":
    look_at("starry", "yes")
    ask_barmaid("no")
elif which == "all":
    for name in FRONT:
        look_at(name, "yes")
        show(f"after {name}")
    ask_barmaid("no")
if which in (*FRONT, "bundle", "all") and answer == "yes":
    g.teleport("spyder_cotton_town", (16, 17), "up")
    g.wait_free()
    g.teleport(SHOP, (6, 7), "up")
    g.wait_free()
    show("next visit")
    g.shot(f"{which}-next-visit")
    if which in FRONT:
        try:
            look_at(which, "no")
        except DriverError as error:
            print(str(error)[:200])
print("errors", g.errors)
