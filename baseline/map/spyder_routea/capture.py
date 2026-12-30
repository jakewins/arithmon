"""capture.py day|night|press|talk|items|grass <hour>|wild <hour> <seed>: Route A. See BASELINE.md."""

import json
import signal
import sys
from collections import Counter

from driver import Game
from room import map_picture, report_doors, report_events, report_presses, send_away

signal.alarm(560)  # SDL swallows a plain kill of a run that hangs.
MAP = "spyder_routea"
TRAINERS = {n: f"Create {n.title()}" for n in ("doris", "dagger", "koan", "lexi", "lotu", "connie", "joe", "rosy")}
which = sys.argv[1]
hour = int(sys.argv[2]) if which in ("wild", "grass") else 22 if which == "night" else 12
g = Game(map=MAP, tile=(7, 38), facing="up", hour=hour, party=[("rockitten", 40), ("nut", 40)],
         seed=int(sys.argv[3]) if which == "wild" else 0)
events = g.client.map_manager.events
g.wait_free()


def quiet(also: tuple = ()) -> None:
    """Take away the wild monsters and what a step can start."""
    kept = g.client.map_manager.events
    kept[:] = [e for e in kept if e.name != "encounter 3" and e.name not in also]


STEPS = ("Billie", "Talk Doris", "Talk Dagger", "Talk Koan", "Talk Lexi", "Talk Lotu", "Talk Connie", "Talk Joe1", "Talk Rosy")
if which in ("day", "night"):
    print("music", g.state()["music"], "npcs", g.npcs(), "ran", [e["name"] for e in g.event_log],
          "environment", g.client.environment_manager.get_active_environment().data.slug)
    quiet()
    map_picture(g, "map" if which == "day" else "map-night")
    seen = set()
    for _ in range(60 * 30):
        g.step()
        seen |= {(n["slug"], n["x"], n["y"], n["facing"]) for n in g.npcs()}
    print("in half a minute", len(seen), "places for", len(g.npcs()), "npcs")
if which == "press":
    quiet(STEPS)
    for name, event in TRAINERS.items():
        send_away(g, f"spyder_routea_{name}", event)
    reach = json.loads((g.out / "reach.json").read_text())["reachable"]
    doors = {(t["x"], t["y"]) for t in g.teleports()}
    npcs = {(n["x"], n["y"]) for n in g.npcs()}
    report_presses(g, [t for t in (tuple(map(int, r.split(","))) for r in reach) if t not in doors | npcs])
    report_events(g)
    report_doors(g)
if which == "talk":
    for m in g.player.monsters:
        m.current_hp = 5
    for name, tile, facing in (("nurse", (5, 28), "up"), ("john", (7, 15), "left"), ("jarod", (17, 13), "up"), ("tea", (14, 23), "down"),
                               ("cureall", (4, 31), "up"), ("super", (10, 7), "up")):
        g.teleport(MAP, tile, facing)
        g.wait_free()
        quiet(STEPS)
        print("exits", tile, g.exits(tile))
        mark = len(g.sound_log)
        g.press("a")
        print(name, tile, facing, g.read_dialogs(shot=name), "free", g.is_free(), "bag", g.items(), "hp", [m["hp"] for m in g.party()],
              "there", [n for n in g.npcs() if name in n["slug"]], "sounds", [e["sound"] for e in g.sound_log[mark:]])
        g.press("a")
        print("  again", g.read_dialogs(), g.items())
    g.teleport("spyder_route2", (10, 1), "up")
    g.wait_free()
    g.teleport(MAP, (7, 38), "up")
    g.step(60)
    print("after another map", [n["slug"] for n in g.npcs()], {k: v for k, v in g.variables().items() if "routea" in k})
if which == "grass":
    # Upstream's own tables, 40,000 rolls each.
    zones = [(e.box.x, e.box.y, e.box.width, e.box.height, [a.parameters for a in e.acts if a.type == "random_encounter"])
             for e in events if e.name == "encounter 3"]
    print("zones", zones)
    manager = g.client.encounter_manager
    for zone in ("spyder_routea",):
        manager.load_zone(zone)
        found: Counter = Counter()
        for _ in range(40000):
            hit = manager.attempt_single_encounter(g.player, 100)
            if hit:
                found[hit.monster.monster, hit.level] += 1
        kinds: Counter = Counter()
        for (slug, _level), number in found.items():
            kinds[slug] += number
        print(zone, "shares", {k: round(v / sum(kinds.values()) * 100, 1) for k, v in kinds.items()})
        print("  levels", {k: (min(lv for s, lv in found if s == k), max(lv for s, lv in found if s == k)) for k in kinds})
if which == "wild":
    g.teleport(MAP, (6, 24), "down")
    g.wait_free()
    steps = 0
    while g.is_free() and steps < 600:
        g.walk_one("ud"[steps % 2])
        g.step(3)
        steps += 1
    g.wait_turn()
    print("after", steps, "steps:", g.combat()["enemy"]["party"][0])
    g.shot(f"wild-{'day' if hour < 18 else 'night'}")
    print(g.play_battle())
    g.wait_free()
    print("music", g.state()["music"])
print("errors", g.errors)
