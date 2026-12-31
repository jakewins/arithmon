"""One Game per process: capture.py bag | use <item> <monster> <level> | who <item>"""

import sys

from driver import Game

part = sys.argv[1]


def moves(monster) -> list[str]:
    return [t.slug for t in monster.moves.get_moves()]


if part == "bag":
    g = Game(party=[("rockitten", 5), ("budaye", 5)], items={"tm_avalanche": 2}, scale=5)
    g.press("menu")
    g.wait_menu()
    g.choose("bag")
    g.wait_menu()
    g.step(60)
    g.shot("bag")
    print(g.menu())
    g.press("a", after=30)
    print("chosen", g.dialog(), g.menu())
    g.press("a", after=30)
    g.shot("targets")
    print("targets", g.menu())
    g.press("a", after=30)
    g.finish_text()
    g.shot("used")
    print("told", g.dialog(), g.items(), moves(g.player.monsters[0]))
    g.next_page()
    g.step(60)
    print("free", g.is_free())
    g.press("menu")
    g.wait_menu()
    g.choose("bag")
    g.wait_menu()
    g.press("a", after=30)
    print("again", g.dialog(), g.items())

if part == "use":
    item, slug, level = sys.argv[2], sys.argv[3], int(sys.argv[4])
    g = Game(party=[(slug, level)], items={item: 1})
    monster = g.player.monsters[0]
    print(slug, moves(monster), "allowed", g.player.bag.find_item(item).validate_monster(g.session, monster))
    g.use_item(g.player.bag.find_item(item).name.lower(), on=slug)
    g.finish_text()
    print("told", repr(g.dialog()), "knows", moves(monster), "left", g.items())
    g.next_page()
    g.step(60)
    print("then", repr(g.dialog()), [s.name for s in g.client.active_states])

if part == "who":
    items = sys.argv[2:]
    g = Game(party=[("rockitten", 5)], items=dict.fromkeys(items, 1))
    from tuxemon.database.runtime import db
    from tuxemon.monster.monster import Monster

    for item in items:
        it = g.player.bag.find_item(item)
        print(item, sorted(slug for slug in db.database["monster"] if it.validate_monster(g.session, Monster.spawn_base(slug, 5))))
print("errors", g.errors)
