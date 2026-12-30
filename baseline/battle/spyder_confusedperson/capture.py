"""capture.py no|win|lose|sides: the confused person of Cotton Town. See BASELINE.md."""

import sys

from driver import Game
from timeline import follow

WHO = "spyder_confusedperson"
mode = sys.argv[1]
g = Game(map="spyder_cotton_town", tile=(8, 33), facing="left", variables={"spokencottonhacker": "yes"},
         party=[("rockitten", 1 if mode == "lose" else 20)])
g.wait_free()
g.action("set_teleport_faint", "player", "spyder_cotton_cafe.tmx", 1, 10)
print("npc", [n for n in g.npcs() if n["slug"] == WHO], "money", g.state()["money"])


def words(name: str = "") -> None:
    g.talk(WHO)
    follow(g, name)
    print("menu", g.menu())


words("ask")
g.step(20)
if mode == "no":
    g.choose("no")
    follow(g)
    print("confusedchoice", g.variables().get("confusedchoice"), "free", g.is_free())
    words()
else:
    g.shot("choice")
    g.choose("yes")
    g.wait_turn()
    foe = g.client.get_npc(WHO)
    print("foe", [(m.slug, m.level, m.gender, m.hp, [t.slug for t in m.moves.current_moves]) for m in foe.monsters])
    g.shot("menu")
    if mode == "lose":
        for m in g.player.monsters:
            m.current_hp = 1
    before = [(m["level"], m["exp"]) for m in g.party()]
    print("result", g.play_battle())
    follow(g, "after" if mode == "win" else "")
    g.step(120)
    print("money", g.state()["money"], "exp", before, "->", [(m["level"], m["exp"]) for m in g.party()], "at", g.map, g.tile)
    print({k: g.variables().get(k) for k in ("confusedchoice", "battle_last_result", "battle_last_winner")})
    for line in g.dialog_log:
        print("log", line)
    if mode == "win":
        words("later")
    else:
        print("back to the town")
        g.set_variables({"spokenmomcotton": "yes"})
        g.teleport("spyder_cotton_town", (20, 30), "down")
        g.step(180)
        print("state", g.client.current_state.name, "combat", g.combat() is not None, "text", g.dialog(), "at", g.map, g.tile)
        if g.combat():
            print("foe", [(m["slug"], m["level"]) for m in g.combat()["enemy"]["party"]])
print("errors", g.errors)
