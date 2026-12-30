import sys

from driver import Game

# Rockitten loses to Budaye and Tweesher wins, if each uses the first technique that is ready.
# One Game per process, so run the script once without an argument and once with "lose".
lose = "lose" in sys.argv
tag = "lose_" if lose else ""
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
print("intro", g.read_dialogs(shot=None if lose else "intro"))
g.wait_turn()
g.shot(f"{tag}menu")
print("combat", g.combat())
print("result", g.play_battle())
print("after dialogs", g.read_dialogs(shot=f"{tag}after"))
g.wait_free()
g.step(60)
g.shot(f"{tag}end")
end = g.state()
print("end", {k: end[k] for k in ("map", "tile", "facing", "money", "npcs")}, g.items(), g.party())
print("variables", {k: v for k, v in g.variables().items() if k.startswith(("first", "battle"))})
for line in g.dialog_log:
    print("log", line)
print("errors", g.errors)
