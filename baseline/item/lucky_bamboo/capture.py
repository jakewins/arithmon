"""One Game per process: capture.py bag | use <item> <monster> <level> yes|no | targets | shares <item> <monster>"""

import sys

from driver import Game

part = sys.argv[1]


def open_bag(g: Game) -> None:
    g.press("menu")
    g.wait_menu()
    g.choose("bag")
    g.wait_menu()


if part == "bag":
    for_none = "none" in sys.argv
    g = Game(party=[("rockitten", 30)] if for_none else [("rockitten", 30), ("budaye", 5), ("memnomnom", 5)], items={"lucky_bamboo": 1}, scale=5)
    open_bag(g)
    g.step(60)
    g.shot("bag" if not for_none else "none")
    print(g.menu())
    g.choose("lucky bamboo")
    g.step(30)
    print("chosen:", g.dialog(), g.menu())
    if not for_none:
        g.choose("use")
        g.step(30)
        g.shot("targets")
        print("targets", g.menu())
        g.choose("budaye")
        g.step(30)
        print("used:", g.dialog(), [s.name for s in g.client.active_states], g.items(), [m["slug"] for m in g.party()])
        print("question:", g.client.current_state.target.slug)
        g.step(30)
        g.shot("question")

if part == "use":
    item, slug, level, answer = sys.argv[2], sys.argv[3], int(sys.argv[4]), sys.argv[5]
    g = Game(party=[("rockitten", 30), (slug, level)], items={item: 2})
    monster = g.player.monsters[1]
    print(slug, level, "allowed", g.player.bag.find_item(item).validate_monster(g.session, monster), "rockitten", g.player.bag.find_item(item).validate_monster(g.session, g.player.monsters[0]))
    g.use_item(item.replace("_", " "), on=slug)
    print("told", g.dialog(), "left", g.items())
    g.step(60)
    state = g.client.current_state
    print("question", state.name, getattr(getattr(state, "target", None), "slug", None))
    if state.name == "EvolutionState":
        g.highlight(answer.upper())
        g.press("a", after=600)
        for _ in range(2):
            g.press("a", after=60)
    print(answer, "->", [(m.slug, m.level, [t.slug for t in m.moves.get_moves()]) for m in g.player.monsters][1], "left", g.items(), "free", g.is_free())

if part == "shares":
    import collections

    item, slug = sys.argv[2], sys.argv[3]
    g = Game(party=[("rockitten", 30), (slug, 5)], items={item: 1})
    monster, wanted, asked = g.player.monsters[1], collections.Counter(), collections.Counter()
    from tuxemon.monster.evolution import Evolution

    for _ in range(200):
        possible = monster.evolution_handler.get_possible_item_evolutions(g.player.bag.find_item(item), {"use_item": True})
        wanted[monster.evolution_handler.choose_evolution_model(possible).monster_slug] += 1
        asked[monster.evolution_handler.get_eligible_evolution_slug({"use_item": True})] += 1
    print(item, slug, "the item chooses", dict(wanted), "the question asks for", dict(asked))
print("errors", g.errors)
