"""The queue in the scoop: a new game, the skipped intro, the whole scene and the first steps after it."""

from pathlib import Path

from driver import Game
from timeline import look

NAMES = ("choice_phase", "myintrochoice", "billie_choice", "areyousure", "intro_scoop")


def variables() -> dict:
    return {k: g.variables().get(k) for k in NAMES}


def follow(done, shots: dict[str, str] = {}) -> None:
    """Print each move, turn, text and lock until `done()`, and press A at each full page."""
    before: dict = {}
    while not done():
        if g.dialog() is not None and g.client.current_state.name == "DialogState":
            g.finish_text()
        now = look(g)
        parts = {"map": now["map"], "player": now["player"][:2], "text": now["text"],
                 "states": now["states"]}
        parts |= {slug: (at, facing) for slug, at, facing in now["npcs"]}
        changes = {k: parts.get(k, "gone") for k in {**parts, **before} if parts.get(k, "gone") != before.get(k, "")}
        if changes:
            print(f"  {g.frame - start:5}", changes)
            for sign, name in shots.items():
                if sign in str(changes) and not (g.out / f"{name}.png").exists():
                    g.shot(name)
        before = {k: parts.get(k, "gone") for k in {**parts, **before}}
        if now["text"]:
            g.press("a")
        else:
            g.step()


for old in Path(__file__).parent.glob("*.png"):
    old.unlink()
g = Game(title=True)
g.new_game()
for option in ("tuxemon: spyder and the cathedral", "male", "white male"):
    g.choose(option)
g.wait_until(lambda: g.dialog() is not None, "the question")
g.read_dialogs()
g.choose("yes")
g.wait_until(lambda: g.map == "spyder_paper_scoop", "the scoop")
start = g.frame
print("arrives", g.tile, g.player.facing.value, "npcs", g.npcs(), "music", g.state()["music"])
print("sprites", {n.slug: n.appearance_manager.state.sprite_name for n in g.client.npc_manager.npcs.values()})
follow(lambda: g.menu() is not None,
       {"What a great": "queue", "Just fill": "form"})
print("name menu", g.client.current_state.name, variables(), g.player.name)
g.step(30)
g.highlight("B")
for press in ("first", "second"):
    g.press("a")
    print(f"the {press} press on B gives", g.client.current_state.input_controller.current_string)
g.highlight("END")
g.press("a")
follow(lambda: g.menu() is not None)
print("monster menu", g.client.current_state.name, variables())
g.step(30)
# The first button of each monster is its name, the second is Pick. The first monster is Budaye.
g.press("b", after=20)
print("cancel leaves", g.client.current_state.name)
g.press("down", after=10)
g.press("a")
g.wait_until(lambda: g.client.current_state.name == "ChoiceState", "yes or no")
print("picked", variables(), g.wait_menu())
g.press("b")
g.step(40)
print("cancel at yes/no ->", g.client.current_state.name, variables())
g.choose("no")
g.wait_until(lambda: g.client.current_state.name == "ChoiceMonster", "the choice again")
print("after no", g.client.current_state.name, variables())
g.step(30)
g.press("right", after=10)
g.press("down", after=10)
g.press("a")
g.wait_until(lambda: g.client.current_state.name == "ChoiceState", "yes or no")
print("picked another", variables())
g.choose("yes")
print("after yes", variables())
follow(lambda: g.map == "spyder_bedroom",
       {"'spyder_billie': ((6, 10)": "billie-leaves",
        "not a Gold": "turned-away", "Please go home": "go-home"})
g.wait_free()
print("back at frame", g.frame - start, g.map, g.tile, g.player.facing.value, variables())
g.step(120)
s = g.state()
g.shot("home")
print("2 s later: free", s["free"], "events", s["events"], "music", s["music"], "party", s["party"],
      "money", s["money"], "name", g.player.name)
print("sounds", sorted({x["sound"] for x in g.sound_log}), "locked places",
      [e["name"] for e in g.event_log if e["frame"] > start + 2436])
g.walk_to(8, 2)
g.walk_one("l")
g.wait_free()
print("stairs", g.map, g.tile, g.errors)
print("events", [(e["frame"] - start, e["name"]) for e in g.event_log if e["frame"] > start - 300])
print("errors", g.errors)
