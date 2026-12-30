"""One Game per process: capture.py empty | some | most | actions"""

import sys

from driver import Game
from screens import collisions, keys, look, where

part = sys.argv[1]
g = Game(scale=5, party=[], items={"app_tuxepedia": 1})

from tuxemon.database.runtime import db
from tuxemon.db import MonsterModel

MonsterModel.load_cache(db)
every = sorted(MonsterModel.get_cache().values(), key=lambda m: m.txmn_id)


def know(label: str, *slugs: str) -> None:
    for slug in slugs:
        g.action("set_tuxepedia", "player", slug, label)


if part == "empty":
    print(len(every), "monsters; without a number:", [m.slug for m in every if m.txmn_id < 1])
    g.press("menu")
    g.choose("tuxepedia")
    look(g, "empty", places=True)
    keys(g, "down", "up", "left", "right", "a", "b")
    g.choose("tuxepedia")
    keys(g, "menu")

if part == "some":
    know("seen", "rockitten", "nut", "budaye")
    know("caught", "tweesher", "agnite", "propellercat")
    print([(m.slug, m.txmn_id) for m in every if g.player.tuxepedia.is_registered(m.slug)])
    g.press("menu")
    g.choose("tuxepedia")
    look(g, "some", places=True)
    g.shot("some-full", full=True)
    keys(g, "down", "down", "up", "left", "right")
    g.highlight("id 1–20")
    keys(g, "a")
    look(g, "page-1", places=True)
    g.shot("page-1-full", full=True)
    keys(g, *["down"] * 4)
    print("at the end of the page:")
    keys(g, "down")
    look(g, "nothing-known")
    keys(g, "up", "up", "right", "left", "left", "left")
    look(g, "last-page")
    keys(g, "right", "b")
    g.highlight("id 1–20")
    keys(g, "a")
    g.highlight("1. rockitten")
    keys(g, "a")
    look(g, "seen", places=True)
    g.shot("seen-full", full=True)
    for button in ("right", "down", "right", "right", "right", "right", "left", "up", "up"):
        keys(g, button)
        print("    now", g.client.current_state._monster.slug)
    look(g, "caught", places=True)
    keys(g, "a")
    keys(g, "b", "b")

if part == "most":
    know("seen", *[m.slug for m in every][::3])
    know("caught", *[m.slug for m in every][1::3], *[m.slug for m in every][2::3])
    g.press("menu")
    g.choose("tuxepedia")
    look(g, "most", places=True)
    g.shot("most-full", full=True)
    keys(g, *["down"] * 12, "up", "right", "left")
    g.highlight("id 1–20")
    keys(g, "a")
    look(g, "most-page-1")
    for page in range(1, 22):
        menu = g.menu()
        print("page", page, menu and len(menu["options"]), collisions(g))
        if page == 6:
            g.shot("most-page-6-full", full=True)
        g.press("right", after=20)

if part == "actions":
    log = g.player.tuxepedia

    def show(what: str) -> None:
        entry = log.data.entries.get("drokoro")
        print(what, "->", str(entry), "seen", log.is_seen("drokoro"), "caught", log.is_caught("drokoro"))

    show("nothing")
    for label in ("seen", "seen", "caught", "caught", "seen"):
        know(label, "drokoro")
        show(label)
    for label in ("Seen", "met"):
        try:
            know(label, "drokoro")
        except Exception as error:
            print(label, repr(error))
    g.run_event("open_journal drokoro")
    g.step(30)
    print("open_journal", where(g))
    keys(g, "right", "down", "b")

print("errors", g.errors)
