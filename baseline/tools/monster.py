"""Records one monster of the running game: its battle, its info page, and its numbers by level."""

import json

from driver import Game


def capture(slug: str, levels: list[int], items: list[str], in_battle: int = 5) -> None:
    g = Game(map="spyder_route1", tile=(14, 6), party=[(slug, in_battle)], scale=5)

    from tuxemon.item.item import Item
    from tuxemon.monster.monster import Monster

    g.start_wild(slug, in_battle)
    g.shot("battle")
    print("battle", json.dumps(g.combat()["enemy"]["party"]))

    party = g.player.monsters
    g.client.push_state(
        "MonsterInfoState", monster=party[0], source="MonsterMenuState", monsters=party
    )
    g.step(30)
    g.shot("info")

    one = g.player.monsters[0]
    fixed = {
        "name": one.name,
        "number": one.txmn_id,
        "species": one.species_name,
        "types": [t.slug for t in one.types.current],
        "shape": one.shape.slug,
        "stage": one.stage.value,
        "catch_rate": one.catch_rate,
        "description": one.description,
    }
    print("fixed", json.dumps(fixed, ensure_ascii=False))
    print("shape", vars(one.shape.attributes) if hasattr(one.shape, "attributes") else vars(one.shape))
    for level in levels:
        made = [Monster.spawn_base(slug, level) for _ in range(200)]
        for m in made:
            m.owner = g.player
        g.player.party.insert_monster_to_party(made[0], 1)
        stats = {
            s: [min(getattr(m, s) for m in made), max(getattr(m, s) for m in made)]
            for s in ("hp", "melee", "ranged", "armour", "dodge", "speed")
        }
        handler = made[0].evolution_handler
        by_item = {
            i: [e.monster_slug for e, _ in handler.get_possible_item_evolutions(Item.create(i), {"use_item": True})]
            for i in items
        }
        print(
            "level", level, json.dumps(
                {
                    "techniques": [t.slug for t in made[0].moves.get_moves()],
                    "stats_of_200": stats,
                    "evolves_by_itself_to": handler.get_eligible_evolution_slug(),
                    "with_item": by_item,
                }
            )
        )
        g.player.party.remove_monster(made[0])
    print("errors", g.errors)
