"""capture.py fight <chad|brad> <times> <seed> | keys | strength: Chad and Brad fight each other. See BASELINE.md."""

import signal
import sys

from driver import Game

signal.alarm(550)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
GYM, CHAD, BRAD = "spyder_leather_gym", "spyder_leathergym_chad", "spyder_leathergym_brad"
seed = int(sys.argv[4]) if which == "fight" else 1
g = Game(map="spyder_leather_town", tile=(24, 21), facing="up", party=[("rockitten", 12)], money=500, seed=seed)
g.wait_free()
g.walk_one("u")
g.wait_until(lambda: g.map == GYM and g.is_free(), "the gym", 10)
g.step(30)


def show(what: str) -> None:
    v = g.variables()
    print(what, "| at", g.tile, "money", g.state()["money"], "party", [(m["slug"], m["level"], m["hp"], m["exp"]) for m in g.party()],
          {k: v.get(k) for k in ("chad_points", "brad_points", "chadvsbrad", "battle_last_winner", "battle_last_result")},
          "fighters", {s[18:]: [(m.slug, m.level, m.current_hp, m.hp, m.total_experience, [x.slug for x in m.status.get_statuses()] if hasattr(m.status, "get_statuses") else "")
                               for m in g.client.get_npc(s).monsters] for s in (CHAD, BRAD)}, "music", g.state()["music"])


def board(name: str = "") -> None:
    g.walk_to(6, 3)
    g.turn("up")
    g.press("a")
    print("board", g.read_dialogs(shot=name or None))
    g.wait_free()


def start(slug: str, name: str = "") -> None:
    g.talk(slug)
    print("says", g.read_dialogs(shot=name or None))
    g.wait_until(lambda: g.combat() is not None, "the fight", 20)


def fight(slug: str, name: str = "", keys: bool = False) -> None:
    """Look on. Counts the texts, and whether the player is ever asked."""
    start(slug, name)
    begun, since, asked, shots = g.frame, len(g.dialog_log), set(), 0
    while g.combat() is not None:
        g.step()
        state = g.client.current_state
        if state and state.name not in ("CombatState", "DialogState"):
            asked.add(state.name)
        if name and (g.frame - begun) % 300 == 120 and shots < 4:
            shots += 1
            g.shot(f"{name}-fight-{shots}")
        if keys and g.frame % 40 == 0:
            g.press("a" if g.frame % 80 else "b", after=0)
        if g.frame - begun > 60 * 600:
            print("  STILL GOING after 600 s", g.combat())
            show("  now")
            sys.exit()
    print("  frames", g.frame - begun, "other screens", asked, [line["text"] for line in g.dialog_log[since:]])
    g.step(90)
    g.wait_free(60)
    show("  after")


show("before")
if which == "fight":
    names = {"chad": CHAD, "brad": BRAD}
    if seed == 1:
        board("board-0")
    for turn in range(int(sys.argv[3])):
        fight(names[sys.argv[2]], sys.argv[2] if turn == 0 and seed == 1 else "")
    board("board-end" if seed == 1 else "")
    board()
    if seed == 1:
        g.walk_to(1, 9)
        g.walk_one("d")
        g.wait_until(lambda: g.map != GYM and g.is_free(), "the town", 10)
        g.step(20)
        g.press("up", hold=1)
        g.walk_one("u")
        g.wait_until(lambda: g.map == GYM and g.is_free(), "the gym", 10)
        g.step(20)
        show("in again")
        board()
if which == "keys":
    fight(CHAD, keys=True)
if which == "strength":
    from tuxemon.monster.monster import Monster  # noqa: E402  Game must set up upstream first.

    for name, level in (("boxali", 24), ("sumchon", 24), ("cardiwing", 11), ("squabbit", 12), ("puparmor", 14), ("aardorn", 10), ("eruptibus", 14), ("forturtle", 16)):
        m = Monster.spawn_base(name, level)
        print(name, level, {k: getattr(m, k) for k in ("hp", "melee", "ranged", "armour", "dodge", "speed")})
print("errors", g.errors)
