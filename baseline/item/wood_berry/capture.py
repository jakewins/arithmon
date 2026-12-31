"""capture.py use|switch|end|kataro|world: the berries. See BASELINE.md."""

import sys

from driver import Game

mode = sys.argv[1]


def types(monster) -> list:
    return [t.slug for t in monster.types.current]


g = Game(map="spyder_dojo2" if mode == "kataro" else "spyder_paper_town",
         tile=(10, 2) if mode == "kataro" else (20, 13), party=[("rockitten", 15 if mode == "kataro" else 40), ("budaye", 40), ("nut", 40)], items={"wood_berry": 3, "metal_berry": 3}, scale=5)
first, second, _ = g.player.monsters
if mode == "world":
    g.open_bag()
    g.choose("wood berry")
    g.step(30)
    print("dialog", g.dialog(), "items", g.items())
    raise SystemExit
if mode == "kataro":
    kataro = "spyder_dojo_kataro"
    g.run_event(f"add_monster hydrone,20,{kataro},5,10",
                f"add_monster nudikill,20,{kataro},5,10", f"add_item wood_berry,1,{kataro}")
    npc = g.client.get_npc(kataro)
    g.run_event("set_environment grass", f"start_battle player,{kataro}")
    g.wait_turn()
    for _ in range(25):
        battle = g.combat()
        if battle is None:
            break
        for monster in g.player.monsters:
            monster.current_hp = monster.hp
        print("turn", battle["turn"], [(m["slug"], m["hp"]) for m in battle["enemy"]["party"]],
              "berries", sum(i.quantity for i in npc.items), "types", [types(m) for m in npc.monsters])
        if not g.use_technique():
            break
    print("used", [line for line in g.dialog_log if "berry" in str(line).lower()])
    raise SystemExit
g.start_wild("pairagrin", 5)
foe = g.client.combat_session.players[1].monsters[0]


def allowed(slug: str) -> list:
    return [g.player.bag.find_item(slug).validate_monster(g.session, m) for m in (first, second)]


print("before", types(first), types(second), "allowed wood", allowed("wood_berry"), "metal", allowed("metal_berry"))
g.use_item("wood berry", on="rockitten")
print("after", types(first), "items", g.items(), "allowed again", allowed("wood_berry"))
if mode == "use":
    g.use_item("metal berry", on="rockitten")
    print("metal on top", types(first), "items", g.items())
if mode == "switch":
    for name in ("budaye", "rockitten"):
        g.choose("tuxemon")
        g.wait_menu()
        g.choose(name)
        g.wait_turn()
        print("swapped to", name, "rockitten is", types(first))
if mode == "end":
    foe.current_hp = 1
    print("result", g.play_battle(), "types after the battle", types(first))
    g.wait_free()
    g.start_wild("pairagrin", 5)
    print("next battle", types(first))
for line in g.dialog_log:
    print("log", line)
print("errors", g.errors)
