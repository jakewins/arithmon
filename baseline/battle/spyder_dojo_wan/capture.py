"""capture.py win|lose <monk> | some <floor> <beaten> | yangchen | master <floor> win|lose: the monks of floors 2 and 3. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow
from trainers import main_modes, team, where

signal.alarm(110)  # SDL swallows a plain kill of a run that hangs.
mode = sys.argv[1]
MONKS = {"2": ("iroh", "yangchen", "kataro", "sokka", "toph"), "3": ("saturn", "hephastus", "hermes", "orion", "ares")}
MASTER = {"2": "wan", "3": "tu"}
floor = "2" if mode == "yangchen" else sys.argv[2] if mode in ("some", "master") else next(f for f, monks in MONKS.items() if sys.argv[2] in monks)
lose = mode == "lose" or sys.argv[-1] == "lose"
g = Game(map=f"spyder_dojo{floor}", tile=(11, 10), party=[("rockitten", 5)] if lose else [("rockitten", 90), ("nut", 90)],
         variables={"wanintro": "yes", "tuintro": "yes"})
g.wait_free()
if mode in ("win", "lose"):
    for m in g.player.monsters:
        m.current_hp = 300 if mode == "win" else m.hp
    main_modes(g, [mode, f"spyder_dojo_{sys.argv[2]}", *([sys.argv[2]] if sys.argv[2] in ("toph", "saturn") and mode == "win" else [])])
    print("hp", [(m["hp"], m["max_hp"]) for m in g.party()], "wakes at", g.map, g.tile)
master = f"spyder_dojo_{MASTER[floor]}"
if mode in ("some", "master"):
    # What the game notes after a win, without the fights.
    for monk in MONKS[floor][: int(sys.argv[3]) if mode == "some" else 5]:
        g.action("set_battle", "player", "won", f"spyder_dojo_{monk}")
if mode == "yangchen":
    # Yangchen after Kataro, whose event notes his monsters in iid_slot_0 and so on.
    g.action("add_monster", "hydrone", 20, "spyder_dojo_kataro", 5, 10)
    g.action("get_party_monster", "spyder_dojo_kataro")
    g.talk("spyder_dojo_yangchen")
    g.read_dialogs()
    for who in ("yangchen", "kataro"):
        print(who, [(m.slug, [t.slug for t in m.moves.current_moves]) for m in g.client.get_npc(f"spyder_dojo_{who}").monsters])
if mode == "some":
    g.talk(master)
    g.step(60)
    print(sys.argv[3], "beaten:", g.read_dialogs() if g.dialog() else "says nothing", "free", g.is_free())
if mode == "master":
    print("stands", where(g, master), "way to the stairs", g.find_path([(14, 9)]))
    g.action("set_teleport_faint", "player", "spyder_flower_center.tmx", 6, 7)
    g.talk(master)
    g.step(20)
    print(g.read_dialogs(shot=f"{MASTER[floor]}-before"))
    print("team", team(g, master))
    g.shot(f"{MASTER[floor]}-battle")
    if lose:
        for m in g.player.monsters:
            m.current_hp = 1
    money = g.state()["money"]
    print(g.play_battle(120))
    if lose:
        # Does the player wake up free?
        g.wait_until(lambda: g.map == "spyder_flower_center", "the centre", 60)
        g.step(600)
        print("ten seconds later", g.brief(), "free", g.is_free(), "locked", g.client.movement_manager.is_movement_allowed(g.player) is False)
        at = g.tile
        for button in ("left", "right", "up", "down"):
            g.press(button, hold=30, after=30)
        print("after the four arrow keys: moved", g.tile != at, g.tile)
        g.press("menu", after=30)
        print("after the menu key", [s.name for s in g.client.active_states])
        g.shot(f"{MASTER[floor]}-lost")
    else:
        follow(g)
        g.wait_free()
        g.step(120)
    print("money", g.state()["money"] - money, "at", g.map, g.tile, "master", where(g, master), "hp", [(m["hp"], m["max_hp"]) for m in g.party()])
    if not lose:
        print("way to the stairs", g.find_path([(14, 9)]))
        g.walk_to(13, 9)
        home = g.map
        g.key("right", True)
        g.wait_until(lambda: g.map != home, "upstairs", 10)
        g.key("right", False)
        g.step(60)
        print("stairs lead to", g.map, g.tile, g.player.facing.value)
print("errors", sorted(set(g.errors)))
