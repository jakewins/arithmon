"""Which sound effect upstream plays, and when. There is no sound: this logs names, times and levels.

One Game per process, so name one scenario: cafe, menus, wild, trainer, swap, capture, status.
"""

import sys

from driver import FPS, Game

scenario = sys.argv[1] if len(sys.argv) > 1 else "cafe"
setups = {
    "cafe": {
        "map": "spyder_cotton_cafe",
        "tile": (0, 6),
        "facing": "up",
        "variables": {"visitedcottoncafe": "yes", "introdcottoncafe2": None},
    },
    "menus": {"map": "spyder_paper_town", "scale": 5},
    "wild": {"map": "spyder_route1", "tile": (10, 10), "party": [("rockitten", 8)]},
    "trainer": {"map": "spyder_paper_town", "party": [("rockitten", 20)]},
    "swap": {
        "map": "spyder_route1",
        "tile": (10, 10),
        # With two monsters upstream keeps TUXEMON grey.
        "party": [("rockitten", 8), ("budaye", 8), ("ignibus", 8)],
    },
    "capture": {
        "map": "spyder_route1",
        "tile": (10, 10),
        "party": [("rockitten", 8)],
        "items": {"tuxeball": 5},
    },
    "status": {"map": "spyder_route1", "tile": (10, 10), "party": [("rockitten", 15)]},
}
g = Game(**setups[scenario])

import pygame_menu.sound

play, play_type = g.client.sound_manager.play, pygame_menu.sound.Sound.play_sound_type


def play_and_note(slug):
    play(slug)
    g.sound_log[-1]["level"] = round(g.client.sound_manager.get_volume(), 2)


def menu_sound(self, kind):
    # These menus have their own sound player, with one file for moving the cursor.
    if kind == pygame_menu.sound.SOUND_TYPE_WIDGET_SELECTION:
        g.sound_log.append({"frame": g.frame, "sound": "(pygame menu) sound_menu_select"})
    return play_type(self, kind)


g.client.sound_manager.play = play_and_note
pygame_menu.sound.Sound.play_sound_type = menu_sound
shown = {"frame": 0}


def report(title):
    """Print the sounds and the texts since the last report, in order."""
    print(title)
    rows = [(s["frame"], f"SOUND {s['sound']} level {s.get('level', '-')}") for s in g.sound_log]
    rows += [(d["frame"], repr(d["text"])) for d in g.dialog_log]
    for frame, text in sorted(r for r in rows if r[0] > shown["frame"]):
        print(f"  {frame / FPS:7.2f}s {text}")
    shown["frame"] = g.frame


if scenario == "cafe":
    g.press("a")
    g.read_dialogs()
    report("talk to the barmaid")
    print(g.wait_menu())
    g.press("down")
    g.press("up")
    report("down and up in the choice")
    g.press("a")
    g.read_dialogs()
    g.wait_free()
    report("yes")
elif scenario == "menus":
    g.press("menu", after=40)
    report("open the world menu")
    print(g.menu())
    g.press("down")
    report("down")
    g.press("up")
    report("up")
    for _ in range(3):
        g.press("down")
    report("down three times, to LOAD")
    g.press("down")
    g.press("a", after=60)
    report("press A on OPTIONS")
    print(g.client.current_state.name, g.menu()["options"])
    for _ in range(4):
        g.press("up")
    g.step(30)
    g.shot("options")
    g.press("b", after=40)
    g.press("b", after=40)
    report("close both")
    g.talk("spyder_papertown_silver")
    g.step(120)
    report("talk to Silver")
    g.press("a", after=40)
    report("press A in the dialog")
elif scenario == "wild":
    g.start_wild("pairagrin", 6)
    report("start")
    g.choose("fight")
    report("open Fight")
    names = g.wait_menu()["options"]
    g.press("down")
    g.press("up")
    report(f"cursor down and up in {names}")
    g.choose(names[0])
    g.wait_turn()
    report(f"use {names[0]}")
    g.play_battle()
    report("rest of the battle")
elif scenario == "trainer":
    g.action("create_npc", "spyder_billie", 1, 1)
    for slug in ("budaye", "ignibus"):
        g.action("add_monster", slug, 3, "spyder_billie", 1, 1)
    g.start_trainer("spyder_billie")
    report("start")
    g.play_battle()
    g.read_dialogs()
    report("battle")
elif scenario == "swap":
    g.start_wild("pairagrin", 4)
    report("start")
    g.choose("tuxemon")
    print(g.wait_menu())
    g.choose("budaye")
    g.wait_turn()
    report("swap to Budaye")
elif scenario == "capture":
    g.start_wild("pairagrin", 6)
    report("start")
    for _ in range(4):
        g.choose("item")
        print(g.wait_menu()["options"])
        g.press("a", after=30)
        g.press("a", after=20)
        going = g.wait_turn()
        report("throw a tuxeball")
        if not going:
            break
elif scenario == "status":
    g.start_wild("pairagrin", 20)
    combat = g.client.combat_session
    foe = combat.field_monsters.get_monsters(combat.players[1])[0]
    report("start")
    from tuxemon.event.actions.set_monster_status import SetMonsterStatusAction

    for slug in ("poison", "burn", "noddingoff"):
        for monster in (foe, g.player.monsters[0]):
            monster.current_hp = monster.hp
        SetMonsterStatusAction.set_status(g.session, foe, None, 0)
        SetMonsterStatusAction.set_status(g.session, foe, slug, 0)
        g.use_technique()
        report(f"a turn with {slug}")
print("errors", sorted(set(g.errors)))
