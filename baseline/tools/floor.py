"""The parts of a capture.py that every floor of a house needs: its picture, its doors, its people, its wild monsters."""

from __future__ import annotations

from collections import Counter
from collections.abc import Iterable
from typing import Any

from driver import DriverError, Game
from room import map_picture, report_doors, report_events, report_presses, send_away
from trainers import fights
from walkability import take_control


def calm(g: Game) -> None:
    """Take away the wild monsters and the sight of every trainer."""
    names = {name for fight in fights(g).values() if fight["sight"] for name in fight["events"]}
    events = g.client.map_manager.events
    events[:] = [e for e in events if e.name not in names and not any(a.type == "random_encounter" for a in e.acts)]


def picture(g: Game, name: str = "map", seconds: int = 30) -> None:
    """The whole map, who is on it, and whether anybody moves."""
    environment = g.client.environment_manager.get_active_environment()  # None until a map has set one.
    print("music", g.state()["music"], "environment", environment and environment.data.slug)
    print("ran", [e["name"] for e in g.event_log])
    for npc in g.npcs():
        print("npc", npc["slug"], (npc["x"], npc["y"]), npc["facing"])
    calm(g)
    map_picture(g, name)
    seen = set()
    for _ in range(60 * seconds):
        g.step()
        seen |= {(n["slug"], n["x"], n["y"], n["facing"]) for n in g.npcs()}
    print(f"in {seconds} seconds", len(seen), "places for", len(g.npcs()), "npcs")


def press(g: Game, tiles: Iterable[tuple[int, int]] = ()) -> None:
    """Take each door, and press A from each tile that the player can stand on, in each direction."""
    calm(g)
    report_doors(g)
    calm(g)
    report_presses(g, tiles)
    report_events(g)


def talk(g: Game, slugs: Iterable[str] = (), shots: bool = True, times: int = 2) -> None:
    """Speak to people (all of them by default), `times` times each, and print what changes. The first may be a tile "x,y" to start from."""
    home, here = g.map, g.tile
    calm(g)
    names = list(slugs)
    if names and "," in names[0]:  # Where to start from, for people in another part of the map.
        here = tuple(map(int, names.pop(0).split(",")))
    for slug in names or [n["slug"] for n in g.npcs()]:
        g.teleport(home, here)
        g.wait_free()
        calm(g)
        for turn in range(times):
            if not any(n["slug"] == slug for n in g.npcs()):
                print("  gone")
                break
            known, bag, money, mark = dict(g.variables()), g.items(), g.state()["money"], len(g.sound_log)
            try:
                g.talk(slug)
            except DriverError:
                print(slug, "out of reach from", here)
                break
            g.step(20)
            short = slug.removeprefix("spyder_")
            text = g.read_dialogs(shot=short if shots and not turn else None)
            facing = next((n["facing"] for n in g.npcs() if n["slug"] == slug), "gone")
            changed = {k: v for k, v in g.variables().items() if known.get(k) != v}
            print(slug, "from", g.tile, text, "turns", facing, *(["menu", g.menu()] if g.menu() else []))
            if (g.items(), g.state()["money"]) != (bag, money) or changed or len(g.sound_log) > mark:
                print("   bag", g.items(), "money", g.state()["money"] - money, "variables", changed, "sounds", [e["sound"] for e in g.sound_log[mark:]])
            if not g.is_free():  # A question. The capture of that event answers it.
                take_control(g)
                g.client.event_engine.resume()
                break


def grass(g: Game, path: str, steps: int = 1500, rolls: int = 40000) -> None:
    """How often the wild monsters come, on foot, and which: `path` is walked to and fro, such as "rl"."""
    manager: Any = g.client.encounter_manager
    act = next(a for e in g.client.map_manager.events for a in e.acts if a.type == "random_encounter")
    print("zone", act.parameters)
    names = {name for fight in fights(g).values() if fight["sight"] for name in fight["events"]}
    events = g.client.map_manager.events
    events[:] = [e for e in events if e.name not in names]
    real, count = manager.attempt_single_encounter, Counter()

    def counted(player: Any, total: float) -> None:
        count["tries"] += 1
        count["hits"] += real(player, total) is not None

    manager.attempt_single_encounter = counted
    g.drawing = False
    walked = sum(g.walk_one(path[i % len(path)]) for i in range(steps))
    manager.attempt_single_encounter = real
    g.drawing = True
    print("steps", walked, "tries", count["tries"], "hits", count["hits"], "steps for a monster", round(walked / max(count["hits"], 1), 1))
    manager.load_zone(act.parameters[0])
    found: Counter = Counter()
    for _ in range(rolls):
        hit = real(g.player, 100)
        if hit:
            found[hit.monster.monster, hit.level] += 1
    for slug in sorted({s for s, _ in found}):
        levels = {level: n for (s, level), n in sorted(found.items()) if s == slug}
        print(" ", slug, f"{sum(levels.values()) / found.total():.0%}", "levels", levels)


def wild(g: Game, path: str, shot: str) -> None:
    """Walk until a wild monster comes, and beat it."""
    steps = 0
    while g.combat() is None and steps < 2000:
        if g.is_free():
            g.walk_one(path[steps % len(path)])
            steps += 1
        g.step(3)
    g.wait_turn()
    print("after", steps, "steps:", [(m["slug"], m["level"]) for m in g.combat()["enemy"]["party"]])
    g.shot(shot)
    print(g.play_battle())
    g.wait_free()
    g.step(60)
    print("music", g.state()["music"])


__all__ = ["calm", "grass", "picture", "press", "send_away", "talk", "wild"]
