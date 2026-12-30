"""capture.py day|night|press|west|talk|grass <hour>|wild <hour> <seed> <grass|desert>: Route 3. See BASELINE.md."""

import json
import signal
import sys
from collections import Counter

from driver import Game
from room import map_picture, report_doors, report_events, report_presses, send_away

signal.alarm(560)  # SDL swallows a plain kill of a run that hangs.
MAP = "spyder_route3"
TRAINERS = {"zoolander": "Make Zoolander", "qqq": "Make Rookie", "weaver": "Make Enforcer", "novak": "Novak Enforcer",
            "curie": "Create Curie", "connor": "Create Connor", "wanda": "Create Wanda", "twig": "Create Twig",
            "surat": "Create Surat", "roxby": "Create Roxby"}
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


STEPS = ("Shaft Plot Revealed", "Enforcer Talk", "Talk Twig", "Talk Wanda", "Novak Talk", "Rookie Talk")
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
        send_away(g, f"spyder_route3_{name}", event)
    reach = json.loads((g.out / "reach.json").read_text())["reachable"]
    doors = {(t["x"], t["y"]) for t in g.teleports()}
    npcs = {(n["x"], n["y"]) for n in g.npcs()}
    report_presses(g, [t for t in (tuple(map(int, r.split(","))) for r in reach) if t not in doors | npcs])
    report_events(g)
    report_doors(g)
if which == "talk":
    for name, tile, facing in (("sign-inn", (9, 4), "up"), ("boulder", (32, 8), "up"), ("miner1", (26, 36), "right"),
                               ("miner2", (36, 15), "right"), ("miner3", (34, 10), "right")):
        g.teleport(MAP, tile, facing)
        g.wait_free()
        quiet(STEPS)
        print("exits", tile, g.exits(tile))
        g.press("a")
        print(name, tile, facing, g.read_dialogs(shot=name), [n for n in g.npcs() if name in n["slug"]], "free", g.is_free())
if which == "grass":
    # Upstream's own tables, 40,000 rolls each.
    zones = [(e.box.x, e.box.y, e.box.width, e.box.height, [a.parameters for a in e.acts if a.type == "random_encounter"])
             for e in events if e.name == "encounter 3"]
    print("zones", zones)
    manager = g.client.encounter_manager
    for zone in ("spyder_route3", "spyder_route3_desert"):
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
    where = sys.argv[4]
    tile = (10, 30) if where == "grass" else (10, 14)
    g.teleport(MAP, tile, "right")
    g.wait_free()
    steps = 0
    while g.is_free() and steps < 600:
        g.walk_one("ud"[steps % 2])
        g.step(3)
        steps += 1
    g.wait_turn()
    print("after", steps, "steps:", g.combat()["enemy"]["party"][0])
    g.shot(f"wild-{where}-{'day' if hour < 18 else 'night'}")
    print(g.play_battle())
    g.wait_free()
    print("music", g.state()["music"])
if which == "west":
    # The way out to Route 4, first by beating the rookie, then the doors with the trainer behind them beaten.
    g.action("set_battle", "player", "won", "spyder_wayfarer1_victor")
    g.teleport(MAP, (2, 3), "left")
    g.wait_free()
    quiet()
    g.walk_one("l")
    print("rookie says", g.read_dialogs(), g.play_battle())
    seen = []
    for _ in range(900):
        if g.dialog() is not None and g.client.current_state.name == "DialogState":
            g.finish_text()
            g.press("a")
        g.step()
        now = next(((n["x"], n["y"], n["facing"]) for n in g.npcs() if "qqq" in n["slug"]), None)
        if not seen or seen[-1][1] != now:
            seen.append((g.frame, now))
        if now is None and g.is_free():
            break
    print("rookie leaves", seen, "music", g.state()["music"])
    for tile, facing in (((2, 2), "right"), ((2, 3), "right"), ((0, 2), "left"), ((0, 3), "left"), ((4, 4), "up")):
        side = 1 if tile[0] < 4 else 4
        g.teleport(MAP, (side, 5 if side == 4 else tile[1]), facing)
        g.wait_free()
        quiet()
        g.key(facing, True)
        g.wait_until(lambda: g.map != MAP, "the door", 10)
        g.key(facing, False)
        g.wait_free()
        g.step(30)
        print("door", tile, facing, "->", g.map, g.tile, g.player.facing.value, "wake-up place", g.player.teleport_faint, "music", g.state()["music"])
print("errors", g.errors)
