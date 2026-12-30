"""capture.py each|clock|trainer|kept|evening|none: which picture is behind a battle. See BASELINE.md."""

import sys

from driver import DriverError, Game

ENVIRONMENTS = ("grass", "night_grass", "sand", "night_sand", "ocean", "night_ocean", "cave", "interior")
R1, R2 = "spyder_route1", "spyder_route2"


def new(where: str = R1, tile: tuple[int, int] = (20, 18), **kw) -> Game:
    return Game(map=where, tile=tile, party=[("rockitten", 30)], **kw)


def env() -> str | None:
    active = g.client.environment_manager.get_active_environment()
    return active and active.data.slug


def show(name: str) -> None:
    g.wait_turn()
    graphics = g.client.environment_manager.get_active_environment().get_battle_graphics()
    print(name, "environment", env(), "background", graphics.background, "island", graphics.island_sheet,
          "music", g.state()["music"], "tint", g.client.map_renderer.layer_color)
    g.shot(name)


scene = sys.argv[1]
if scene == "each":
    # A map without an environment of its own. On Route 1 the map's event sets grass again before the battle opens.
    g = new("spyder_downstairs", (4, 5))
    slug = sys.argv[2]
    g.start_wild("grintot", 5, slug)
    show(slug)
elif scene == "clock":
    # A battle from the grass of Route 1, by walking, at the hour given.
    hour = int(sys.argv[2])
    g = new(R1, (10, 11), hour=hour, seed=3)
    for _ in range(40):
        for step in "lr":
            if g.combat() is None and g.is_free():
                try:
                    g.walk_one(step)
                except DriverError:
                    pass
            for _ in range(30):
                g.step()
        if g.combat():
            break
    print("hour", hour, "at", g.tile)
    show(f"route1-{hour}")
elif scene == "trainer":
    g = new(R2, (6, 7), hour=int(sys.argv[2]))
    g.walk_one("l")
    while g.combat() is None:
        g.read_dialogs() if g.dialog() is not None else g.step()
    show(f"roddick-{sys.argv[2]}")
elif scene == "kept":
    # The clock passes 20:00 during a battle; then maps without an environment of their own.
    g = new(hour=19)
    g.set_time(19, 59)
    g.run_event("wild_encounter grintot,5")
    g.wait_turn()
    g.step(3700)
    print("20:00 has passed in battle:", env())
    g.shot("night-falls")
    g.play_battle()
    g.wait_free()
    g.step(5)
    print("after the battle:", env())
    for where, tile in (("spyder_cotton_town", (20, 20)), ("spyder_cotton_cafe", (3, 9)), ("spyder_route3", (10, 10)),
                        ("spyder_greenwash_level2", (5, 9)), ("spyder_dragonscave", (11, 14)), ("spyder_brideswood", (10, 10))):
        g.action("teleport", "player", where + ".tmx", *tile)
        g.step(10)
        print(where, env())
elif scene == "evening":
    # Routes B and E ask for "daytime" instead of "not night", and the tunnel has day and night swapped. Come from a cave, from noon to the evening.
    g = new()
    for hour in (12, 19, 23, 5):
        for where in ("spyder_routeb", "spyder_routee", "spyder_tunnel"):
            g.action("set_environment", "cave")
            g.set_time(hour)
            g.action("teleport", "player", where + ".tmx", 1, 1)
            g.step(10)
            print(hour, where, env())
else:
    g = new("spyder_cotton_cafe", (3, 9))
    print("a game that begins in the café:", env())
    g.run_event("wild_encounter grintot,5")
    g.step(600)
    print("wild battle:", g.combat() is not None, "free", g.is_free(), "npcs", [n["slug"] for n in g.npcs()][-2:])
    g.set_variables({"cafebattle": "yes"})
    g.step(600)
    print("Cayden's battle:", g.combat() is not None, "text", g.dialog(), "free", g.is_free())
print("errors", sorted(set(map(str, g.errors))), len(g.errors))
