"""capture.py day|night|talk|ledges|nurse|grass <hour>|wild <hour> <seed>: the City Park. See BASELINE.md."""

import json
import sys
from collections import Counter

from driver import Game
from room import map_picture, report_doors, report_events, report_presses, send_away

which = sys.argv[1]
hour = int(sys.argv[2]) if which in ("wild", "grass") else 22 if which == "night" else 12
g = Game(map="spyder_citypark", tile=(10, 32), hour=hour, party=[("rockitten", 40), ("nut", 40)],
         seed=int(sys.argv[3]) if which == "wild" else 0)
events = g.client.map_manager.events
FACING = {"l": "left", "r": "right", "u": "up", "d": "down"}


def no_grass() -> None:
    kept = g.client.map_manager.events
    kept[:] = [e for e in kept if "encounter" not in e.name]


def at(tile: tuple[int, int], facing: str) -> None:
    g.teleport("spyder_citypark", tile, facing)
    g.wait_free()
    no_grass()


if which in ("day", "night"):
    print("music", g.state()["music"], "npcs", g.npcs(), "ran", [e["name"] for e in g.event_log])
    no_grass()
    map_picture(g, "map" if which == "day" else "map-night")
if which == "day":
    for name in ("Frances", "Bobette", "Edith"):
        send_away(g, f"spyder_citypark_{name.lower()}", f"Create {name}")
    for slug, event in (("potion1", 1), ("potion2", 2), ("restoration", 3), ("cd1", 4), ("cd2", 5)):
        send_away(g, f"spyder_citypark_{slug}", f"Create Box{event}")
    kept = g.client.map_manager.events
    kept[:] = [e for e in kept if e.name != "Talk Bobette"]
    report_presses(g)
    report_doors(g)
if which == "talk":
    for name, tile, facing in (
        ("sign-maniac", (32, 4), "up"), ("sign-leather", (1, 11), "down"), ("sign-leather-side", (2, 12), "left"),
        ("mack", (8, 37), "up"), ("mack-side", (7, 36), "right"), ("magdalene", (9, 37), "up"),
        ("prue", (29, 12), "up"), ("florist", (9, 22), "up"), ("florist-side", (8, 21), "right"),
    ):
        at(tile, facing)
        g.press("a")
        print(name, tile, facing, g.read_dialogs(shot=name), [n for n in g.npcs() if name.split("-")[0] in n["slug"]],
              "free", g.is_free(), "states", [s.name for s in g.client.active_states])
if which == "ledges":
    for tile, step in (((10, 4), "d"), ((36, 4), "d"), ((19, 16), "l"), ((22, 16), "l"), ((25, 16), "l"), ((28, 16), "l"),
                       ((10, 6), "u"), ((17, 16), "r"), ((20, 16), "r"), ((23, 16), "r"), ((26, 16), "r")):
        at(tile, FACING[step])
        g.walk_one(step)
        g.step(40)
        print("from", tile, step, "->", g.tile, "back", "".join(g.exits(g.tile)))
if which == "nurse":
    for tile, facing in (((8, 30), "down"), ((7, 31), "right"), ((9, 31), "left"), ((8, 32), "up")):
        at(tile, facing)
        g.player.monsters[0].current_hp = 1
        g.player.monsters[1].current_hp = 0
        g.press("a")
        mark = len(g.sound_log)
        print(tile, facing, g.read_dialogs(shot="nurse" if tile == (8, 32) else None), "money", g.state()["money"],
              [(m["slug"], m["hp"], m["max_hp"]) for m in g.party()], "sounds", g.sound_log[mark:], "free", g.is_free())
    g.set_variables({"teleport_faint": None})
    print("variables", g.variables())
if which == "grass":
    # Each tile that can be stepped on: does the step roll for a monster? Then upstream's own table, 40,000 rolls.
    from tuxemon.encounter import Encounter
    from walkability import place

    zones = [e.box for e in events if "encounter" in e.name]
    inside = {(x, y) for b in zones for x in range(b.x, b.x + b.width) for y in range(b.y, b.y + b.height)}
    events[:] = [e for e in events if e.name != "Talk Bobette"]
    once, rolls = Encounter.get_single_encounter, []

    def recorded(self, character, total_prob):
        rolls.append(total_prob)

    Encounter.get_single_encounter = recorded
    g.drawing = False
    rolled, quiet, chances = set(), set(), set()
    reach = {tuple(map(int, t.split(","))) for t in json.loads((g.out / "reach.json").read_text())["reachable"]}
    doors = {(t["x"], t["y"]) for t in g.teleports()}
    for y in range(40):
        for x in range(40):
            for letter, before in (("u", (x, y + 1)), ("d", (x, y - 1)), ("l", (x + 1, y)), ("r", (x - 1, y))):
                if (x, y) in doors or before in doors or letter not in g.exits(before):
                    continue
                if before not in reach:
                    continue
                place(g, before)
                g.step(5)
                rolls.clear()
                g.walk_one(letter)
                g.step(2)
                if g.tile == (x, y):
                    chances.update(rolls)
                    (rolled if rolls else quiet).add((x, y))
                    break
    print("zones", len(zones), "tiles that roll", len(rolled), "chance", chances, "outside the zones", sorted(rolled - inside),
          "in a zone but quiet", sorted(quiet & inside), "nobody can step there", sorted(inside - rolled - quiet))
    print("zones without a roll", [b for b in zones if not any((x, y) in rolled for x in range(b.x, b.x + b.width) for y in range(b.y, b.y + b.height))])
    Encounter.get_single_encounter = once
    found: Counter = Counter()
    manager = g.client.encounter_manager
    manager.load_zone("spyder_citypark")
    for _ in range(40000):
        hit = manager.attempt_single_encounter(g.player, 100)
        if hit:
            found[hit.monster.monster, hit.level] += 1
    kinds: Counter = Counter()
    for (slug, _level), number in found.items():
        kinds[slug] += number
    print("shares", {k: round(v / sum(kinds.values()) * 100, 1) for k, v in kinds.items()})
    print("levels", sorted(found.items()))
if which == "wild":
    g.teleport("spyder_citypark", (20, 20), "right")
    g.wait_free()
    steps = 0
    while g.is_free():
        g.walk_one("rl"[steps % 2])
        g.step(3)
        steps += 1
    g.wait_turn()
    foe = g.combat()["enemy"]["party"][0]
    print("after", steps, "steps:", foe)
    g.shot("wild-day" if hour < 18 else "wild-night")
    print(g.play_battle())
report_events(g)
print("errors", g.errors)
