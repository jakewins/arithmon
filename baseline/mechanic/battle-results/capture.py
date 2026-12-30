"""Beat a trainer, lose, then win again. After each battle ask what the conditions say."""

from driver import Game

FOE = "spyder_route2_graf"
g = Game(map="spyder_paper_town", tile=(25, 9), party=[("rockitten", 30)])


def ask(*names):
    """Evaluate conditions, written as in a map file, with upstream's own code."""
    from tuxemon.db import BoundingBox
    from tuxemon.event.eventparser import EventParser
    from tuxemon.event.running import RunningCondition

    box = BoundingBox(x=0, y=0, width=1, height=1)
    event = EventParser().create_event_object({"conditions": list(names)}, "ask", box)
    return {n: RunningCondition(c, g.client.evaluator).check() for n, c in zip(names, event.conds)}


def report(label):
    print(label, [(b.fighter, b.outcome.value, b.opponent) for b in g.player.battle_handler.get_battles()])
    asked = [f"is battle_outcome player,{o},{FOE}" for o in ("won", "lost", "draw")]
    asked += [f"is battle_outcome_count player,won,{FOE},{n}" for n in (0, 1, 2)]
    asked += [f"not battle_outcome_count player,won,{FOE},2", f"is battle_outcome player,fled,{FOE}"]
    asked += ["is battle_outcome player,won,spyder_route2_marion"]
    for name, answer in ask(*asked).items():
        print("   ", name, answer)
    v = g.variables()
    print("   ", {k: v[k] for k in sorted(v) if k.startswith("battle_last") and "monster" not in k})


def fight(level):
    g.run_event(
        "set_environment grass",
        f"create_npc {FOE},20,13",
        f"add_monster nut,{level},{FOE},10,10",
        f"start_battle player,{FOE}",
        f"remove_npc {FOE}",
    )
    g.wait_turn()


report("before")
fight(2)
print("result", g.play_battle())
report("after a win")
for monster in g.player.monsters:
    monster.current_hp = 1
fight(60)
print("result", g.play_battle())
report("after a loss")
for monster in g.player.monsters:
    monster.current_hp = monster.hp
fight(2)
print("result", g.play_battle())
report("after a second win")
saved = g.player.battle_handler.encode_battle()
print("saved", len(saved), {k: v for k, v in saved[0].items() if k not in ("instance_id", "timestamp")})
print("errors", len(g.errors), sorted(set(g.errors))[:6])
