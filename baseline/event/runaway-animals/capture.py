"""capture.py landrace [first|lose|run] | animal <name> [lose|run] | twins: the runaway animals on Scoop's top floor. See BASELINE.md."""

import signal
import sys

from driver import DriverError, Game
from timeline import follow

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, args = sys.argv[1], sys.argv[2:]
HOME = "spyder_scoop4"
ANIMALS = ("lapinoua", "lapinoub", "lapinouc", "cochinia", "cochinib", "cochinic")
end = next((a for a in args if a in ("lose", "run")), "win")
g = Game(map="spyder_scoop3", tile=(5, 4), facing="up", party=[("rockitten", 5)] if end == "lose" else [("propellercat", 90), ("possessun", 90)], variables={"timberdantewarn": "yes", "timbermom": "yes"})
g.wait_free()
g.action("set_teleport_faint", "player", "spyder_scoop2.tmx", 4, 4)
for slug in ("weaver", "orba", *(() if "first" in args else ("arachne",))):
    g.action("set_battle", "player", "won", f"spyder_scoop_{slug}")
if mode == "landrace":
    g.set_variables({f"scoop{a}": "yes" for a in ANIMALS})
g.teleport(HOME, (9, 8) if mode == "landrace" else (9, 21), "right")
g.wait_free()
g.step(20)


def scoop() -> dict:
    return {k: v for k, v in g.variables().items() if k.startswith("scoop") and k[5:] in (*ANIMALS, "landrace")}


def people() -> list:
    return [(n["slug"].removeprefix("spyder_scoop_"), n["x"], n["y"]) for n in g.npcs()]


def alone(slug: str) -> None:
    """This animal stands still, and the others don't get in the way."""
    for other in ANIMALS:
        if other != slug:
            g.set_variables({f"scoop{other}": "yes"})
            g.action("remove_npc", f"spyder_scoop_{other}")
    g.action("char_wander", f"spyder_scoop_{slug}", 0)
    g.step(60)


def fight(slug: str, shot: str | None = None) -> None:
    for _ in range(5):
        try:
            g.talk(f"spyder_scoop_{slug}")
            break
        except DriverError:  # It walked into the way.
            g.step(60)
    print("says", g.read_dialogs(shot=shot))
    g.wait_turn()
    if shot:
        g.shot(f"{shot}-battle")
    print("battle", [(m["slug"], m["level"]) for m in g.combat()["enemy"]["party"]])
    if end == "run":
        for _ in range(8):
            if not g.combat():
                break
            g.choose("run")
            g.step(200)
            if g.combat():
                g.wait_turn()
    else:
        print(g.play_battle())


if mode == "landrace":
    before = g.party()
    fight("landrace", "landrace" if end == "win" and not args else None)
    follow(g, "gone" if not args else "")
    g.step(200)
    g.wait_free()
    print("then", g.map, g.tile, "sets", scoop(), "people", people())
    if end != "win":
        g.teleport(HOME, (9, 8), "right")
        g.wait_free()
        g.step(20)
        print("next visit", people())
    if "first" in args:
        # On to the door, with Arachne gone and never beaten. In upstream the game ends here.
        path = g.find_path([(11, 3)])
        print("way to the door", path, flush=True)
        try:
            for letter in path:
                g.walk_one(letter)
        except AssertionError as error:
            print("upstream stops with AssertionError at", g.tile, error)
        print("map", g.map, g.tile)
if mode == "animal":
    slug = args[0]
    alone(slug)
    fight(slug, slug if end == "win" else None)
    follow(g, "")
    g.step(200)
    g.wait_free()
    print("then", g.map, g.tile, "sets", scoop(), "people", people())
if mode == "twins":
    print("the two", [p for p in people() if p[0] in ("lapinoua", "lapinoub")])
    for frame in range(12):
        g.step(60)
        print([p[1:] for p in people() if p[0] in ("lapinoua", "lapinoub")], end=" ")
    print()
    # Both on one tile, as when the map opens.
    alone("lapinoub")
    g.set_variables({"scooplapinoua": None})
    g.wait_until(lambda: g.client.get_npc("spyder_scoop_lapinoua") is not None, "the other one")
    g.action("char_wander", "spyder_scoop_lapinoua", 0)
    g.step(60)
    print("now", [p for p in people() if p[0].startswith("lapinou")])
    fight("lapinoua")
    follow(g, "")
    g.step(60)
    print("then sets", scoop(), "people", [p for p in people() if p[0].startswith("lapinou")])
print("errors", sorted(set(g.errors)))
