"""capture.py yes | no | cancel [hour]: the TV in Billie's house, each answer, and what the answer leaves behind."""

import sys

from driver import Game

which = sys.argv[1]
hour = int(sys.argv[2]) if len(sys.argv) > 2 else 12
g = Game(map="spyder_paper_rival_downstairs", tile=(4, 8), facing="up", hour=hour,
         scale=5 if which == "no" and hour == 12 else 1)


def tell(what: str) -> None:
    s = g.state()
    color = g.client.map_renderer.layer_color
    print(f"{what}: {s['map']} {s['tile']} {s['facing']} free {s['free']} music {s['music']}",
          {k: s["variables"].get(k) for k in ("billie_tv", "flashback")}, "tint", color and tuple(color),
          "sprite", g.player.appearance_manager.state.sprite_name, "npcs", g.npcs())


def tv(shot: str | None = None) -> None:
    g.press("a")
    print("TV", g.tile, g.player.facing.value, g.read_dialogs(shot=shot), g.menu() and g.menu()["options"])


def outside(what: str) -> None:
    g.teleport("spyder_paper_town", (32, 7))
    g.wait_free()
    g.step(60)
    tell(what)


if hour != 12:
    outside("outside before")
    g.teleport("spyder_paper_rival_downstairs", (4, 8), "up")
shoot = which == "no" and hour == 12
tv("tv" if shoot else None)
g.step(20)
if shoot:
    g.shot("question")
if which == "cancel":
    g.press("b", after=30)
else:
    g.choose(which)
    print("scene", g.read_dialogs())
    g.step(60)
tell(f"after {which}")
print("  can walk", g.exits(g.tile))
if which == "yes":
    g.walk_to(5, 8)
    g.turn("up")
    tv()
    g.step(20)
    g.choose("yes")
    print("second YES", len(g.read_dialogs()), "pages")
    g.step(60)
    tell("after the second YES")
    g.walk_to(5, 8)
    g.turn("up")
tv()
g.step(20)
g.choose("no")
g.step(30)
tell("asked again, NO")
if hour != 12:
    outside("outside after")
    g.shot(f"night-after-{which}")
    g.set_variables({"flashback": "off"})
    g.step(30)
    tell("the same with flashback off")
    g.shot("night")
print("sounds", sorted({x["sound"] for x in g.sound_log}))
print("errors", g.errors)
