"""What comes after the win over Argon. See BASELINE.md.

capture.py fight YES|NO|b [level] [frames per page] [x,y]: beat Argon as a player does. Upstream's game stops there.
capture.py draw x: what they say after a draw.
capture.py watch|no|back argon|zircon|any: the scene without that fault, as the win is noted by hand. The second word is who wins."""

import signal
import sys
import traceback

from driver import Game
from timeline import follow, look

signal.alarm(118)  # SDL swallows a plain kill of a run that hangs.
mode, second = sys.argv[1], sys.argv[2]
level = int(sys.argv[3]) if len(sys.argv) > 3 else 90
ARGON, ZIRCON = "spyder_nimrod_argon", "spyder_nimrod_zircon"
g = Game(map="spyder_nimrod_middle", tile=(14, 10), party=[("rockitten", level), ("nut", level)])
g.wait_free()


def both() -> list:
    return [(n["slug"][14:], n["x"], n["y"], n["facing"]) for n in g.npcs() if n["slug"] in (ARGON, ZIRCON)]


def fighters() -> dict:
    return {n.slug: n.monsters for n in g.client.npc_manager.npcs.values() if n.slug in (ARGON, ZIRCON)}


def now() -> None:
    v, seen = g.variables(), look(g)
    print("now", g.map, {k: seen[k] for k in ("player", "tint", "states")}, {k: v.get(k) for k in ("zircon_argon", "zircon_vs_argon", "battle_last_result", "battle_last_winner", "flashback")},
          "both", both(), "money", g.state()["money"], "hp", [m["hp"] for m in g.party()])


def fight(answer: str, pace: int, at: tuple) -> None:
    """The last blow, then page by page with what is on the screen, to the question and its answer."""
    if at == (14, 9):
        g.walk_one("u")
    else:
        g.teleport(g.map, at)
        g.wait_free()
        g.talk(ARGON)
    g.step(20)
    g.read_dialogs()
    g.wait_turn()
    fighters()[ARGON][0].current_hp = 1
    was, pages = None, 0
    for _ in range(60 * 120):
        seen = look(g)
        line = (seen["states"], g.busy_events(), seen["text"])
        if line != was:
            print(f"  {g.frame:5}", *line, seen["player"][:2], both())
            was = line
        state = g.client.current_state.name
        if state == "ChoiceState":
            break
        if state == "MainCombatMenuState":
            g.choose("fight")
            menu = g.wait_menu()
            g.choose(next(o for o, on in zip(menu["options"], menu["enabled"]) if on))
        elif state in ("LevelUpSummaryState", "WaitForInputState"):
            g.step(60)
            g.press("a")
        elif g.dialog():
            g.finish_text()
            pages += 1
            if pages == 1 and level == 90 and answer == "YES":
                g.shot("fight-page")
            g.step(pace)
            g.press("a")
        g.step()
    print("menu", g.wait_menu())
    if level == 90 and answer == "YES":
        g.shot("fight-question")
    try:
        g.press("b", after=60) if answer == "b" else g.choose(answer)
        g.step(200)
        now()
    except ValueError:
        print("THE GAME STOPS:", traceback.format_exc().splitlines()[-1], "in", traceback.format_exc().splitlines()[-6].strip()[-60:])


def scene(answer: str, winner: str) -> None:
    for name, value in (("result", "won"), ("winner", "player")):  # As a win over Argon notes them.
        g.action("set_variable", f"battle_last_{name}:{value}")
    g.action("set_battle", "player", "won", ARGON)
    shots = answer == "watch" and winner == "argon"
    follow(g, "back" if shots else "")
    print("menu", g.wait_menu())
    if answer == "back":
        g.press("b", after=60)
        now()
        print(fighters())
        follow(g)
        print("menu", g.menu())
        now()
        return
    g.choose("YES" if answer == "watch" else "NO")
    follow(g)  # To the battle of the two.
    g.step(400)
    now()
    if winner == "any":
        g.shot("battle")
    print({slug: [(m.slug, m.level, m.current_hp) for m in monsters] for slug, monsters in fighters().items()})
    if winner != "any":
        for slug, monsters in fighters().items():
            for m in monsters:
                if not slug.endswith(winner):
                    m.current_hp = 1
    start, menus = g.frame, 0
    while "CombatState" in g.client.active_state_names and g.frame - start < 60 * 300:
        if g.menu() and not menus:
            menus += 1
            print("a menu for the player:", g.menu(), g.brief())
        if g.dialog():
            break
        g.step(5)
    print("the battle took", (g.frame - start) // 60, "seconds; its texts", [d["text"] for d in g.dialog_log][-6:])
    now()
    follow(g, winner if answer == "no" else "")
    g.step(120)
    now()
    if g.is_free():
        g.teleport("spyder_nimrod_top", (1, 18))
        g.wait_free()
        g.teleport("spyder_nimrod_middle", (16, 9))
        g.wait_free()
        g.step(120)
        now()


if mode == "draw":  # The two never drew here: what a draw notes is written by hand.
    g.action("set_variable", "zircon_argon:done")
    g.action("create_npc", ZIRCON, 14, 9)
    g.action("set_variable", "battle_last_result:draw")
    g.action("set_variable", "zircon_vs_argon:yes")
    follow(g, "draw")
    g.step(120)
    now()
elif mode == "fight":
    fight(second, int(sys.argv[4]) if len(sys.argv) > 4 else 30, tuple(map(int, sys.argv[5].split(","))) if len(sys.argv) > 5 else (14, 9))
else:
    scene(mode, second)
print("errors", sorted(set(g.errors)))
