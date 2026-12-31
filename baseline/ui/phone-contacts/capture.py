"""One Game per process: capture.py given | call | empty | fresh | steps"""

import sys

from driver import Game
from screens import keys, look

part = sys.argv[1]
APPS = {"nu_phone": 1, "app_banking": 1, "app_map": 1}
where = {"map": "spyder_timber_town", "tile": (29, 24)}
if part == "call":
    where = {"map": "spyder_route1", "tile": (23, 5)}
if part != "given":
    APPS["app_contacts"] = 1
g = Game(scale=5, items=APPS, variables={"visitedcottoncafe": "yes"}, **where)
contacts = g.player.relationships


def add(*lines: str) -> None:
    for line in lines:
        g.action("add_contacts", *("player," + line).split(","))


def known() -> dict:
    return {slug: (c.relationship_type, c.strength, c.steps) for slug, c in contacts.connections.items()}


def open_app() -> None:
    """The contacts app is the last one that the player got."""
    g.press("menu")
    g.choose("nu phone")
    g.step(20)
    keys(g, "left", "a")


def close_app() -> None:
    keys(g, "b", "b", "b")


if part == "given":
    g.walk("u")
    print(g.read_dialogs())
    g.wait_free()
    print("bag", g.items(), "contacts", known(), "steps", g.player.steps)
    open_app()
    look(g, part, full=True, places=True)
    keys(g, "down", "down", "up", "left", "right")
    keys(g, "a")
    look(g, "choice", full=True)
    keys(g, "b", "a", "a")
    g.finish_text()
    look(g, "ringing", full=True)
    keys(g, "a", "down", "a", "a")
    g.finish_text()
    print("text", g.dialog())
    keys(g, "a", "b")
if part == "call":
    add("spyder_papertown_mom,family,100", "spyder_dante,friend,80")
    open_app()
    keys(g, "a", "a")
    g.finish_text()
    print("text", g.dialog())
if part == "empty":
    open_app()
    keys(g, "a", "down", "b")
if part == "fresh":
    add("spyder_papertown_mom,family,100", "spyder_papertown_mom,friend,20", "spyder_dante")
    print("contacts", known())
if part == "steps":
    add("spyder_papertown_mom,family,100", "spyder_dante,friend,80")
    add("spyder_shopassistant,friend,1", "spyder_captain,rival,1")
    start = g.player.steps
    for walked in (499, 500, 25_000, 25_500, 50_000, 50_500, 101_000, 151_500, 1_000_000):
        g.player.steps = start + walked
        open_app()
        print("walked", walked, known())
        close_app()
    # The same way, but the app is not opened in between.
    contacts.connections.clear()
    g.player.steps = 0
    add("spyder_papertown_mom,family,100", "spyder_dante,friend,80", "spyder_captain,rival,3")
    for walked in (100_000_000,):
        g.player.steps = walked
        open_app()
        look(g, "zero", full=True)
        print("walked at once", walked, known())
print("errors", g.errors)
