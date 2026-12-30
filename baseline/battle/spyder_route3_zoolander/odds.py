"""odds.py <level> <fights> <seed> <seconds> <a,b,c,d>: how often a team of that level beats Zoolander. See BASELINE.md."""

import random
import signal
import sys

import driver
from driver import Game

signal.alarm(int(sys.argv[4]))  # SDL swallows a plain kill of a run that hangs.
level, fights, seed, team = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), sys.argv[5].split(",")
FOE = "spyder_route3_zoolander"
g = Game(map="spyder_route3", tile=(4, 20), facing="right", party=[(team[0], level)])

from tuxemon.entity.battle import BattlesHandler  # noqa: E402  The driver has to start upstream first.
from tuxemon.formula import simple_damage_calculate  # noqa: E402

driver.FPS = 12  # Longer steps and no picture: about 2 seconds a fight, not 50. The first fight came out the same both ways.
g.drawing = False
battles = next(v for v in vars(g.player).values() if isinstance(v, BattlesHandler))


def strongest(options: list[str]) -> str:
    """The ready move that upstream's formula gives the most damage on the monster in front."""
    session = g.client.combat_session
    me, foe = (session.field_monsters.get_monsters(p)[0] for p in session.players[:2])
    damage = {t.name.lower(): simple_damage_calculate(t, me, foe)[0] if t.power else 0 for t in me.moves.current_moves}
    return max(options, key=lambda o: max((v for k, v in damage.items() if k in o.lower()), default=-1))


won = 0
for fight in range(fights):
    random.seed(seed * 1000 + fight)
    g.teleport("spyder_route3", (4, 20), "right")
    g.wait_free()
    # A fresh team at full health, and a Zoolander who was never beaten.
    g.player.monsters[:] = []
    for slug in team:
        g.action("add_monster", slug, level)
    if g.client.get_npc(FOE):
        g.client.get_npc(FOE).monsters[:] = []
    battles.clear_battles()
    # Without the question which move to forget: the weakest goes, below.
    events = g.client.map_manager.events
    events[:] = [e for e in events if "Zoolander" in e.name]
    g.press("a")
    g.read_dialogs()
    going, turns = bool(g.combat()) or g.wait_turn(), 0
    while going and turns < 80:
        if g.wait_menu()["state"] == "MonsterMenuState":
            g.press("a", after=20)
            going = g.wait_turn()
            continue
        for monster in g.player.monsters:
            moves = monster.moves.current_moves
            while len(moves) > 4:
                moves.remove(min(moves, key=lambda t: t.power))
        g.choose("fight")
        menu = g.wait_menu()
        g.choose(strongest([o for o, on in zip(menu["options"], menu["enabled"]) if on]))
        going = g.wait_turn()
        turns += 1
    result = g.battle_result()
    won += result == "won"
    foes = [(m.slug, m.current_hp) for m in g.client.get_npc(FOE).monsters]
    print(fight, result, "turns", turns, "standing", sum(m.current_hp > 0 for m in g.player.monsters), foes, flush=True)
    for _ in range(80):
        if g.is_free():
            break
        g.press("a", after=20)
print("TOTAL level", level, team, "won", won, "of", fights, sorted(set(g.errors)))
