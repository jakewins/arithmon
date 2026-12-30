"""Follow what the player sees during a scene: prints a line each time that something changes."""

from __future__ import annotations

from typing import Any

from driver import Game


def look(g: Game) -> dict[str, Any]:
    """The parts of the picture that scene actions change."""
    client = g.client
    renderer = client.map_renderer
    camera = client.camera_manager.get_active_camera()
    scale = client.context.scale
    return {
        "map": g.map,
        "player": (g.tile, g.player.facing.value, g.player.appearance_manager.state.sprite_name),
        "tint": tuple(renderer.layer_color) if renderer.layer_color else None,
        "camera": tuple(round(v / scale) for v in camera.get_position()) if camera else None,
        "npcs": [
            (n.slug, n.tile_pos, n.facing.value)
            for n in client.npc_manager.npcs.values()
            if n is not g.player
        ],
        "bubbles": [n.slug for n in renderer.bubble_manager._bubbles],
        "states": [s.name for s in client.active_states if s.name != "BackgroundState"],
        "fading": g.session.world.transition_manager.in_transition,
        "text": (g.dialog() or "").strip(),
    }


def watch(g: Game, shot: str, seconds: float = 60, until_map: str = "") -> None:
    """Press A at each full page of text until the player is free, or to the first text on `until_map`.

    Saves each new look as shot-N."""
    before: dict[str, Any] = {}
    shots = 0
    quiet = 0
    for _ in range(int(seconds * 60)):
        if g.dialog() is not None and g.client.current_state.name == "DialogState":
            g.finish_text()
        now = look(g)
        changed = {k: v for k, v in now.items() if v != before.get(k, "")}
        if changed:
            shots += 1
            print(f"{shot}-{shots:02} frame {g.frame}", changed)
            g.shot(f"{shot}-{shots:02}")
        before = now
        if now["text"] and now["map"] == until_map:
            return
        if now["text"]:
            g.press("a")
        elif g.menu():
            return
        else:
            g.step()
        quiet = quiet + 1 if g.is_free() and not g.busy_events() else 0
        if quiet > 60:
            return
    raise RuntimeError(f"the scene did not end; {g.brief()}")


def follow(g: Game, name: str = "", seconds: float = 90, most: int = 0) -> list[str]:
    """Press A at each full page until the player is free, must choose, fights or gets another screen.

    Prints the route of each character between two pages, by its corners: "slug (15,8) up > (15,1) left".
    With `name`, saves each page as name-N. `most` stops it after so many pages. Returns the pages."""
    pages: list[str] = []
    routes: dict[str, list[str]] = {}
    was: dict[str, Any] = {}
    quiet = 0

    def flush() -> None:
        for slug, route in routes.items():
            if len(route) > 1:
                corners = [route[0]] + [
                    b for b, c in zip(route[1:], route[2:]) if b.split(" ")[1] != c.split(" ")[1]
                ]
                print(f"  {g.frame:5} {slug}", " > ".join([*corners, route[-1]]))
        routes.clear()

    for _ in range(int(seconds * 60)):
        if g.dialog() is not None and g.client.current_state.name == "DialogState":
            g.finish_text()
        now = {n["slug"]: f"({n['x']},{n['y']}) {n['facing']}" for n in g.npcs()}
        now["player"] = f"({g.tile[0]},{g.tile[1]}) {g.player.facing.value}"
        for slug in {**was, **now}:
            if slug not in now or (was and slug not in was):
                flush()
                print(f"  {g.frame:5} {slug}", f"appears {now[slug]}" if slug in now else "gone")
            elif was and now[slug] != was[slug]:
                routes.setdefault(slug, [was[slug]]).append(now[slug])
        was = now
        text = g.dialog()
        if text:
            flush()
            pages.append(text)
            print(f"  {g.frame:5} page {len(pages)}: {text!r}")
            if name:
                g.shot(f"{name}-{len(pages)}")
            g.press("a")
            if len(pages) == most:
                break
        elif g.menu() or g.combat() or g.client.current_state.name.endswith("InfoState"):
            break
        else:
            g.step()
        quiet = quiet + 1 if g.is_free() and not g.busy_events() else 0
        if quiet > 40:
            break
    else:
        raise RuntimeError(f"the scene did not end; {g.brief()}")
    flush()
    print(f"  {g.frame:5} then", g.client.current_state.name, "player", g.tile, g.player.facing.value)
    return pages
