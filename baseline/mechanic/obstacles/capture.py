"""capture.py <drokoro|volcoli> <won|lost|run|caught> | wall | hospital: things that close tiles until a variable or item opens them. See BASELINE.md."""

import signal
import sys

from driver import Game

signal.alarm(560)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
how = sys.argv[2] if len(sys.argv) > 2 else ""
PLACES = {
    "drokoro": ("spyder_dragonscave", [(x, 2) for x in range(12, 18)] + [(x, y) for x in range(13, 17) for y in (3, 4)], "spyder_drokoro"),
    "volcoli": ("spyder_dryadsgrove", [(6, 18), (7, 18), (6, 19), (7, 19)], "spyder_volcoli"),
    "wall": ("spyder_omnichannel1", [(7, 17), (8, 17), (7, 18), (8, 18)], "spyder_screen"),
    "hospital": ("spyder_candy_hospital3", [(5, 14), (6, 14)], "spyder_screen"),
}
place, zone, npc = PLACES[which]
STEP = {"u": (0, -1), "d": (0, 1), "l": (-1, 0), "r": (1, 0)}
FACING = {"u": "up", "d": "down", "l": "left", "r": "right"}
g = Game(party=[("rockitten", 30 if how == "lost" else 100)], items={"tuxeball": 99} if how == "caught" else {}, seed=3)
g.action("set_teleport_faint", "player", "spyder_cotton_cafe.tmx", 1, 10)
g.action("teleport", "player", f"{place}.tmx", 1, 1)
g.step(60)
width, height = g.client.map_manager.map_size


def ways() -> list:
    """The steps into the zone from outside."""
    found = []
    for tile in zone:
        for step, (dx, dy) in STEP.items():
            at = tile[0] - dx, tile[1] - dy
            if at not in zone and 0 <= at[0] < width and 0 <= at[1] < height and step in g.exits(at, ignore_npcs=True):
                found.append((at, step))
    return found


def inside() -> int:
    return sum(len(g.exits(t, ignore_npcs=True)) for t in zone)


def beside() -> list:
    """Tiles next to the zone where one can stand, with the step towards it."""
    return [((t[0] - dx, t[1] - dy), s) for t in zone for s, (dx, dy) in STEP.items()
            if (t[0] - dx, t[1] - dy) not in zone and 0 <= t[0] - dx < width and 0 <= t[1] - dy < height and g.exits((t[0] - dx, t[1] - dy), ignore_npcs=True)]


def show(what: str) -> None:
    print(what, "| there:", [(n["x"], n["y"]) for n in g.npcs() if n["slug"] == npc], "ways in", ways(), "steps inside", inside(),
          {k: v for k, v in g.variables().items() if k in ("dragonscavedrokoro", "dryadsgrovevolcoli", "omnichannel1wall")})


def go(tile: tuple, facing: str) -> None:
    g.teleport(place, tile, facing)
    g.step(60)


show("closed")
print("beside", beside())
at, step = beside()[-1 if which in ("wall", "hospital") else 0]
go(at, FACING[step])
g.shot(f"{which}-closed")
if which in ("drokoro", "volcoli"):
    g.press("a")
    print("A from", at, FACING[step], g.read_dialogs(shot=f"{which}-says" if how == "won" else None))
    g.wait_turn()
    print("foe", g.combat()["enemy"]["party"], "backdrop", g.client.environment_manager.get_active_environment().data.slug)
    if how == "won":
        g.shot(f"{which}-battle")
        for m in g.client.combat_session.players[1].monsters:
            m.current_hp = 1
    if how == "lost":
        for m in g.player.monsters:
            m.current_hp = 1
    if how == "run":
        for _ in range(30):
            if g.combat() is None:
                break
            for m in g.player.monsters:
                m.current_hp = m.hp
            g.choose("run")
            g.wait_turn()
    elif how == "caught":
        going = True
        for m in g.client.combat_session.players[1].monsters:
            m.current_hp = 1
        for _ in range(60):
            for m in g.player.monsters:
                m.current_hp = m.hp
            going = g.use_item("tuxeball")
            if not going:
                break
    else:
        print("ends", g.play_battle())
    for _ in range(40):
        g.press("a", after=20)
        if g.is_free():
            break
    g.step(200)
    print("then at", g.map, g.tile, "party", [(m["slug"], m["level"]) for m in g.party()])
    if g.map == place:
        show("right after")
        g.shot(f"{which}-after-{how}")
    go(at, FACING[step])
    show("after coming back")
if which == "wall":
    for tile, facing in (((10, 18), "left"), ((9, 19), "up"), ((7, 19), "up")):
        go(tile, facing)
        g.press("a")
        print("A from", tile, facing, g.tile, g.read_dialogs(shot=f"wall-says-{tile[0]}"))
    g.action("set_variable", "omnichannel1wall:yes")
    g.step(60)
    show("the variable set, still on the map")
    go(at, FACING[step])
    show("after coming back")
    g.shot("wall-open")
if which == "hospital":
    go((5, 16), "up")
    g.key("up", True)
    g.step(20)
    g.key("up", False)
    print("walking up to it", g.read_dialogs(shot="hospital-says"), g.tile, g.is_free())
    g.step(120)
    g.action("add_item", "aardant")
    g.step(60)
    show("the Aardant in the bag, still on the map")
    go(at, FACING[step])
    show("after coming back")
    g.shot("hospital-open")
print("errors", sorted(set(g.errors)))
