"""Fight the trainers of a map, and print what the player sees. Which ones there are comes from the map's events."""

from __future__ import annotations

import sys
from typing import Any

from driver import DIR_NAMES, DriverError, Game, Tile
from walkability import take_control


def fights(g: Game) -> dict[str, dict[str, Any]]:
    """{trainer: {"sight": tiles that start the fight, "talk": True if speaking starts it}}, from the events."""
    found: dict[str, dict[str, Any]] = {}
    for event in g.client.map_manager.events:
        for act in event.acts:
            if act.type != "start_battle":
                continue
            fight = found.setdefault(act.parameters[-1], {"sight": [], "talk": False, "events": []})
            fight["events"].append(event.name)
            box = event.box
            if any(c.type == "char_at" for c in event.conds):
                fight["sight"] += [(x, y) for y in range(box.y, box.y + box.height) for x in range(box.x, box.x + box.width)]
            else:
                fight["talk"] = True
    return found


def quiet(g: Game, slug: str) -> None:
    """Take away wild monsters and the other trainers' sight."""
    others = {name for who, fight in fights(g).items() if who != slug for name in fight["events"]}
    events = g.client.map_manager.events
    events[:] = [e for e in events if e.name not in others and not any(a.type == "random_encounter" for a in e.acts)]


def put(g: Game, home: str, tile: Tile, facing: str, slug: str) -> None:
    g.teleport(home, tile, facing)
    g.wait_free()
    quiet(g, slug)


def where(g: Game, slug: str) -> tuple | None:
    return next(((n["x"], n["y"], n["facing"]) for n in g.npcs() if n["slug"] == slug), None)


def sides(g: Game, tile: Tile, avoid: list[Tile]) -> list[tuple[Tile, str]]:
    """From where, and with which key, the player can step onto a tile."""
    return [(start, letter) for letter, (dx, dy) in {"u": (0, -1), "d": (0, 1), "l": (-1, 0), "r": (1, 0)}.items()
            if letter in g.exits(start := (tile[0] - dx, tile[1] - dy)) and start not in avoid
            and 0 <= start[0] < g.client.map_manager.map_size[0] and 0 <= start[1] < g.client.map_manager.map_size[1]]


def step_on(g: Game, home: str, tile: Tile, slug: str, sight: list[Tile]) -> bool:
    """Step onto a tile with a real key and wait for the trainer to speak. False if nobody does."""
    ways = sides(g, tile, sight) or sides(g, tile, [])
    if not ways:
        print(f"  no way onto {tile}")
        return False
    start, letter = ways[0]
    put(g, home, start, DIR_NAMES[letter], slug)
    if g.tile != start:
        print(f"  could not stand on {start}")
        return False
    g.key(DIR_NAMES[letter], True)
    g.wait_until(lambda: g.tile != start, "the step", 3)
    g.key(DIR_NAMES[letter], False)
    first = g.frame
    while g.dialog() is None and g.combat() is None and g.frame - first < 420:
        g.step()
    print(f"  {start} {letter} to {tile}: trainer {where(g, slug)}, player at {g.tile} {g.player.facing.value}, after {g.frame - first} frames")
    return g.dialog() is not None or g.combat() is not None


def team(g: Game, slug: str) -> list:
    g.wait_turn()
    return [(m.slug, m.level, m.hp, m.gender.value, [t.slug for t in m.moves.current_moves]) for m in g.client.get_npc(slug).monsters]


def begin(g: Game, home: str, slug: str, sight: list[Tile]) -> bool:
    if sight:
        return step_on(g, home, sight[0], slug, sight)
    quiet(g, slug)
    g.talk(slug)
    g.step(20)
    return g.dialog() is not None or g.combat() is not None


def win(g: Game, slug: str, shots: str = "") -> None:
    """Beat a trainer, speak to them again, and step on each tile of their sight again."""
    home, here, known = g.map, g.tile, dict(g.variables())
    fight = fights(g)[slug]
    sight = fight["sight"]
    print(slug, "at", where(g, slug), "sees", sight, "fights when spoken to" if fight["talk"] else "")
    for tile in sight[1:]:
        step_on(g, home, tile, slug, sight)
        g.finish_text()
        take_control(g)  # Drops the text and the fight.
        g.client.event_engine.resume()
        g.teleport(home, here)
        g.wait_free()
    if not begin(g, home, slug, sight):
        print("  no fight")
        return
    print("  says", g.read_dialogs(shot=f"{shots}-before" if shots else None))
    money = g.state()["money"]
    print("  team", team(g, slug))
    if shots:
        g.shot(f"{shots}-battle")
    print("  result", g.play_battle(120), "says", g.read_dialogs(shot=f"{shots}-after" if shots else None))
    g.wait_free()
    g.step(60)
    print("  money", g.state()["money"] - money, "bag", g.items(), "stands", where(g, slug), "music", g.state()["music"])
    print("  sets", {k: v for k, v in g.variables().items() if known.get(k) != v and not k.startswith(("battle_last", "add_monster", "party_"))})
    if where(g, slug):
        g.talk(slug)
        g.step(20)
        print("  again", g.read_dialogs(), "combat", g.combat() is not None, "bag", g.items())
        for tile in sight:
            g.teleport(home, here)
            if step_on(g, home, tile, slug, sight):
                print("  FIGHTS AGAIN", g.dialog())
                return
    print("errors", sorted(set(g.errors)))


def lose(g: Game, slug: str, wakes: tuple[str, int, int] = ("spyder_flower_center.tmx", 6, 7)) -> None:
    """Lose, and see that the player wakes elsewhere and the trainer fights again."""
    home = g.map
    sight = fights(g)[slug]["sight"]
    g.action("set_teleport_faint", "player", *wakes)
    if not begin(g, home, slug, sight):
        print("  no fight")
        return
    g.read_dialogs()
    g.wait_turn()
    for m in g.player.monsters:
        m.current_hp = 1
    money = g.state()["money"]
    try:
        print("  result", g.play_battle())
    except DriverError as error:
        print("  driver", error)
    g.wait_until(lambda: g.map != home, "another map", 60)
    g.step(200)
    print("  wakes", g.map, g.tile, "money", g.state()["money"] - money, "hp", [m["hp"] for m in g.party()], "log", [d["text"] for d in g.dialog_log][-2:])


def main_modes(g: Game, args: list[str]) -> bool:
    """`list`, `win <trainer>` and `lose <trainer>` for a capture.py. True if it was one of them."""
    if args[0] == "list":
        for slug, fight in fights(g).items():
            print(slug, "at", where(g, slug), fight)
    elif args[0] == "win":
        win(g, args[1], args[2] if len(args) > 2 else "")
    elif args[0] == "lose":
        lose(g, args[1])
    else:
        return False
    sys.stdout.flush()
    return True
