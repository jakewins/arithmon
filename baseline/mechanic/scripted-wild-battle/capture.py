"""capture.py <drokoro|volcoli|kernel|lapinou> <win|catch|run|lose|fainted> | factor <1|3|none> <money> | options | dice | gardener

Wild battles that an event starts, the two dice actions and the cooldown. See BASELINE.md.
"""

import signal
import sys
from collections import Counter
from datetime import timedelta

from driver import DriverError, Game, neighbor
from timeline import follow

signal.alarm(300)  # SDL swallows a plain kill of a run that hangs.
what = sys.argv[1]
how = sys.argv[2] if len(sys.argv) > 2 else ""
PLACES = {
    "drokoro": ("spyder_dragonscave", (13, 5), "up", {}),
    "volcoli": ("spyder_dryadsgrove", None, "up", {}),
    "kernel": ("spyder_datacenter", (7, 4), "up", {"kernelquest": "yes"}),
    "lapinou": ("spyder_scoop4", (4, 4), "left", {}),
}
WATCHED = ("dragonscavedrokoro", "dryadsgrovevolcoli", "kernelquest", "scooplapinoua")


def show(g: Game, when: str) -> None:
    v = g.variables()
    print(when, "| at", g.map, g.tile, "party", [(m["slug"], m["level"], m["hp"], m["exp"]) for m in g.party()],
          "money", g.state()["money"], "balls", g.items().get("tuxeball"), "npcs", [n["slug"] for n in g.npcs()],
          "variables", {k: v.get(k) for k in WATCHED if v.get(k)},
          {k: x for k, x in v.items() if k.startswith("battle_last")}, "music", g.state()["music"])


def enemy(g: Game):
    return g.client.combat_session.players[1].monsters[0]


def begin(g: Game) -> None:
    """Talk or press A until the battle asks for the first move."""
    if what == "lapinou":
        g.talk("spyder_scoop_lapinoua")
    else:
        g.press("a")
    print(" says", g.read_dialogs(shot=what if how == "win" else None))
    g.wait_turn()


def scene() -> None:
    place, tile, facing, variables = PLACES[what]
    level = 5 if how == "lose" else 80
    g = Game(map=place, tile=tile or (20, 20), facing=facing, party=[("rockitten", level), ("nut", 30)], money=500,
             items={"tuxeball": 60}, variables=variables, seed=4)
    if tile is None:
        sides = [(neighbor((x, y), s), t) for x in (6, 7) for y in (18, 19)
                 for s, t in (("u", "down"), ("d", "up"), ("l", "right"), ("r", "left"))]
        tile, facing = next((t, f) for t, f in sides if g.exits(t) and not (t[0] in (6, 7) and t[1] in (18, 19)))
        g.teleport(place, tile, facing)
        print("stands at", tile, facing, "of", [s for s in sides if g.exits(s[0])])
    g.wait_free()
    g.action("set_teleport_faint", "player", "spyder_cotton_cafe.tmx", 1, 10)
    if how == "fainted":
        for monster in g.player.monsters:
            monster.current_hp = 0
    show(g, "before")
    mark = len(g.event_log)
    if how == "fainted":
        g.press("a")
        print(" says", g.read_dialogs())
        g.step(120)
        show(g, "after")
        return print("errors", g.errors)
    begin(g)
    foe = enemy(g)
    print("foe", foe.slug, foe.level, "hp", foe.current_hp, "exp", foe.total_experience, "factor",
          foe.experience_handler.experience_modifier, "money factor", foe.money_modifier, "gender", foe.gender.value,
          "taste", foe.taste_cold, foe.taste_warm, "name of the opponent", g.client.combat_session.players[1].slug,
          "menu", g.menu(), "environment", g.client.environment_manager.get_active_environment().data.slug)
    if how == "win":
        g.shot(f"{what}-battle")
    since = len(g.dialog_log)
    if how == "win":
        foe.current_hp = 1
        print("result", g.play_battle())
    if how == "catch":
        foe.current_hp, foe.catch_rate = 1, 100.0
        for _ in range(60):
            if not g.use_item("tuxeball"):
                break
    if how == "run":
        for _ in range(30):
            g.choose("run")
            if not g.wait_turn():
                break
    if how == "lose":
        for monster in g.player.monsters:
            monster.current_hp = 1
        foe.current_hp = foe.hp
        print("result", g.play_battle())
    print("texts", [line["text"] for line in g.dialog_log[since:] if "What will" not in line["text"]])
    follow(g)
    g.step(240)
    g.wait_free(60)
    show(g, "after")
    if how in ("win", "run"):
        g.shot(f"{what}-after-{how}")
    print("events", [e["name"] for e in g.event_log[mark:]])
    if how != "lose":
        g.face(facing)
        g.press("a", after=20)
        print("A again:", g.dialog(), "free", g.is_free(), "states", [s.name for s in g.client.active_states][:2])
    print("errors", g.errors)


def factor() -> None:
    """The same monster with another experience and money factor."""
    exp, money = ("" if how == "none" else how), ("" if sys.argv[3] == "none" else sys.argv[3])
    g = Game(map="spyder_downstairs", tile=(4, 5), party=[("rockitten", 30)], money=500)
    g.run_event("set_environment grass", f"wild_encounter aardorn,20,{exp},{money}".rstrip(","))
    g.wait_turn()
    foe = enemy(g)
    print("factor", foe.experience_handler.experience_modifier, "money factor", foe.money_modifier, "exp of the foe", foe.total_experience)
    foe.current_hp = 1
    since = len(g.dialog_log)
    g.play_battle()
    g.wait_free()
    print([line["text"] for line in g.dialog_log[since:] if "What will" not in line["text"]], "money", g.state()["money"])
    print("errors", g.errors)


def options() -> None:
    """Background, flash color and held item: one battle, which looks at all three."""
    g = Game(map="spyder_downstairs", tile=(4, 5), party=[("rockitten", 30)], scale=1)
    g.run_event("set_environment grass", "wild_encounter aardorn,20,3,,cave,255:0:0,feather" if how == "item"
                else "wild_encounter aardorn,20,3,,cave,255:0:0")
    colors = Counter()
    for _ in range(40):
        g.step()
        state = g.client.current_state
        if state and state.name == "FlashTransition":
            colors[str(getattr(state, "color", vars(state)))[:80]] += 1
            if sum(colors.values()) == 8:
                g.client.draw()
                g.shot("flash")
    print("flash", dict(colors))
    try:
        g.wait_turn(20)
        held = enemy(g).item_handler.held_item
        print("held", held and held.slug, "active environment", g.client.environment_manager.get_active_environment().data.slug)
        g.shot("environment")
    except DriverError as error:
        print("no battle:", str(error)[:200])
    print("errors", g.errors)


def dice() -> None:
    g = Game(map="spyder_downstairs", tile=(4, 5))
    for low, high in ((1, 10), (3, 3), (0, 1), (-1, 1)):
        rolls = Counter()
        for _ in range(10000):
            g.action("random_integer", "die", low, high)
            rolls[g.variables()["die"]] += 1
        print("random_integer", low, high, sorted(rolls.items()), "type", type(g.variables()["die"]).__name__)
    g.set_variables({"die": None})
    g.action("random_integer", "die", 5, 1)
    print("random_integer 5 1 ->", g.variables().get("die"))
    for values in ("a:b:c:d", "a:a:b", "a=1:b=3", "a=x:b", "a=2:b", "a"):
        rolls = Counter()
        for _ in range(10000):
            g.action("set_random_variable", "pick", values)
            rolls[g.variables()["pick"]] += 1
        print("set_random_variable", values, sorted(rolls.items()))
    print("errors", g.errors)


def gardener() -> None:
    """Eliane in Candy Town: a present each day."""
    g = Game(map="spyder_candy_town", tile=(4, 1), facing="right", items={}, hour=12)
    g.wait_free()

    def visit(when: str) -> None:
        g.teleport("spyder_candy_town", (4, 1), "right")
        g.wait_free()
        v = g.variables()
        bag = g.items()
        print(when, g.now.isoformat(), "before:", v.get("elianeflower"))
        g.press("a")
        print("  says", g.read_dialogs(shot="gardener" if when == "first" else None), "menu", g.menu())
        g.step(30)
        g.wait_free()
        v = g.variables()
        print("  got", {k: n - bag.get(k, 0) for k, n in g.items().items() if n != bag.get(k, 0)},
              {k: v.get(k) for k in ("elianeflower", "elianeoutput", "luckgiveegg")})

    visit("first")
    visit("at once again")
    g.set_time(23, 58)
    visit("the same day, 23:58")
    for days, hour in ((1, 0), (1, 12), (2, 12), (9, 12)):
        g.set_time(hour, 1)
        g._start += timedelta(days=days)
        visit(f"day {days}, {hour}:01")
    # What is meant to happen: the wait is taken away in the very frame of the key press.
    for _ in range(6):
        g.key("a", True)
        g.set_variables({"elianeflower": None})
        g.step(2)
        g.key("a", False)
        bag = g.items()
        print("forced", g.read_dialogs(shot="gardener-forced"), g.menu(),
              {k: n - bag.get(k, 0) for k, n in g.items().items() if n != bag.get(k, 0)},
              {k: g.variables().get(k) for k in ("elianeflower", "elianeoutput", "luckgiveegg")})
        g.wait_free()
    print("errors", g.errors)


{"factor": factor, "options": options, "dice": dice, "gardener": gardener}.get(what, scene)()
