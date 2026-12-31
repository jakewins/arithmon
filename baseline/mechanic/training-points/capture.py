"""capture.py gain|sides|share|caught|run|level|limits|lasting|evolve|dojo|trade|daycare|save|page: training points."""

import random
import signal
import sys

from driver import Game

signal.alarm(110)  # SDL swallows a plain kill of a run that hangs.
part = sys.argv[1]
NAMES = ("armour", "dodge", "hp", "melee", "ranged", "speed")
POST = "spyder_route2_graf"


def points(m) -> dict:
    return {k: v for k, v in m.training_points.to_dict().items() if v}


def show(label: str, m) -> None:
    print(f"{label}: {m.slug} L{m.level} xp {m.total_experience} health {m.current_hp}/{m.hp}")
    print("   stats", {n: getattr(m, n) for n in NAMES}, "points", points(m))
    print("   individual", m.individual_values.to_dict(), "added", {k: v for k, v in m.custom_stats.to_dict().items() if v},
          "tastes", m.taste_warm, m.taste_cold)  # fmt: skip


def plain(m) -> None:
    """The same numbers in each run: no individual values and no tastes. It knows only Ram, which hurts."""
    from tuxemon.technique.technique import Technique

    m.moves.current_moves[:] = [Technique.create("ram")]
    for n in NAMES:
        setattr(m.individual_values, n, 0)
    m.taste_warm = m.taste_cold = "tasteless"
    m.set_stats()
    m.current_hp = m.hp


def foe():
    return g.client.combat_session.players[1].monsters[0]


def trainer(*foes) -> None:
    g.action("create_npc", POST, 0, 0)
    for slug, level in foes:
        g.action("add_monster", slug, level, POST, 5, 10)
    g.start_trainer(POST)


def hurters(loser) -> list:
    return sorted(m.slug for m in g.client.combat_session.damage_tracker.get_attackers(loser))


def hit(loser, hitter) -> None:
    """Hit it until it is hurt by this one. Both stay well."""
    while hitter.slug not in hurters(loser):
        hitter.current_hp, loser.current_hp = hitter.hp, loser.hp
        g.use_technique("Ram")


def finish() -> None:
    print("result", g.play_battle())
    for _ in range(20):
        if g.is_free():
            break
        g.press("b", after=30)


if part == "gain":
    # One fight: which stats, and what each point is worth at once.
    g = Game(party=[("rockitten", 30)])
    me = g.player.monsters[0]
    plain(me)
    me.current_hp = me.hp - 20
    g.start_wild("budaye", 30)
    plain(foe())
    show("me before", me)
    show("foe", foe())
    foe().current_hp = 1
    finish()
    show("me after", me)

elif part == "sides":
    # First one of mine wins against three. Then a trainer's monster wins against two of mine.
    g = Game(party=[("rockitten", 20), ("nut", 2)])
    first, second = g.player.monsters
    plain(first)
    plain(second)
    trainer(("budaye", 20), ("budaye", 21), ("cardiling", 5))
    party = list(g.client.combat_session.players[1].monsters)
    for m in party:
        plain(m)
    for m in party:
        show("trainer's", m)
        while not m.is_fainted:
            m.current_hp = 1
            first.current_hp = first.hp
            g.use_technique()
    print("result", g.battle_result())
    g.wait_free()
    show("mine", first)
    show("mine, watched", second)
    first.current_hp = second.current_hp = 1
    g.start_wild("rockat", 30)
    wild = foe()
    print("result", g.play_battle())
    show("wild after its win", wild)
    g.wait_free()
    first.current_hp = second.current_hp = 1
    g.action("remove_npc", POST)
    trainer(("budaye", 30))
    winner = foe()
    print("result", g.play_battle())
    show("trainer's after its win", winner)
    show("mine after the losses", first)

elif part == "share":
    # The first hits and goes out, the second wins, the third only watches. A fourth hits and falls.
    g = Game(party=[("rockitten", 20), ("nut", 20), ("budaye", 20), ("agnite", 20)])
    for m in g.player.monsters:
        plain(m)
    trainer(("grintot", 25))
    f = foe()
    plain(f)
    f.custom_stats.hp = 5000
    f.set_stats()
    f.current_hp = f.hp
    first, second, bench, falls = g.player.monsters
    hit(f, first)
    g.choose("tuxemon")
    g.choose("Agnite")
    g.wait_turn()
    hit(f, falls)
    falls.current_hp = 1
    while not falls.is_fainted:
        g.use_technique("Ram")
    g.choose("Nut")
    g.wait_turn()
    hit(f, second)
    print("who hurt it", hurters(f))
    second.current_hp = second.hp
    f.current_hp = 1
    finish()
    show("foe", f)
    for label, m in (("hit and stands", first), ("won", second), ("watched", bench), ("hit and fell", falls)):
        show(label, m)

elif part in ("caught", "run"):
    g = Game(party=[("rockitten", 20)], items={"tuxeball_majestic": 30})
    me = g.player.monsters[0]
    plain(me)
    g.start_wild("budaye", 20)
    f = foe()
    plain(f)
    hit(f, me)
    print("who hurt it", hurters(f))
    if part == "caught":
        going = True
        while going:
            f.current_hp = 1
            me.current_hp = me.hp
            going = g.use_item("Majestic Tuxeball")
    else:
        going = True
        while going:
            me.current_hp = me.hp
            g.choose("run")
            going = g.wait_turn()
    print("result", g.battle_result())
    g.step(300)
    for m in g.player.monsters:
        show("mine", m)

elif part == "level":
    # The points count before the experience. So the summary of the new level has them on its first side.
    g = Game(party=[("rockitten", 20)])
    me = g.player.monsters[0]
    plain(me)
    for n in NAMES:
        setattr(me.training_points, n, 4)  # The fifth makes one more at level 20.
    me.set_stats()
    me.experience_handler.set_total_experience(21**3 - 1)
    g.start_wild("budaye", 25)
    plain(foe())
    show("me before", me)
    show("foe", foe())
    loser = foe()
    # Ram can miss.
    while True:
        loser.current_hp = 1
        g.choose("fight")
        g.choose("Ram")
        g.step(240)
        if loser.is_fainted:
            break
        g.wait_turn()
    g.wait_until(lambda: g.client.current_state.name == "LevelUpSummaryState", "the summary")
    g.step(30)
    print("summary", g.client.current_state.diff)
    show("me after", me)

elif part == "limits":
    g = Game(party=[("rockitten", 100), ("nut", 100)])
    me, other = g.player.monsters
    for m in (me, other):
        plain(m)
    show("none", me)
    me.give_tps("melee", 149)
    me.give_tps("melee", 5)
    show("149 and then 5 in one", me)
    me.give_tps("speed", 148)
    show("148 in another", me)
    g.start_wild("eaglace", 100)
    f = foe()
    plain(f)
    f.custom_stats.armour = f.custom_stats.dodge = f.custom_stats.hp = 500
    f.custom_stats.melee = f.custom_stats.ranged = f.custom_stats.speed = 500
    f.set_stats()
    f.current_hp = 1
    me.current_hp = me.hp
    finish()
    show("at 298, against a foe that is higher in all", me)
    for level in (1, 7, 29, 50, 57, 58, 99, 100):
        worth = {v: type(me.training_points)(hp=v).get_contribution(level).hp for v in (1, 2, 7, 50, 100, 149, 150)}
        print("points at level", level, worth)

elif part == "lasting":
    # Raise Melee and another taste.
    g = Game(party=[("rockitten", 50)], items={"raise_melee": 1})
    me = g.player.monsters[0]
    plain(me)
    for n, v in zip(NAMES, (10, 20, 30, 40, 50, 60), strict=True):
        me.give_tps(n, v)
    show("before", me)
    g.use_item("raise melee", on="rockitten")
    for _ in range(6):
        g.press("b" if g.dialog() is None else "a", after=20)
    show("raised", me)
    me.taste_warm, me.taste_cold = "salty", "flakey"
    me.set_stats()
    show("salty and flakey", me)
    g.set_variables({"it": me.instance_id.hex})
    g.action("change_taste", "it", "warm", "random")
    show("another warm taste", me)

elif part in ("evolve", "dojo", "trade", "daycare"):
    slug, level = ("rockat", 30) if part in ("dojo", "daycare") else ("rockitten", 23)
    g = Game(party=[(slug, level), ("nut", 23)])
    me = g.player.monsters[0]
    for n, v in zip(NAMES, (50, 40, 50, 60, 50, 50), strict=True):
        me.give_tps(n, v)
    me.custom_stats.melee = 11
    me.set_stats()
    me.current_hp = me.hp
    g.set_variables({"it": me.instance_id.hex})
    show("before", me)
    random.seed(7)  # Else a new monster draws the same numbers as the first of this game.
    if part == "evolve":
        while me.level < 24:
            me.give_experience(500)
        show("level 24", me)
        g.wait_until(lambda: g.client.current_state.name == "EvolutionState", "the question")
        g.choose("yes")
        g.step(900)
    elif part == "dojo":
        g.run_event("dojo_method it,monster")
        g.step(30)
        g.press("a", after=60)
    elif part == "trade":
        g.run_event("trading it,conileaf")
        for _ in range(12):
            g.step(60)
            if g.dialog():
                g.press("a", after=30)
    else:
        from tuxemon.entity.daycare import Daycare

        g.action("set_money", "player", 1000000)
        care = Daycare(g.player)
        print("taken in", care.add_parent(me), "money", g.state()["money"])
        care.on_steps(5000)
    show("after", me if part == "daycare" else g.player.monsters[0])

elif part == "save":
    g = Game(party=[("rockitten", 50)])
    me = g.player.monsters[0]
    for n, v in zip(NAMES, (10, 20, 30, 40, 50, 60), strict=True):
        me.give_tps(n, v)
    me.current_hp = me.hp
    show("before", me)
    state = dict(me.get_state())
    print("in the save", state["training_points"])
    g.action("save_game", 1)
    g.action("load_game", 1)
    g.step(300)
    show("loaded", g.player.monsters[0])
    none = {k: v for k, v in state.items() if k != "training_points"}
    show("a save without points", type(me).from_save(none))
    for v in (200, 100):
        show(f"a save with {v} in each", type(me).from_save({**state, "training_points": dict.fromkeys(NAMES, v)}))

elif part == "page":
    g = Game(party=[("rockitten", 50)], scale=5)
    me = g.player.monsters[0]
    for n in NAMES:
        me.give_tps(n, 50)
    show("me", me)
    g.client.push_state("MonsterInfoState", client=g.client, monster=me, source="WorldMenuState", monsters=[me])
    g.step(60)
    g.shot("page")

print("errors", g.errors)
