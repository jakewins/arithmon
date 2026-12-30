"""One Game per process: capture.py world | title | keys"""

import sys

from driver import Game
from screens import keys, look, where

part = sys.argv[1]

if part == "title":
    g = Game(title=True, scale=5)
    keys(g, "a")
else:
    g = Game(scale=5)
    g.press("menu")
config = g.client.config


def settings() -> dict[str, object]:
    return {
        name: getattr(config, name)
        for name in ("music_volume", "sound_volume", "unit_measure", "hemisphere")
    } | {"locale": config.locale.slug, "muted": g.client.current_music.muted}


g.choose("options")

if part == "title":
    look(g, "title", places=True)
    keys(g, "up", "down", "left", "right")
    g.choose("language: en_us")
    look(g, "language", places=True)
    keys(g, "down", "up", "up", "b")
    g.choose("language: en_us")
    g.choose("german")
    print(where(g), settings())
    look(g, "title-german")

if part == "world":
    print(settings())
    look(g, "world", places=True)
    look(g, "world-full", full=True)
    for name in ("mute music", "music volume", "sound volume", "unit", "hemisphere"):
        g.highlight(name)
        print(name)
        for button in ("right", "left", "left", "a"):
            keys(g, button)
            print("    ", settings())
    look(g, "world-last")
    keys(g, "b")
    g.choose("options")
    print("again", g.menu()["options"][-5:], g.menu()["selected"])
    g.choose("language: en_us")
    g.choose("german")
    print(where(g), settings())
    look(g, "world-german")

if part == "keys":
    import pygame

    def tap(letter: str) -> None:
        code = getattr(pygame, f"K_{letter}")
        for kind in (pygame.KEYDOWN, pygame.KEYUP):
            pygame.event.post(pygame.event.Event(kind, key=code, unicode=letter, mod=0))
            g.step(4)
        g.step(20)

    def controls() -> dict[str, str]:
        return config.config_model.controls.model_dump()

    print(controls())
    g.choose("up key")
    look(g, "press-key", places=True)
    tap("i")
    print("i typed:", where(g), controls()["up"])
    g.highlight("right key")
    tap("i")
    print("i moves the cursor:", where(g))
    keys(g, "up")
    g.choose("down key")
    tap("i")
    print("i for down as well:", where(g), controls())
    g.highlight("right key")
    tap("i")
    print("i moves the cursor:", where(g))
    for button in ("down", "a", "menu"):
        g.choose("left key")
        keys(g, button)
        print("    the question got", button, where(g), controls()["left"])
        if g.client.current_state.name == "SetKeyState":
            tap("j")
    g.choose("options")
    g.choose("reset keys to default")
    print("reset:", where(g), controls())
    tap("i")
    print("i now:", where(g))
    keys(g, "up", "down")

print("errors", g.errors)
