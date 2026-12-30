"""Export where the player may walk on a map, by asking upstream's own movement code.

baseline/tools/run baseline/tools/walkability.py spyder_paper_town --var firstfightdue=no --verify

Writes walkability.json (the format in .claude/skills/baseline/SKILL.md) and reach.json, which has
what depends on where the player starts. --verify also presses each direction key on each reachable
tile and compares the result.
"""

from __future__ import annotations

import argparse
import json
import re
from collections import deque
from collections.abc import Iterable, Mapping
from pathlib import Path
from typing import Any

from driver import DIR_NAMES, REPO, UPSTREAM, DriverError, Game, Tile, neighbor

MAPS = UPSTREAM / "mods/tuxemon/maps"


def arrivals(map_name: str) -> list[Tile]:
    """The tiles where teleports of the spyder campaign put the player on this map."""
    pattern = re.compile(rf"teleport player,{re.escape(map_name)}(?:\.tmx)?,(\d+),(\d+)")
    files = [*MAPS.glob("spyder*.tmx"), *MAPS.glob("spyder*.yaml")]
    return sorted({(int(x), int(y)) for f in files for x, y in pattern.findall(f.read_text())})


def moves(game: Game) -> dict[Tile, str]:
    """The steps allowed from each tile, without NPCs. Tiles with none are left out."""
    width, height = game.client.map_manager.map_size
    allowed = {
        (x, y): game.exits((x, y), ignore_npcs=True) for y in range(height) for x in range(width)
    }
    return {tile: letters for tile, letters in allowed.items() if letters}


def reachable(allowed: Mapping[Tile, str], starts: Iterable[Tile], doors: set[Tile]) -> set[Tile]:
    """Flood from the start tiles. A door ends the walk, except where the walk starts on it."""
    starts = set(starts)
    seen, queue = set(starts), deque(starts)
    while queue:
        at = queue.popleft()
        if at in doors and at not in starts:
            continue
        for letter in allowed.get(at, ""):
            to = neighbor(at, letter)
            if to not in seen:
                seen.add(to)
                queue.append(to)
    return seen


def place(game: Game, tile: Tile) -> None:
    game.player.abort_movement()
    game.player.remove_collision()
    game.player.complete_tile_entry(tile)


def quiet_tile(game: Game, starts: Iterable[Tile]) -> Tile:
    """A reachable tile that no "player is here" event covers, to stand on while the map sets up."""
    boxes = [
        event.box
        for event in game.client.map_manager.events
        if any(c.type in ("char_at", "char_moved") for c in event.conds)
    ]
    for tile in sorted(reachable(moves(game), starts, set())):
        if not any(
            b.x <= tile[0] < b.x + b.width and b.y <= tile[1] < b.y + b.height for b in boxes
        ):
            return tile
    raise DriverError(f"each reachable tile of {game.map} has an event")


def take_control(game: Game) -> None:
    """Drop what the map started by itself, such as a cutscene, so that the player can walk."""
    engine, world = game.client.event_engine, game.session.world
    engine.suspend()
    engine.running_events.clear()
    for state in list(game.client.active_states):
        if state.name not in ("WorldState", "BackgroundState"):
            game.client.state_manager.remove_state_by_name(state.name)
    world.stop_scheduled_callbacks()
    world.remove_animations_of(world.transition_manager)
    world.transition_manager.set_transition_state(False)
    game.client.teleporter.teleport_queue.clear()
    game.client.movement_manager.unlock_controls(game.player)
    game.step(5)


def walk_every_step(
    game: Game, allowed: Mapping[Tile, str], tiles: Iterable[Tile]
) -> dict[str, Any]:
    """Press each direction key on each tile, with NPCs and events off, and compare to `allowed`."""
    tiles = sorted(tiles)
    for npc in game.npcs():
        game.action("remove_npc", npc["slug"])
    take_control(game)
    game.drawing = False
    mismatches, carried, steps = [], [], 0
    for tile in tiles:
        for letter in DIR_NAMES:
            place(game, tile)
            moved = game.walk_one(letter)
            steps += moved
            if moved != (letter in allowed.get(tile, "")):
                mismatches.append({"from": key(tile), "move": letter, "walked": moved})
            elif moved and game.tile != neighbor(tile, letter):
                carried.append({"from": key(tile), "move": letter, "to": key(game.tile)})
    game.drawing = True
    game.client.event_engine.resume()
    return {
        "tiles": len(tiles),
        "steps_walked": steps,
        "mismatches": mismatches,
        "carried_further": carried,
    }


def without_facing(teleport: Mapping[str, Any]) -> dict[str, Any]:
    return {k: v for k, v in teleport.items() if k != "facing"}


def key(tile: Tile) -> str:
    return f"{tile[0]},{tile[1]}"


def export(
    game: Game, out: Path, starts: Iterable[Tile] = (), verify: bool = False
) -> dict[str, Any]:
    """Write walkability.json and reach.json for the current map. Returns the reach data.

    `verify` removes the NPCs from the running game, so make it the last thing a script does.
    """
    width, height = game.client.map_manager.map_size
    starts = sorted(set(starts) or arrivals(game.map))
    allowed = moves(game)
    active, every = game.teleports(active_only=True), game.teleports()
    # A teleport that also needs a facing lets the player stand on its tile.
    doors = {(t["x"], t["y"]) for t in active if not t["facing"]}
    npcs = [{k: npc[k] for k in ("slug", "x", "y")} for npc in game.npcs()]
    with_npcs = {tile: game.exits(tile) for tile in allowed}
    open_tiles = reachable(allowed, starts, doors)
    one_way = [
        {"from": key(at), "to": key(neighbor(at, letter))}
        for at in sorted(open_tiles)
        for letter in allowed.get(at, "")
        if {"u": "d", "d": "u", "l": "r", "r": "l"}[letter]
        not in allowed.get(neighbor(at, letter), "")
    ]

    walkability = {
        "map": game.map,
        "width": width,
        "height": height,
        "variables": game.start_variables,
        "moves": {key(tile): letters for tile, letters in allowed.items()},
        "npcs": npcs,
        "teleports": [without_facing(t) for t in active],
    }
    reach: dict[str, Any] = {
        "map": game.map,
        "variables": game.start_variables,
        "starts": [key(t) for t in starts],
        "reachable": [key(t) for t in sorted(open_tiles, key=lambda t: (t[1], t[0]))],
        "cut_off_by_npcs": [key(t) for t in sorted(open_tiles - reachable(with_npcs, starts, doors))],
        "one_way": one_way,
        "inactive_teleports": [without_facing(t) for t in every if t not in active],
    }
    if verify:
        reach["verified"] = walk_every_step(game, allowed, open_tiles)

    out.mkdir(parents=True, exist_ok=True)
    (out / "walkability.json").write_text(_compact(walkability))
    (out / "reach.json").write_text(_compact(reach))
    return reach


def _compact(data: Mapping[str, Any]) -> str:
    """JSON with one line for each top-level key, so that diffs and greps stay readable."""
    return "{\n" + ",\n".join(f"  {json.dumps(k)}: {json.dumps(v)}" for k, v in data.items()) + "\n}\n"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("map")
    parser.add_argument("--var", action="append", default=[], help="name=value; empty value unsets")
    parser.add_argument("--start", action="append", default=[], help="x,y; default: all arrivals")
    parser.add_argument("--out", type=Path, help="default: baseline/map/<map>")
    parser.add_argument("--verify", action="store_true", help="walk every step with key presses")
    args = parser.parse_args()

    variables = {k: v or None for k, _, v in (item.partition("=") for item in args.var)}
    starts = [(int(x), int(y)) for x, y in (item.split(",") for item in args.start)]
    starts = starts or arrivals(args.map)
    if not starts:
        raise DriverError(f"no teleport leads to {args.map}; give --start x,y")
    out = (args.out or REPO / "baseline/map" / args.map).resolve()

    game = Game(map=args.map, tile=starts[0], variables=variables, settle=False)
    place(game, quiet_tile(game, starts))
    game.step(30)
    if game.map != args.map:
        raise DriverError(f"an event moved the player to {game.map}; give another --start")
    busy = sorted(set(game.busy_events()))
    reach = export(game, out, starts, args.verify)
    print(f"{args.map}: {len(reach['reachable'])} reachable tiles from {reach['starts']}")
    if args.verify:
        print({k: v for k, v in reach["verified"].items() if k != "carried_further"})
    if busy:
        print("events that run without the player doing anything:", busy)
    print(f"wrote {out}/walkability.json and reach.json")
    for line in game.errors:
        print("upstream error:", line)


if __name__ == "__main__":
    main()
