"""capture.py room|talk|heal: the ground floor of the Wayfarer Inn. See BASELINE.md."""

import signal
import sys

from driver import Game
from room import map_picture, report_doors, report_events, report_presses, send_away

signal.alarm(280)  # SDL swallows a plain kill of a run that hangs.
MAP = "spyder_wayfarer_inn1"
PEOPLE = {
    "spyder_wayfarer1_norm": "Make Shopkeeper",
    "spyder_wayfarer1_addy": "Create Nurse",
    "spyder_wayfarer1_wes": "Create Maniac",
    "spyder_wayfarer1_morton": "Create Morton",
    "spyder_wayfarer1_jessie": "Create Jessie",
    "spyder_wayfarer1_nightshade": "Create Nightshade",
    "spyder_wayfarer1_victor": "Create Victor",
    "spyder_wayfarer1_morningstar": "Create Morningstar",
    "spyder_wayfarer1_ratcher": "Create Ratcher",
    "spyder_wayfarer1_bismuth": "Create Bismuth",
}
g = Game(map=MAP, tile=(11, 9), facing="up", party=[("rockitten", 9), ("nut", 5)], money=500)
g.wait_free()
which = sys.argv[1]
if which == "room":
    print("music", g.state()["music"], "environment", g.client.environment_manager.get_active_environment().data.slug, "npcs", g.npcs())
    map_picture(g, "map")
    seen = set()
    for _ in range(60 * 30):
        g.step()
        seen |= {(n["slug"], n["x"], n["y"]) for n in g.npcs()}
    print("in half a minute", len(seen), "places for", len(g.npcs()), "people")
    for trainer in ['spyder_wayfarer1_morton', 'spyder_wayfarer1_jessie', 'spyder_wayfarer1_nightshade', 'spyder_wayfarer1_victor', 'spyder_wayfarer1_morningstar', 'spyder_wayfarer1_ratcher', 'spyder_wayfarer1_bismuth']:
        g.action("set_battle", "player", "won", trainer)
    for slug, event in PEOPLE.items():
        send_away(g, slug, event)
    report_presses(g)
    report_events(g)
    report_doors(g)
if which == "talk":
    for slug in ['spyder_wayfarer1_addy']:
        g.talk(slug)
        print(slug, "from", g.tile, g.read_dialogs(shot=slug.rsplit("_", 1)[1]), "then", g.npcs())
        g.wait_free()
if which == "heal":
    def party() -> list:
        return [(m.slug, m.current_hp, m.hp, m.plague.is_infected()) for m in g.player.monsters]

    for answer in ("no", "yes", "yes"):
        for m in g.player.monsters:
            m.current_hp = 1
            m.plague.infect("spyderbite")
        g.action("set_teleport_faint", "player", "spyder_cotton_cafe.tmx", 1, 10)
        g.teleport(MAP, (11, 8), "up")
        g.wait_free()
        g.sound_log.clear()
        first = g.frame
        g.press("a")
        print("asked", g.read_dialogs(shot="norm"), g.menu())
        g.shot("heal-choice")
        g.choose(answer)
        said = []
        for _ in range(900):
            if g.dialog() is not None:
                g.finish_text()
                said.append((g.frame - first, g.dialog()))
                g.press("a")
            g.step()
            if g.frame - first > 60 and g.is_free() and len(said) != 1:
                break
        print(answer, said, "sounds", [(s["frame"] - first, s["sound"]) for s in g.sound_log], "party", party(), "wakes", g.player.teleport_faint,
              "money", g.state()["money"], "chooses", g.variables().get("chooses"), "norm", [n for n in g.npcs() if "norm" in n["slug"]])
print("errors", g.errors)
