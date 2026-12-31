"""capture.py ways | cafe [kernel] | again: the enforcer of Candy Town, and the way out of the cafe. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, args = sys.argv[1], sys.argv[2:]
HOME = "spyder_candy_town"
g = Game(map=HOME, tile=(30, 1), facing="down", party=[("rockitten", 30), ("nut", 7)], variables={"kernelquest": "yes"} if args else {})
g.wait_free()


def show(what: str) -> None:
    boxes = g.player.monster_boxes.monster_boxes
    print(what, g.map, g.tile, "free", g.is_free(), "party", [m.slug for m in g.player.monsters], "boxes", {k: [m.slug for m in v] for k, v in boxes.items()},
          {k: v for k, v in g.variables().items() if "confisc" in k or k in ("party_sick", "cafe_done")})


if mode == "ways":
    # The row that starts it, and which doors lead past it.
    row = {(x, 3) for x in range(14, 36)}
    for start in ((30, 1), (16, 1), (38, 30), (11, 38), (37, 38), (33, 0)):
        for swim in (False, True):
            g.teleport(HOME, (start[0], start[1]), "down")
            g.wait_free()
            if swim:
                g.action("update_tile_properties", "surfable", 1)
            for goal in ((4, 19), (14, 35), (25, 25), (11, 38), (30, 1)):
                path = g.find_path([goal], avoid=sorted(row - {start}))
                print("swims" if swim else "on foot", start, "to", goal, "without the row:", None if path is None else len(path))
if mode == "again":
    g.walk_one("d")
    g.walk_one("d")
    follow(g, "")
    follow(g, "")
    g.wait_free()
    show("after")
    g.walk_one("u")
    g.walk_one("d")
    g.step(200)
    print("the row again:", g.dialog(), "free", g.is_free())
    for m in g.player.monsters:
        m.plague.infect("spyderbite")
    g.walk_one("u")
    g.walk_one("d")
    g.step(200)
    show("infected later, on the row")
    print("text", g.dialog(), "npcs", [n["slug"] for n in g.npcs()])
if mode == "cafe":
    g.action("add_monster", "nut", 5)
    extra = g.player.monsters[-1]
    g.player.monster_boxes.create_box("Kennel")
    g.player.party.transfer_monster_to_box(extra, "Kennel")
    for m in g.player.monsters:
        m.plague.infect("spyderbite")
    show("before")
    g.walk_one("d")
    g.walk_one("d")
    for _ in range(6):
        follow(g, "")
        g.step(60)
        if g.map == "spyder_candy_cafe" and g.is_free():
            break
    show("in the cafe")
    g.walk_to(8, 10)
    g.key("down", True)
    g.step(90)
    g.key("down", False)
    show("at the door without monsters")
    g.shot("door" + "-".join(["", *args]))
    if g.map != "spyder_candy_cafe":
        raise SystemExit
    for tile, facing in (((9, 3), "right"), ((10, 4), "up"), ((11, 3), "left")):
        if g.find_path([tile]) is not None:
            g.walk_to(*tile)
            g.turn(facing)
            g.press("a", after=30)
            print("PC from", tile, "menu", (g.menu() or {}).get("options"), "text", g.read_dialogs() if g.dialog() else None)
            g.shot("pc" + "-".join(["", *args]))
            for _ in range(3):
                g.press("b", after=30)
            break
    show("after the PC")
print("errors", sorted(set(g.errors)))
