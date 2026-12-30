"""Helpers that look at a screen: its texts and their places, texts that collide, and keys."""

from __future__ import annotations

import json
from typing import Any

from driver import Game
from pygame import Rect


def _scale(g: Game) -> float:
    return g.client.screen.get_width() / 256


def texts(g: Game) -> list[tuple[str, Rect]]:
    """Each text of a pygame-menu screen, with the box of its visible pixels in display pixels."""
    found = []
    for widget in g.client.current_state.menu.get_widgets():
        title, surface = widget.get_title(), widget.get_surface()
        if not title or surface is None or not widget.is_visible():
            continue
        place = widget.get_rect(apply_padding=False, to_real_position=True)
        found.append((title, surface.get_bounding_rect().move(place.topleft)))
    return found


def collisions(g: Game) -> list[str]:
    """Texts that cover each other or leave the display. A picture must confirm each of them."""
    scale, screen, found = _scale(g), g.client.screen.get_rect(), texts(g)
    result = [f"outside: {title}" for title, box in found if not screen.contains(box)]
    for i, (title, box) in enumerate(found):
        for other, other_box in found[i + 1 :]:
            both = box.clip(other_box)
            if both.width >= scale and both.height >= scale:
                result.append(f"overlap {both.width / scale:.0f}x{both.height / scale:.0f}: {title} / {other}")
    return result


def look(
    g: Game, name: str, shot: bool = True, places: bool = False, full: bool = False, check: bool = True
) -> None:
    """Print the state, the options and what collides; save a picture, `full` as in Game.shot.

    `check=False` for a list that scrolls: its hidden lines have no real place.
    """
    g.step(30)
    if shot:
        g.shot(name, full)
    state = g.client.current_state
    print(f"{name}: {state.name}", json.dumps(g.menu(), ensure_ascii=False))
    if hasattr(state, "menu") and hasattr(state.menu, "get_widgets"):
        scale = _scale(g)
        for title, box in texts(g):
            if places:
                print("   ", [round(v / scale) for v in box], repr(title))
        for problem in collisions(g) if check else ():
            print("    !", problem)


def where(g: Game) -> dict[str, Any]:
    menu = g.menu()
    state = g.client.current_state.name
    if not menu:
        return {"state": state, "dialog": g.dialog()}
    index = menu["selected"]
    return {"state": state, "cursor": menu["options"][index] if index >= 0 else None}


_heard: list[str] = []


def _listen_to_pygame_menu() -> None:
    from pygame_menu.sound import SOUND_TYPE_WIDGET_SELECTION, Sound

    if getattr(Sound, "_watched", False):
        return
    real = Sound.play_sound_type

    def play(self: Any, kind: str) -> Any:
        if kind == SOUND_TYPE_WIDGET_SELECTION:  # The only kind that upstream gives a sound.
            _heard.append("menu cursor")
        return real(self, kind)

    Sound.play_sound_type, Sound._watched = play, True


def keys(g: Game, *buttons: str, after: int = 30) -> None:
    """Press each key; print where that leads and what it sounds like."""
    _listen_to_pygame_menu()
    for button in buttons:
        g.sound_log.clear()
        _heard.clear()
        g.press(button, after=after)
        sounds = [s["sound"] for s in g.sound_log] + _heard
        print(f"  {button} ->", json.dumps(where(g), ensure_ascii=False), sounds)
