"""capture.py menus | xero | water | look <gender option> <look option>: a new game from the title screen.

`menus` goes from the title to the bedroom, with the cancel key on each menu. `look` takes the shortest
way for one look, then shows it on the map in four directions and in a battle.
"""

import sys

from driver import POST_INTRO, Game
from walkability import take_control

SPYDER = "tuxemon: spyder and the cathedral"
which = sys.argv[1]
g = Game(title=True, scale=5)


def tell(what: str) -> None:
    menu = g.menu()
    print(f"{what}: frame {g.frame} map {g.map} {g.tile} {g.player.facing.value}, "
          f"states {list(g.client.active_state_names)}, music {g.client.current_music.current_song}")
    if menu:
        rect = getattr(g.client.current_state, "rect", None)
        print("   ", menu["options"], "selected", menu["selected"], rect or "")
    print("   ", {k: v for k, v in g.variables().items() if k.endswith(("choice", "intro"))},
          "name", g.player.name, "gender", g.player.gender,
          "sprite", g.player.appearance_manager.state.sprite_name,
          "battle", g.player.appearance_manager.state.combat_sheet)


if which == "menus":
    g.shot("title")
    print("title music", g.client.current_music.current_song)
    g.press("a", after=30)
    print("title menu", g.menu())
    g.shot("title-menu")
    g.choose("new game")
    g.player = g.session.player
    for name, option in (("campaign", SPYDER), ("gender", "male"), ("look-male", "white male")):
        g.wait_menu()
        tell(name)
        g.shot(name)
        g.press("b", after=0)
        for _ in range(60):
            if g.menu() is None:
                print("    cancel: no menu at frame", g.frame)
                break
            g.step()
        g.wait_menu()
        tell(f"{name} after cancel")
        g.choose(option)
    g.wait_until(lambda: g.map == "spyder_bedroom", "the bedroom")
    g.finish_text()
    tell("bedroom")
    g.shot("bedroom")
    print("money", g.state()["money"], "party", g.party(), "items", g.items())
    print("events", [(e["frame"], e["name"]) for e in g.event_log])
elif which in ("xero", "water"):
    g.new_game()
    g.choose({"xero": "tuxemon: xero", "water": "tuxemon: waves of chaos"}[which])
    g.choose("male")
    g.choose("white male")
    g.step(120)
    tell(which)
    print("    dialog", g.dialog())
else:
    gender, look = sys.argv[2:]
    name = look.replace(" ", "-")
    g.new_game()
    g.choose(SPYDER)
    g.choose(gender)
    menu = g.wait_menu()
    print(gender, "->", menu["options"])
    if look == menu["options"][0].lower():
        g.shot(f"look-{gender}")
    g.choose(look)
    g.wait_until(lambda: g.dialog() is not None, "the question in the bedroom")
    tell(look)
    g.read_dialogs()
    g.choose("yes")
    g.wait_until(lambda: g.map == "spyder_paper_scoop" and g.dialog() is not None, "the scoop")
    take_control(g)
    g.set_variables(POST_INTRO)
    g.client.event_engine.resume()
    g.teleport("spyder_paper_town", (20, 14))
    view, at = g.client.map_manager.current_map.renderer.view_rect, g.tile
    corner = at[0] * 16 - view.x // 5 - 8, at[1] * 16 - view.y // 5 - 24
    pg = g._pg
    strip = pg.Surface((32 * 4, 48))
    for i, facing in enumerate(("down", "left", "right", "up")):
        g.face(facing)
        g.step(4)
        frame = pg.image.load(str(g.shot("frame")))
        strip.blit(frame, (32 * i, 0), (*corner, 32, 48))
    (g.out / "frame.png").unlink()
    pg.image.save(strip, str(g.out / f"map-{name}.png"))
    g.action("add_monster", "rockitten", 5)
    g.run_event("set_environment grass", "wild_encounter cardiling,3")
    for i in range(400):
        g.step()
        if i == 150:
            g.shot(f"battle-{name}")
print("errors", g.errors)
