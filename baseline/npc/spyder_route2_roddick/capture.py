import sys

from driver import Game

# One Game per process: no argument for the talk and a win, "sight" for the walk past, "lose" for a loss.
mode = sys.argv[1] if len(sys.argv) > 1 else "talk"
slug = "spyder_route2_roddick"


def roddick() -> dict:
    return next(n for n in g.npcs() if n["slug"] == slug)


party = [("rockitten", 2 if mode == "lose" else 25)]
g = Game(map="spyder_route2", tile=(5, 9) if mode == "sight" else (6, 3), facing="left", party=party)
if mode == "lose":
    # In a real game the player has been to a place that sets this.
    g.action("set_teleport_faint", "player", "spyder_leather_center.tmx", 6, 7)
print("roddick", roddick())
if mode == "sight":
    print("step into (5,8):", g.walk_one("u"), "player", g.tile)
else:
    g.shot("standing")
    g.talk(slug)
before = g.read_dialogs(shot=None if mode == "lose" else f"{mode}_before")
print("before the fight", before, "roddick", roddick(), "player", g.tile, g.state()["facing"])
g.wait_turn()
print("combat", g.combat()["enemy"], g.combat()["message"])
print("result", g.play_battle())
after = g.read_dialogs(shot="talk_after" if mode == "talk" else None)
g.wait_free()
print("after the fight", after, g.state()["map"], g.tile)
if mode == "lose":
    g.step(300)
    print("5 s later", g.dialog(), g.state()["map"], g.tile)
else:
    g.talk(slug)
    print("again", g.read_dialogs())
    print("free", g.is_free(), "combat", g.combat())
for line in g.dialog_log:
    print("log", line)
print("errors", g.errors)
