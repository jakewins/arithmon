"""capture.py teams <front|back> | nimrod | scoop | none <no-team|fainted|nobody> | draw | player: battles that the player only watches. See BASELINE.md."""

import signal
import sys

from driver import Game

signal.alarm(550)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
how = sys.argv[2] if len(sys.argv) > 2 else ""
ONE, TWO = "spyder_leathergym_chad", "spyder_leathergym_brad"
g = Game(map="spyder_downstairs", tile=(4, 5), facing="up", party=[("rockitten", 12), ("nut", 12)], money=500, items={"potion": 3}, seed=5)
g.wait_free()


def show(what: str) -> None:
    v = g.variables()
    print(what, "| money", g.state()["money"], "party", [(m["slug"], m["level"], m["hp"], m["exp"]) for m in g.party()], "items", g.items(),
          {k: x for k, x in v.items() if k.startswith(("battle_", "went_on"))}, "music", g.state()["music"], "free", g.is_free(),
          "seen", sorted(g.player.tuxepedia.get_monsters()))


def people(teams: dict) -> None:
    for i, (slug, team) in enumerate(teams.items()):
        if slug != "player":
            g.action("create_npc", slug, 2 + i * 3, 3)
        for name, level, *factors in team:
            g.action("add_monster", name, level, slug, *factors)


def run(first: str, second: str, name: str = "", before=None) -> None:
    show("before")
    g.sound_log.clear()
    g.run_event("set_environment interior", f"start_battle {first},{second}", "set_variable went_on:yes")
    for _ in range(300):
        g.step()
        if g.combat():
            break
    if not g.combat():
        g.step(60)
        return show("NO BATTLE")
    if before:
        before()
    begun, since, screens, shots, team = g.frame, len(g.dialog_log), set(), 0, None
    while g.combat():
        g.step()
        state = g.client.current_state
        if state and state.name not in ("CombatState", "DialogState"):
            screens.add(state.name)
        now = g.combat()
        active = now and "player" in now and "enemy" in now and (now["player"]["slug"], now["player"]["active"], now["enemy"]["slug"], now["enemy"]["active"])
        if active and active != team:
            print("  frame", g.frame - begun, "bottom", active[:2], "top", active[2:])
            team = active
            if name and shots < 6:
                shots += 1
                g.step(100)
                g.shot(f"{name}-{shots}")
        if state and state.name == "MainCombatMenuState":
            print("  THE PLAYER IS ASKED", g.menu())
            break
        if g.frame - begun > 60 * 500:
            print("  STILL GOING")
            break
    print("  seconds", round((g.frame - begun) / 60), "screens", screens, [line["text"] for line in g.dialog_log[since:]])
    print("  music and sounds", [s["sound"] for s in g.sound_log if "music" in s["sound"] or "vict" in s["sound"]])
    if g.combat() is None:
        g.step(90)
        g.wait_free(60)
        for slug in (first, second):
            npc = g.client.get_npc(slug)
            print("  ", slug, [(m.slug, m.level, m.current_hp, m.total_experience) for m in npc.monsters])
        show("after")


TEAMS = {ONE: [("aardorn", 10), ("cataspike", 8)], TWO: [("squabbit", 10), ("foofle", 8)]}
if which == "teams":
    people(TEAMS)
    run(*((ONE, TWO) if how == "front" else (TWO, ONE)), f"teams-{how}")
if which == "nimrod":
    people({"spyder_nimrod_zircon": [("dark_robo", 25, 5, 10)], "spyder_nimrod_argon": [("chrome_robo", 25, 5, 10)]})
    run("spyder_nimrod_zircon", "spyder_nimrod_argon", "nimrod")
if which == "scoop":
    people({"spyder_scoop_reese": [("rockat", 35, 5, 10)],
            "spyder_scoop_arachne": [("cardiwing", 35, 5, 10), ("spighter", 35, 5, 10), ("abesnaki", 35, 5, 10)]})
    run("spyder_scoop_reese", "spyder_scoop_arachne", "scoop")
if which == "none":
    people({ONE: TEAMS[ONE], TWO: [] if how == "no-team" else TEAMS[TWO]} if how != "nobody" else {ONE: TEAMS[ONE]})
    if how == "fainted":
        for m in g.client.get_npc(TWO).monsters:
            m.current_hp = 0
    run(ONE, TWO)
if which == "player":
    people(TEAMS)
    run(ONE, "player")
if which == "draw":
    people({ONE: [("aardorn", 10)], TWO: [("squabbit", 10)]})

    def poison() -> None:
        """Each has 1 HP left, is poisoned and hits nothing: both faint at the end of the turn."""
        from tuxemon.status.status import Status  # noqa: PLC0415  Game must set up upstream first.

        for slug in (ONE, TWO):
            for m in g.client.get_npc(slug).monsters:
                m.status.apply_status(g.session, Status.create("poison", m))
                m.current_hp = 1
                for t in m.moves.current_moves:
                    t.accuracy = 0.0

    try:
        run(ONE, TWO, "draw", poison)
    except ValueError as error:
        print("  THE GAME STOPS:", error, [line["text"] for line in g.dialog_log][-5:])
        g.shot("draw-end")
print("errors", g.errors)
