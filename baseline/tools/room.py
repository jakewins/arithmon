"""Record a small map: its picture, and what the confirm key does from each tile in each direction."""

from __future__ import annotations

from collections.abc import Iterable, Mapping
from typing import Any

from driver import DIR_NAMES, DriverError, Game, Tile, neighbor
from walkability import place, take_control


def map_picture(g: Game, name: str) -> None:
    """Save the whole map with the characters on it as <name>.png, joined from screens. Use scale 1."""
    g.client.draw()
    renderer = g.client.map_manager.current_map.renderer
    world = renderer.map_rect
    picture = g._pg.Surface(world.size)
    for y in range(0, world.height // 16 + 5, 5):
        for x in range(0, world.width // 16 + 8, 8):
            tile = min(x, world.width // 16 - 1), min(y, world.height // 16 - 1)
            g.action("camera_position", *tile)
            g.step(1)
            g.client.draw()
            screen = renderer.view_rect
            picture.blit(g.client.screen, (screen.x, screen.y))
    g.action("camera_position")
    g.step(1)
    g._pg.image.save(picture, str(g.out / f"{name}.png"))


def walkable(g: Game) -> list[Tile]:
    """The tiles that the player can walk to now, around the NPCs. Doors end the walk."""
    doors = {(t["x"], t["y"]) for t in g.teleports(active_only=True) if not t["facing"]}
    seen, queue = {g.tile}, [g.tile]
    while queue:
        at = queue.pop(0)
        if at in doors:
            continue
        for letter in g.exits(at):
            to = neighbor(at, letter)
            if to not in seen:
                seen.add(to)
                queue.append(to)
    return sorted(seen - doors, key=lambda t: (t[1], t[0]))


def send_away(g: Game, slug: str, event: str) -> None:
    """Remove an NPC and the event that would bring it back, so that it is not in the way."""
    events = g.client.map_manager.events
    events[:] = [e for e in events if e.name != event]
    g.action("remove_npc", slug)
    g.step(5)


def reset(g: Game, variables: Mapping[str, Any]) -> None:
    """Close what the last key press opened, and put the variables back."""
    take_control(g)
    for key in set(g.variables()) - set(variables):
        g.set_variables({key: None})
    g.set_variables(variables)
    g.client.event_engine.resume()


def press_everywhere(g: Game, tiles: Iterable[Tile] = ()) -> dict[str, list[str]]:
    """Press A from each walkable tile in each direction. Returns {event: ["x,y facing", ...]}.

    The player is put on each tile. A player gets there on foot, and faces an open neighbor by a short
    press of an arrow key. Keep NPCs that wander out of this: remove them first.
    """
    tiles, here = list(tiles) or walkable(g), g.tile
    before, home = g.variables(), g.map
    answers: dict[str, list[str]] = {}
    g.drawing = False
    for tile in tiles:
        for facing in DIR_NAMES.values():
            place(g, tile)
            g.face(facing)
            g.step(2)
            if g.map != home:
                raise RuntimeError(f"{tile} {facing} leads to {g.map}")
            mark = len(g.event_log)
            g.press("a", after=4)
            for name in dict.fromkeys(e["name"] for e in g.event_log[mark:]):
                answers.setdefault(name, []).append(f"{tile[0]},{tile[1]} {facing}")
            if len(g.event_log) > mark or not g.is_free():
                reset(g, before)
    place(g, here)
    g.drawing = True
    g.step(10)
    return answers


def report_presses(g: Game, tiles: Iterable[Tile] = ()) -> None:
    tiles = list(tiles) or walkable(g)
    print(f"pressed A from {len(tiles)} tiles in 4 directions:")
    for name, sides in press_everywhere(g, tiles).items():
        print(f"  {name}: {'; '.join(sides)}")


def report_doors(g: Game) -> None:
    """Step onto each open door with a real key press. Ends on the last map."""
    home, back = g.map, g.tile
    for door in g.teleports(active_only=True):
        try:
            arrived = g.go_through(door)
        except DriverError as error:
            print(f"door {(door['x'], door['y'])} not taken: {error}")
            g.step(120)  # A door that lies on the way may be taking the player along.
            g.teleport(home, back)
            g.wait_free()
            continue
        s = g.state()
        print(f"door {(door['x'], door['y'])} going {door['facing'] or 'any way'} ->", arrived,
              "facing", s["facing"], "music", s["music"], "npcs", s["npcs"])
        g.teleport(home, back)
        g.wait_free()


def report_events(g: Game) -> None:
    """Each event of the map, and whether it ran in this capture. Leaves out those of spyder.yaml."""
    from driver import UPSTREAM
    import yaml

    shared = yaml.safe_load((UPSTREAM / "mods/tuxemon/maps/spyder.yaml").read_text())["events"]
    ran = {e["name"] for e in g.event_log}
    for event in sorted(g.client.map_manager.events, key=lambda e: e.name):
        if event.name not in shared:
            print("event", event.name, (event.box.x, event.box.y), "ran" if event.name in ran else "DID NOT RUN")
