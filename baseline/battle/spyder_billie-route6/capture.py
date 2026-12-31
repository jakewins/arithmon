"""capture.py walk <x> <y> <step>|win|loss|choice <monster>: Billie on Route 6. See BASELINE.md."""

import sys

from driver import Game
from timeline import follow

BILLIE = "spyder_billie"
mode = sys.argv[1]
start, step = (2, 13), "r"
if mode == "walk":
    start, step = (int(sys.argv[2]), int(sys.argv[3])), sys.argv[4]
variables = {"billie_choice": sys.argv[2]} if mode == "choice" else None
facing = {"l": "left", "r": "right", "u": "up", "d": "down"}[step]
g = Game(map="spyder_route6", tile=start, facing=facing, variables=variables,
         party=[("propellercat" if mode == "win" else "rockitten", 90 if mode == "win" else 5)])
events = g.client.map_manager.events
events[:] = [e for e in events if not e.name.startswith("encounter")]

g.sound_log.clear()


def billie() -> tuple | None:
    npc = next((n for n in g.npcs() if n["slug"] == BILLIE), None)
    return npc and (npc["x"], npc["y"], npc["facing"])


print("from", start, "step", step, "exits", g.exits(start))
g.key(facing, True)
g.wait_until(lambda: g.tile != start, "the step", 3)
g.key(facing, False)
first, was = g.frame, None
for _ in range(1500):
    now = (billie(), g.tile, g.player.facing.value, [s.name for s in g.client.active_states][:1])
    if now != was:
        print(f"  {g.frame - first:4}", "billie", now[0], "player", *now[1:])
    was = now
    if g.dialog() is not None:
        break
    g.step()
g.finish_text()
if mode == "walk":
    g.shot(f"before-{g.tile[0]}-{g.tile[1]}")
print("page", g.read_dialogs(shot="before" if mode == "win" else None))
g.wait_turn()
print("foe", [(m["slug"], m["level"], m["gender"] if "gender" in m else None, m.get("moves"), m["max_hp"])
              for m in g.combat()["enemy"]["party"]], "money", g.state()["money"])
if mode == "win":
    g.shot("menu")
    print("genders", [(m.slug, m.gender, [t.slug for t in m.moves.current_moves]) for m in g.client.get_npc(BILLIE).monsters])
    before = [(m["level"], m["exp"]) for m in g.party()]
    print("result", g.play_battle())
    print("after the battle:")
    follow(g, "after")
    g.wait_free()
    print("money", g.state()["money"], "exp", before, "->", [(m["level"], m["exp"]) for m in g.party()],
          "hp", [(m["hp"], m["max_hp"]) for m in g.party()], "npcs", [n["slug"] for n in g.npcs()], "at", g.tile)
    print({k: g.variables().get(k) for k in ("route6billie", "battle_last_result", "battle_last_winner")})
    for line in g.dialog_log:
        print("log", line)
    g.walk_one("l")
    g.walk_one("r")
    g.step(120)
    print("again on", g.tile, "npcs", [n["slug"] for n in g.npcs()], "free", g.is_free())
if mode == "loss":
    g.action("set_teleport_faint", "player", "spyder_cotton_cafe.tmx", 1, 10)
    for m in g.player.monsters:
        m.current_hp = 1
    print("result", g.play_battle())
    follow(g, "loss")
    g.wait_until(lambda: g.is_free() and g.map == "spyder_cotton_cafe", "the café", 60)
    print("wakes", g.map, g.tile, "money", g.state()["money"], "route6billie", g.variables().get("route6billie"))
    for line in g.dialog_log:
        print("log", line)
    g.teleport("spyder_route6", (2, 13), "right")
    g.wait_free()
    g.walk_one("r")
    g.step(120)
    print("back on", g.tile, "npcs", [n["slug"] for n in g.npcs()], "free", g.is_free(), "text", g.dialog())
print("errors", g.errors)
