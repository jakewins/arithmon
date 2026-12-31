"""The modes that the capture.py of a map with trainers shares: `main(g, start, goal, args)`."""

from __future__ import annotations

import sys

import floor
from driver import Game, Tile
from room import report_presses
from trainers import fights, main_modes, where


def beat_all(g: Game) -> None:
    for slug in fights(g):
        g.action("set_battle", "player", "won", slug)


def shut_doors(g: Game) -> None:
    """A turn on the tile of a door leads away. For pressing A from everywhere."""
    events = g.client.map_manager.events
    events[:] = [e for e in events if not any("teleport" in a.type for a in e.acts)]


def ways(g: Game, start: Tile, goals: list[Tile]) -> None:
    """Which trainers a player can walk around, as computed from the steps that the game allows."""
    sight = {slug: fight["sight"] for slug, fight in fights(g).items()}
    for slug, tiles in sight.items():
        print(slug, "at", where(g, slug), "sees", tiles)
    for goal in goals:
        if g.tile != start:
            g.teleport(g.map, start)
            g.wait_free()
        for avoid in ([], *([slug] for slug in sight), list(sight)):
            tiles = [t for slug in avoid for t in sight[slug]]
            print(start, "to", goal, "without", avoid or "nobody", "->", g.find_path([goal], avoid=tiles))


def through(g: Game, goal: Tile, facing: str = "", frames: int = 25000) -> None:
    """By the shortest way with real keys. Whoever is met is beaten, and every text is read."""
    home, route = g.map, [g.tile]
    while g.map == home and len(route) < 150 and g.frame < frames:
        if g.combat():
            g.wait_turn()
            enemies = [(m["slug"], m["level"], m["max_hp"], m["techniques"]) for m in g.combat()["enemy"]["party"]]
            money = g.state()["money"]
            print("fight at", g.tile, enemies, g.play_battle(120), "money", g.state()["money"] - money, flush=True)
        elif g.dialog():
            print("says", g.read_dialogs(), flush=True)
        elif g.menu():
            print("asks", g.menu(), flush=True)
            break
        elif g.is_free() and g.tile == goal:
            if not facing:
                break
            g.key(facing, True)
            g.step(30)
            g.key(facing, False)
            g.step(60)
            break
        elif g.is_free():
            path = g.find_path([goal])
            if not path:
                print("no way from", g.tile, "exits", g.exits(g.tile), [(n["slug"], n["x"], n["y"]) for n in g.npcs()], flush=True)
                break
            g.walk_one(path[0])
            route.append(g.tile)
        else:
            g.step(3)
    g.step(60)
    print("route", route)
    print("arrives", g.map, g.tile, g.player.facing.value, "free", g.is_free(), "running", g.busy_events(), "money", g.state()["money"])


def main(g: Game, start: Tile, goals: list[Tile], args: list[str]) -> bool:
    """map | press [beaten] | talk [slug...] | list | win <t> | lose <t> | ways | through <goal number> [facing]. True if it was one of them."""
    mode, *rest = args
    if mode == "map":
        width, height = g.client.map_manager.map_size
        for y in range(height):
            print(f"{y:2d} " + " ".join(f"{g.exits((x, y), ignore_npcs=True) or '#':4}" for x in range(width)))
        floor.picture(g, "map", 10)
    elif mode == "press":
        if "beaten" in rest:
            beat_all(g)
            g.teleport(g.map, start)
            g.wait_free()
        floor.calm(g)
        shut_doors(g)
        report_presses(g)
    elif mode == "talk":
        floor.talk(g, rest, shots=False)
    elif mode == "ways":
        ways(g, start, goals)
    elif mode == "through":
        through(g, goals[int(rest[0])], *rest[1:2])
    elif not main_modes(g, args):
        return False
    print("errors", sorted(set(g.errors)))
    sys.stdout.flush()
    return True
