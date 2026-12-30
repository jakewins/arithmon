import sys
import traceback
from pathlib import Path

from driver import Game

# Rockitten loses to Budaye and Tweesher wins, if each uses the first technique that is ready.
# One Game per process, so run the script once without an argument, once with "lose" and once with "draw".
# "draw" sets the HP of both monsters to 0 at the first menu, so that both faint in the same turn.
lose, draw = "lose" in sys.argv, "draw" in sys.argv
tag = "lose_" if lose else "draw_" if draw else ""
starter = "rockitten" if lose else "tweesher"
g = Game(
    map="spyder_paper_town",
    tile=(25, 9),
    party=[(starter, 5)],
    variables={"firstfightdue": "yes", "firstfightend": None, "mymonchoice": starter},
    settle=False,
)
print("before", g.state()["money"], g.items())
g.wait_until(lambda: any(n["slug"] == "spyder_billie" for n in g.npcs()), "Billie")
print("billie appears", g.npcs()[-1], "frame", g.frame)
print("intro", g.read_dialogs(shot=None if lose or draw else "intro"))
g.wait_turn()
if not draw:
    g.shot(f"{tag}menu")
print("combat", g.combat())
if draw:
    for side in g.client.combat_session.players:
        side.monsters[0].current_hp = 0
    try:
        print("result", g.play_battle())
    except ValueError as error:
        last = traceback.extract_tb(error.__traceback__)[-1]
        print("upstream stops with", repr(error), "in", Path(last.filename).name, last.name, last.lineno)
    print("battle_last_result", g.variables().get("battle_last_result"))
    sys.exit()
print("result", g.play_battle())
print("after dialogs", g.read_dialogs(shot=f"{tag}after"))
g.wait_free()
g.step(60)
if not draw:
    g.shot(f"{tag}end")
end = g.state()
print("end", {k: end[k] for k in ("map", "tile", "facing", "money", "npcs")}, g.items(), g.party())
print("variables", {k: v for k, v in g.variables().items() if k.startswith(("first", "battle"))})
for line in g.dialog_log:
    print("log", line)
print("errors", g.errors)
