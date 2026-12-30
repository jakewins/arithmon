"""capture.py no|win|lose|loaded: Cayden in the café of Cotton Town. See BASELINE.md."""

import sys

from driver import DriverError, Game
from timeline import follow

WHO = "spyder_cottoncafe_cayden"
mode = sys.argv[1]
g = Game(map="spyder_cotton_town", tile=(31, 17), facing="up", party=[("rockitten", 1 if mode == "lose" else 20)],
         variables={"visitedcottoncafe": "yes", "spokenmomcotton": "yes", "spokencottonhacker": "yes"})
g.walk_one("u")
g.wait_until(lambda: g.map == "spyder_cotton_cafe", "the café", 10)
g.wait_free()
if mode == "loaded":
    g.action("save_game", 1)
    g.read_dialogs()
    g.action("set_environment")  # None, as in a program that was just started: the save does not hold it.
    g.action("load_game", 1)
    g.step(120)
    print("loaded", g.map, g.tile)
environment = g.client.environment_manager.get_active_environment()
print("environment", "set" if environment else None)
g.wait_free()
g.action("set_teleport_faint", "player", "spyder_cotton_cafe.tmx", 1, 10)


def words(name: str = "") -> None:
    for _ in range(30):
        try:
            g.talk(WHO)
            break
        except DriverError:
            g.step(40)
    follow(g, name)
    print("menu", g.menu() and g.menu()["options"])


words("ask" if mode == "win" else "")
g.step(20)
if mode == "no":
    g.choose("no")
    follow(g)
    print("cafebattle", g.variables().get("cafebattle"), "free", g.is_free())
    words()
else:
    g.choose("yes")
    if mode == "loaded":
        follow(g)
        print("combat", g.combat() is not None, "cafebattle", g.variables().get("cafebattle"), "errors", g.errors)
        sys.exit()
    g.wait_turn()
    print("foe", [(m.slug, m.level, m.gender, m.hp, [t.slug for t in m.moves.current_moves]) for m in g.client.get_npc(WHO).monsters])
    if mode == "win":
        g.shot("menu")
    else:
        for m in g.player.monsters:
            m.current_hp = 1
    before = [(m["level"], m["exp"]) for m in g.party()]
    print("result", g.play_battle())
    follow(g, "after" if mode == "win" else "")
    g.step(120)
    print("money", g.state()["money"], "exp", before, "->", [(m["level"], m["exp"]) for m in g.party()], "at", g.map, g.tile,
          "combat", g.combat() is not None)
    print({k: g.variables().get(k) for k in ("cafebattle", "battle_last_result", "battle_last_winner")})
    for line in g.dialog_log:
        if any(w in line["text"] for w in ("gains", "received", "wants", "won")):
            print("log", line["text"])
    words("later" if mode == "win" else "")
print("errors", g.errors)
