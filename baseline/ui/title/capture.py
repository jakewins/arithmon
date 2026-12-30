"""One Game per process: capture.py intro | menus | battle | new-game | exit"""

import sys

from driver import Game
from screens import keys, look, where

part = sys.argv[1]
g = Game(title=True, scale=5)


def states() -> list[str]:
    return [state.name for state in g.client.active_states]


def wait_for(name: str, seconds: int = 40) -> None:
    start = g.frame
    while g.client.current_state.name != name and g.frame - start < seconds * 60:
        g.step()
    print("  waited", round((g.frame - start) / 60, 1), "s ->", where(g))


if part == "intro":
    print("music", g.client.current_music.current_song)
    look(g, "intro")
    g.step(60 * 20)
    print("20 s later", where(g))
    keys(g, "up")
    look(g, "title", places=True)
    print("music", g.client.current_music.current_song)
    print("no key on the title:")
    wait_for("IntroState")
    keys(g, "menu")
    print("a key each 10 s:")
    for _ in range(3):
        g.step(600)
        keys(g, "down")
    print("a screen was opened and closed, then no key:")
    g.choose("options")
    keys(g, "b")
    wait_for("IntroState")

if part == "menus":
    keys(g, "a", *["down"] * 5, "up", "left", "right", "b", "menu")
    g.choose("battle")
    look(g, "battle-level", places=True)
    keys(g, *["down"] * 5, "left", "right", "b")
    g.choose("minigame")
    look(g, "minigame-level")
    keys(g, "a")
    look(g, "minigame", places=True)
    keys(g, "right", "left", "down")
    answers = g.menu()["options"]
    right = g.client.current_state.tuxemon.slug.title()
    wrong = next(a for a in answers if a != right)
    print("answers", answers, "right:", right)
    g.choose(wrong)
    look(g, "minigame-wrong")
    keys(g, "b", "a")
    g.choose(right)
    look(g, "minigame-next")
    keys(g, "b", "b")
    g.choose("minigame")
    g.choose("hard")
    look(g, "minigame-hard", places=True)
    keys(g, "b", "b")

if part == "battle":
    keys(g, "a")
    g.choose("battle")
    g.choose("expert")
    for _ in range(12):
        g.step(120)
        print("  ", states(), repr(g.dialog()), g.menu() and g.menu()["options"])
        if g.menu():
            break
        g.press("a")
    g.shot("battle")

if part == "new-game":
    keys(g, "a", "a")
    g.step(120)
    print(states())
    look(g, "campaign", places=True)
    keys(g, "down", "down", "down", "b", "up")
    g.choose("tuxemon: spyder and the cathedral")
    g.step(240)
    print(where(g))

if part == "exit":
    keys(g, "a", "up", "a")
    print("the game is", g.client.state.value)

print("errors", g.errors)
