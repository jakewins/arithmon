"""capture.py hours|live|doors|maps|package|tv|leather|xeon: the tint and the time variables. See BASELINE.md."""

import sys
from pathlib import Path

from driver import DriverError, Game
from timeline import look

R1 = "spyder_route1"
MAPS = sorted(p.stem for p in Path("upstream/mods/tuxemon/maps").glob("spyder_*.tmx"))
NAMES = ("hour", "daytime", "stage_of_day", "weekday", "season", "day_of_year", "year", "leap_year")


def env() -> str | None:
    active = g.client.environment_manager.get_active_environment()
    return active and active.data.slug


def times() -> dict:
    return {k: g.variables().get(k) for k in NAMES}


def trace(frames: int, press: bool = False) -> None:
    """Print each change of map, tint, look, flashback variable and environment."""
    before = None
    for _ in range(frames):
        now = {k: look(g)[k] for k in ("map", "tint", "fading")}
        now |= {"look": look(g)["player"][2], "flashback": g.variables().get("flashback"), "environment": env()}
        if now != before:
            print(f"  {g.frame - start:5}", {k: v for k, v in now.items() if not before or before[k] != v})
        before = now
        if press and g.dialog() is not None:
            g.finish_text()
            g.press("a")
        elif press and g.menu():
            g.choose("yes")
        else:
            g.step()


def hours() -> None:
    for hour in range(24):
        g.set_time(hour)
        g.teleport(R1, (20, 18), "down")
        g.wait_free()
        g.step(5)
        t = times()
        print(f"{hour:2}:00", t["stage_of_day"], "daytime", t["daytime"], "tint", look(g)["tint"], env())
    print(times())
    for hour, minute in ((3, 59), (4, 0), (5, 59), (6, 0), (17, 59), (18, 0), (19, 59), (20, 0)):
        g.set_time(hour, minute)
        g.teleport(R1, (20, 18), "down")
        g.wait_free()
        g.step(5)
        print(f"{hour}:{minute:02}", times()["stage_of_day"], "daytime", times()["daytime"], "tint", look(g)["tint"])
    for name, hour in (("noon", 12), ("dusk", 18), ("midnight", 0)):
        g.set_time(hour)
        g.step(30)
        g.shot(name)


def live() -> None:
    """The clock passes 20:00 and 4:00 while the player stands."""
    for hour in (19, 3):
        g.set_time(hour, 59)
        g.step(60)
        before = look(g)["tint"]
        first = g.frame
        while look(g)["tint"] == before and g.frame - first < 6000:
            g.step()
        print(f"from {hour}:59 the tint changed after", g.frame - first, "frames to", look(g)["tint"], env(),
              "stage_of_day", times()["stage_of_day"])


def doors() -> None:
    g.set_time(23)
    for where, tile, step in (("spyder_downstairs", (4, 5), None), ("spyder_leather_center", (6, 7), None)):
        g.teleport(where, tile, "down")
        g.wait_free()
        g.step(5)
        print(g.map, "tint", look(g)["tint"])
        g.shot("inside-" + where.split("_", 1)[1])
        door = next(d for d in g.teleports(active_only=True) if "town" in str(d))
        print("  out by", door)
        global start
        start = g.frame
        try:
            g.go_through(door)
        except DriverError as error:
            print("  ", error)
        print("  outside", g.map, g.tile, "tint", look(g)["tint"])
        g.shot("outside-" + g.map.split("_", 1)[1])
        g.turn("up")
        for _ in range(4):
            if g.map == where:
                break
            g.walk_one("u")
            g.step(90)
        print("  back in", g.map, "tint", look(g)["tint"])
    g.teleport("spyder_downstairs", (4, 5), "down")
    g.wait_free()
    start = g.frame
    g.run_event("transition_teleport player,spyder_paper_town.tmx,20,13,0.3")
    trace(120)


def maps() -> None:
    """The tint on each outdoor and indoor map at night."""
    g.set_time(23)
    rows: dict[str, list[str]] = {}
    for name in MAPS:
        g.action("teleport", "player", name + ".tmx", 1, 1)
        g.step(12)
        kind = "inside" if g.client.map_manager.map_inside else "outside"
        rows.setdefault(f"{kind}, tint {look(g)['tint']}", []).append(name)
    for row, names in rows.items():
        print(row, len(names), names if len(names) < 45 else "")


def package() -> None:
    flash("spyder_paper_rival_downstairs", (7, 9), "right")


def tv() -> None:
    flash("spyder_paper_rival_downstairs", (5, 8), "up", 12)
    flash("spyder_paper_rival_downstairs", (5, 8), "up")


def flash(where: str, tile: tuple[int, int], facing: str, hour: int = 23) -> None:
    global start
    print(f"at {hour}:00")
    g.set_time(hour)
    g.teleport(where, tile, facing)
    g.wait_free()
    start = g.frame
    g.press("a")
    trace(4200, press=True)
    start = g.frame
    g.run_event("transition_teleport player,spyder_paper_town.tmx,20,13,0.3")
    trace(150)


def scene(where: str, tile: tuple[int, int], variable: str) -> None:
    global start
    for hour in (12, 23):
        g.set_time(hour)
        g.teleport(where, tile, "down")
        g.wait_free()
        g.step(5)
        start = g.frame
        print(f"at {hour}:00")
        g.set_variables({variable: "yes"})
        for _ in range(60):
            g.step()
        g.shot(f"{where.split('_', 1)[1]}-{hour}")
        trace(3000, press=True)
        print("  ended", g.variables().get(variable), "tint", look(g)["tint"])


def leather() -> None:
    scene("spyder_leather_town", (12, 6), "sarah_flashback")


def xeon() -> None:
    scene("spyder_nimrod_bottom", (9, 12), "xeon_creation")


g = Game(map=R1, tile=(20, 18), party=[("rockitten", 5)])
start = g.frame
globals()[sys.argv[1]]()
print("errors", sorted(set(map(str, g.errors))), len(g.errors))
