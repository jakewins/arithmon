"""Watch upstream change maps, then ask it what each map says about itself.

One Game per process: capture.py [door|second|missing|types|edges]
"""

import sys

from driver import Game

part = sys.argv[1] if len(sys.argv) > 1 else "door"


ENVIRONMENTS = ["grass", "interior", "forest", "plain", "cave"]


def brightness(g):
    """Mean of the screen, 0 to 255."""
    import pygame

    g.client.draw()
    return round(sum(pygame.transform.average_color(g.client.screen)[:3]) / 3)


def watch(g, frames, held=None):
    """Print each frame on which something changes, counted from the start of the watch."""
    last = None
    was_black = False
    start = g.frame
    for _ in range(frames):
        g.step()
        now = (g.map, g.tile, g.player.facing.value, g.is_free(), tuple(g.client.active_state_names))
        light = brightness(g)
        if now != last or (light == 0) != was_black:
            print(f"frame {g.frame - start}", *now, "brightness", light)
            last, was_black = now, light == 0


def condition(g, line):
    """The answer of one condition, written as in a map file."""
    from tuxemon.db import BoundingBox
    from tuxemon.event.eventparser import EventParser

    event = EventParser().create_event_object(
        {"conditions": [line], "actions": []}, "probe", BoundingBox(x=0, y=0, width=1, height=1)
    )
    return g.client.evaluator.evaluate(event.conds[0])


if part == "door":
    # The mart of Paper Town, by a held key, and out again.
    g = Game(map="spyder_paper_town", tile=(20, 13))
    door = next(t for t in g.teleports() if t["to_map"] == "spyder_paper_scoop")
    print("door", door)
    g.teleport("spyder_paper_town", (door["x"], door["y"] + 1), "up")
    print("before", g.brief(), "brightness", brightness(g))
    g.shot("door-1-before")
    g.key("up", True)
    watch(g, 24)
    g.key("up", False)
    watch(g, 200)
    g.shot("door-3-inside")
    print("after", g.brief(), "brightness", brightness(g))

elif part == "second":
    # A second teleport asked for while the first one fades.
    g = Game(map="spyder_paper_town", tile=(20, 13))
    g.run_event(
        "transition_teleport player,spyder_paper_scoop.tmx,4,8,0.3",
        "transition_teleport player,spyder_downstairs.tmx,4,4,0.3",
        "set_variable went_on:yes",
    )
    g.step(2)
    print("two frames later", g.map, "went_on =", g.variables().get("went_on"))
    g.step(120)
    print("two seconds later", g.brief())

elif part == "missing":
    g = Game(map="spyder_paper_town", tile=(20, 13))
    g.run_event("transition_teleport player,spyder_no_such_map.tmx,4,4,0.3")
    try:
        g.step(120)
        print("no exception", g.brief(), "free", g.is_free(), "brightness", brightness(g))
    except Exception as error:
        print("the main loop stopped:", type(error).__name__, error)
    print("errors", g.errors)
    g.shot("missing-map")
    for key in ("left", "down"):
        g.press(key, hold=30)
        print("after holding", key, g.tile)

elif part == "types":
    g = Game(map="spyder_paper_town", tile=(20, 13))
    maps = {
        "spyder_paper_town": (20, 13),
        "spyder_route1": (20, 10),
        "spyder_paper_scoop": (4, 8),
        "spyder_healing_center": (4, 8),
        "spyder_downstairs": (4, 4),
        "spyder_omnichannel1": (7, 12),
    }
    for name, tile in maps.items():
        g.teleport(name, tile)
        manager = g.client.map_manager
        kinds = ["town", "route", "shop", "clinic", "dungeon", "notype", "town:shop", "all"]
        print(
            name,
            "slug", manager.map_slug,
            "size", manager.map_size,
            "type", manager.map_type.name,
            "location_type holds for", [k for k in kinds if condition(g, f"is location_type {k}")],
            "location_inside", condition(g, "is location_inside"),
            "north/south/east/west",
            [manager.map_north, manager.map_south, manager.map_east, manager.map_west],
            "environment_is", [e for e in ENVIRONMENTS if condition(g, f"is environment_is {e}")],
        )

elif part == "edges":
    # A tile that the map does not have.
    g = Game(map="spyder_paper_town", tile=(20, 13))
    g.run_event("transition_teleport player,spyder_paper_scoop.tmx,99,99,0.3")
    try:
        g.step(120)
        print("no exception", g.brief())
    except Exception as error:
        print("the main loop stopped:", type(error).__name__, error)
