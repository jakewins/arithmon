"""capture.py roll | cast <seed> <hour> | many <seed> | elsewhere | battle: Wanda's fishing rod. See BASELINE.md."""

import signal
import sys
from collections import Counter

from driver import Game

signal.alarm(560)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
seed = int(sys.argv[2]) if len(sys.argv) > 2 else 0
hour = int(sys.argv[3]) if len(sys.argv) > 3 else 12
WATER = ("spyder_flower_city", (3, 31), "down")
g = Game(map=WATER[0], tile=WATER[1], facing=WATER[2], party=[("rockitten", 40), ("nut", 40)], items={"fishing_rod": 1}, hour=hour, seed=seed)
g.wait_free()


def cast(name: str = "") -> str:
    """Use the rod from the bag and follow it to its end."""
    g.open_bag()
    if name:
        g.step(20)
        g.shot(f"{name}-bag")
    g.choose("fishing rod")
    g.step(10)
    if g.menu() is None or "USE" not in g.menu()["options"]:
        g.finish_text()
        said = g.dialog()
        for _ in range(8):
            if g.is_free():
                break
            g.press("a" if g.dialog() is not None else "b", after=20)
        return f"refused: {said}"
    mark, first = len(g.sound_log), g.frame
    g.press("a", after=1)
    states, at, most = None, [], 0
    for _ in range(60 * 20):
        g.step()
        now = sorted({s for s in g.client.active_state_names if s != "BackgroundState"})
        most = max(most, list(g.client.active_state_names).count("SinkState"))
        if now != states:
            at.append((g.frame - first, now))
            states = now
            if name and len(at) < 4:
                g.shot(f"{name}-{len(at)}")
        if g.combat() or (g.dialog() is not None and g.client.current_state.name == "DialogState" and "Menu" not in str(now) and g.frame - first > 60):
            break
    if g.combat():
        g.wait_turn()
        foe = g.combat()["enemy"]["party"][0]
        if name:
            g.shot(f"{name}-battle")
            print("states", at, "SinkStates at most", most, "sounds", [s["sound"] for s in g.sound_log[mark:]], "backdrop", g.client.environment_manager.get_active_environment().data.slug, "music", g.state()["music"])
        exp = g.party()[0]["exp"]
        result = g.play_battle()
        g.wait_free()
        g.step(30)
        return f"{foe['slug']} {foe['level']} {result} xp {g.party()[0]['exp'] - exp} frame {at[-1][0]}"
    g.finish_text()
    said = f"nothing: {g.dialog()!r} frame {g.frame - first}"
    if name:
        g.shot(f"{name}-nothing")
        print("states", at, "SinkStates at most", most, "sounds", [s["sound"] for s in g.sound_log[mark:]])
    for _ in range(8):
        if g.is_free():
            break
        g.press("a" if g.dialog() is not None else "b", after=20)
    return said


if which == "roll":
    # Upstream's own rule, 20,000 casts without the wait.
    from tuxemon.core.effects.fishing import FishingEffect
    from tuxemon.item.item import Item

    for slug in ("fishing_rod", "neptune", "poseidon"):
        rod, kinds, levels = Item.create(slug), Counter(), Counter()
        for _ in range(20000):
            effect = FishingEffect()
            effect.apply_item(g.session, rod)
            if effect._pending_encounter:
                kinds[effect._pending_encounter[0]] += 1
                levels[effect._pending_encounter[1]] += 1
        total = sum(kinds.values())
        print(slug, f"bites {total / 200:.1f}%", "levels", min(levels), "to", max(levels), "least and most often", min(levels.values()), max(levels.values()))
        print("  ", {k: f"{v / total * 100:.1f}%" for k, v in kinds.most_common()})
if which == "cast":
    print(cast(f"cast-{seed}-{hour}"))
    print("bag", g.items(), "at", g.tile, g.player.facing.value, "music", g.state()["music"])
if which == "many":
    for i in range(12):
        print(i, cast())
if which == "elsewhere":
    for what, map_name, tile, facing in (("water beside, not in front", *WATER[:2], "up"), ("grass", "spyder_route2", (10, 1), "up"), ("Route 1", "spyder_route1", (0, 4), "down"),
                                         ("Paper Town", "spyder_paper_town", (1, 13), "down"), ("City Park", "spyder_citypark", (2, 7), "down"), ("Leather Town", "spyder_leather_town", (1, 3), "down")):
        g.teleport(map_name, tile, facing)
        g.wait_free()
        print(what, map_name, tile, facing, "->", cast("refused" if what.startswith("water") else ""))
if which == "battle":
    g.start_wild("nut", 5)
    g.choose("item")
    g.step(60)
    print("in a battle, the bag:", [str(i.game_object.slug) for i in g.client.current_state.menu_items if i.game_object], g.menu(), g.dialog())
    g.shot("in-battle")
print("errors", sorted(set(g.errors)))
