"""capture.py rule | caught <seed> | biting <seed> | harm | cures | shelter | saved: the spyderbite. See BASELINE.md."""

import signal
import sys
from collections import Counter

from driver import Game

signal.alarm(560)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
seed = int(sys.argv[2]) if len(sys.argv) > 2 else 0
SICK = "spyderbite"
g = Game(map="spyder_downstairs", tile=(4, 5), facing="up", party=[("rockitten", 14), ("nut", 14)], items={"potion": 3}, seed=seed)
g.wait_free()
ours = g.player.monsters


def ill(monster) -> dict:
    return {k: v.value for k, v in monster.plague.current_plagues.items()}


def facts(monster) -> tuple:
    return tuple(getattr(monster, k) for k in ("hp", "current_hp", "armour", "dodge", "melee", "ranged", "speed", "total_experience")) + (
        [s.slug for s in [monster.status.current_status] if s],)


if which == "rule":
    # Upstream's own bite, 5,000 times on a new monster of each kind.
    from tuxemon.monster.monster import Monster
    from tuxemon.technique.technique import Technique

    bite = Technique.create(SICK)
    ours[0].plague.infect(SICK)
    for slug in ("rockitten", "nut", "elofly", "cairfrey", "botbot", "squabbit"):
        target = Monster.spawn_base(slug, 14)
        done = 0
        for _ in range(5000):
            target.plague.clear_plagues()
            done += bite.use(g.session, ours[0], target).success
        print(slug, f"infected {done} of 5000 = {done / 50:.1f}%")
    for state in ("infected", "inoculated", "recovered"):
        target.plague.clear_plagues()
        from tuxemon.db import PlagueType

        target.plague._plagues[SICK] = PlagueType(state)
        results = Counter()
        for _ in range(1000):
            r = bite.use(g.session, ours[0], target)
            results[r.success, tuple(r.extras)] += 1
        print("a target that is", state, dict(results), "stays", ill(target))
if which in ("caught", "biting"):
    # A real battle, both healed before each turn. One side is infected, the other is made healthy again after it caught it.
    g.start_wild("nut", 14)
    foe = g.client.combat_session.players[1].monsters[0]
    sick, well = (foe, ours[0]) if which == "caught" else (ours[0], foe)
    sick.plague.infect(SICK)
    turns, bites, texts = 0, 0, Counter()
    while turns < 60:
        for m in (foe, ours[0]):
            m.current_hp = m.hp
            m.status.clear_status(g.session) if m.status.current_status else None
        since = len(g.dialog_log)
        assert g.use_technique()
        turns += 1
        lines = [d["text"] for d in g.dialog_log[since:]]
        if ill(well):
            bites += 1
            if bites == 1:
                print("the turn it was passed on:", lines)
                since = len(g.dialog_log)
                g.use_technique()
                print("the next turn:", [d["text"] for d in g.dialog_log[since:]])
                g.shot(f"{which}-next")
            well.plague.clear_plagues()
        elif turns == 1:
            print("an ordinary turn:", lines)
            g.shot(f"{which}-ordinary")
        texts.update(part for line in lines for part in line.split("\n") if "Ah" in part or "sniff" in part or "wiped" in part or "sneez" in part)
    print("turns", turns, "passed on", bites, dict(texts), "the sick one is still", ill(sick), "HP lost to the illness: see harm")
if which == "harm":
    before = [facts(m) for m in ours]
    g.action("char_plague", SICK, "infected")
    print("infected", [ill(m) for m in ours], "facts the same", before == [facts(m) for m in ours])
    g.shot("world")
    g.teleport("spyder_paper_town", (20, 13), "down")
    g.wait_free()
    walked = 0
    while walked < 400:
        walked += g.tile != (g.walk_one("lr"[walked % 2]), g.tile)[1] or 1
    print("after", walked, "steps:", [ill(m) for m in ours], "facts the same", before == [facts(m) for m in ours])
    g.set_time(23, 0)
    g.step(600)
    print("at night", [ill(m) for m in ours], before == [facts(m) for m in ours])
    g.press("menu")
    g.step(20)
    print("menu", g.menu())
    g.choose("tuxemon")
    g.step(30)
    g.shot("party")
    g.press("a", after=30)
    print("on one", g.menu())
    g.choose("info")
    g.step(40)
    g.shot("info-infected")
    for m in ours:
        m.plague.clear_plagues()
    g.press("b", after=30)
    print("back at", g.menu() and g.menu()["state"])
if which == "cures":
    g.action("char_plague", SICK, "infected")
    ours[0].current_hp = 1
    g.use_item("potion", on="rockitten")
    print("potion:", g.read_dialogs(), ill(ours[0]), ours[0].current_hp)
    while not g.is_free():
        g.press("b", after=20)
    g.run_event("set_monster_health", "set_monster_status")
    print("healed as by a nurse:", [ill(m) for m in ours])
    g.start_wild("nut", 3)
    g.play_battle()
    print("after a battle that was won:", [ill(m) for m in ours])
    g.wait_free()
if which == "shelter":
    g.action("char_plague", SICK, "infected")
    ours[1].plague.clear_plagues()
    g.run_event("access_pc player")
    g.step(30)
    print("pc", g.menu())
    g.choose("drop off tuxemon")
    g.step(30)
    print("boxes or party", g.menu())
    g.press("a", after=60)
    if g.dialog() is None:
        g.press("a", after=60)
    print("the infected Rockitten:", g.dialog(), g.menu())
    g.shot("shelter")
    for _ in range(3):
        g.press("a", after=40)
    print("party", [(m.slug, ill(m)) for m in g.player.monsters], {k: len(v) for k, v in g.player.monster_boxes.monster_boxes.items()})
if which == "saved":
    g.action("char_plague", SICK, "infected")
    ours[1].plague.inoculate(SICK)
    g.action("save_game", 1)
    g.action("load_game", 1)
    g.step(120)
    print("after a load:", [(m.slug, ill(m)) for m in g.session.player.monsters])
print("errors", sorted(set(g.errors)))
