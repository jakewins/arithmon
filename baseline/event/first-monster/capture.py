"""capture.py bin <name> | lambert-first | billie <monster>

bin: opens one of the five bins, says no, says yes, and looks at the others after it.
lambert-first: takes Lambert before Dante has shown the bins.
billie: the monster that Billie brings for each value of billie_choice."""

import sys

from driver import Game
from timeline import follow

SIDES = {  # Where the player stands to open it, and the way to look.
    "rockitten": ((23, 10), "left"),
    "lambert": ((22, 13), "up"),
    "nut": ((27, 10), "up"),
    "tweesher": ((29, 10), "up"),
    "agnite": ((29, 11), "right"),
}
which, slug = sys.argv[1], sys.argv[-1]
if which == "lambert-first":
    slug = "lambert"
none = {"firstfightdue": None, "firstfightend": None, "mymonchoice": None}
if which == "lambert-first":
    none |= {"dantefirst": None, "dantebin": None}
start = SIDES.get(slug, SIDES["nut"])
screens = which == "bin" and slug in ("rockitten",)
if which == "billie":
    g = Game(map="spyder_paper_town", tile=(27, 10), party=[("nut", 5)],
             variables=none | {"firstfightdue": "yes", "billie_choice": slug, "myintrochoice": slug})
else:
    g = Game(map="spyder_paper_town", tile=(20, 13), facing="right", variables=none, party=[],
             scale=5 if screens else 1)


def values() -> dict:
    names = (*none, "dantebin", f"{slug}chosen")
    return {k: g.variables().get(k) for k in names}


def open_bin(shot: str = "") -> None:
    g.press("a")
    follow(g, f"{slug}-there" if shot else "")
    g.step(30)
    if shot:
        g.shot(f"{slug}-journal")
    print("  screen", g.client.current_state.name, "party", [m["slug"] for m in g.party()])
    g.press("b", after=20)
    follow(g, f"{slug}-ask" if shot else "")
    g.step(20)
    if shot:
        g.shot(f"{slug}-choice")
    print("  menu", g.menu())


if which == "billie":
    g.wait_until(lambda: g.dialog() is not None, "Billie")
    print("billie at", [n for n in g.npcs() if n["slug"] == "spyder_billie"])
    g.read_dialogs()
    g.wait_turn()
    foe = next(m for m in g.client.get_npc("spyder_billie").monsters)
    print("billie_choice", slug, "->", foe.slug, foe.level, foe.gender, "hp", foe.hp,
          [t.slug for t in foe.moves.current_moves])
    print("errors", g.errors)
    sys.exit()

g.walk_to(*start[0])
if g.exits(g.tile).find({"up": "u", "left": "l", "right": "r"}[start[1]]) < 0:
    g.turn(start[1])
print("at", g.tile, start[1], values())
if which == "bin":
    print("cancel:")
    open_bin("shot" if screens else "")
    g.press("b", after=40)
    print("  ->", g.client.current_state.name, values(), g.party())
    if g.menu():
        g.choose("no")
        follow(g)
    print("no:")
    if g.is_free():
        open_bin()
        g.choose("no")
        follow(g)
        print("  ->", values(), g.party())
print("yes:")
open_bin()
g.choose("yes")
follow(g, f"{slug}-yes" if screens else "")
g.wait_until(lambda: g.combat() is not None, "the battle")
print("in battle", g.combat())
print("party", g.party(), "items", g.items(), values())
print("the player faces", g.player.facing.value, "npcs", g.npcs())
print("result", g.play_battle())
follow(g)
g.step(60)
print("after", g.battle_result(), values(), "party", g.party(), "items", g.items())
for name, (tile, facing) in SIDES.items():
    g.walk_to(*tile)
    g.turn(facing)
    mark = len(g.event_log)
    g.press("a", after=20)
    print(f"{name}'s bin now:", g.dialog(), [e["name"] for e in g.event_log[mark:]], "free", g.is_free())
print("errors", g.errors)
