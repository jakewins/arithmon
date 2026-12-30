import json
import sys

from driver import Game

# One Game per process: run this with "when" and "load".
part = sys.argv[1]
start = {"map": "spyder_bedroom", "tile": (1, 4)} if part == "when" else {"tile": (14, 8)}
g = Game(**start, party=[("rockitten", 5), ("nut", 3)], items={"potion": 2})

from tuxemon.constants.paths import USER_GAME_SAVE_DIR as SAVES


def files():
    return sorted(p.name for p in SAVES.iterdir())


def facts():
    state = g.state()
    kept = ("map", "tile", "facing", "money", "items", "music", "time")
    return {k: state[k] for k in kept} | {
        "hp": [m["hp"] for m in g.party()],
        "status": [m["status"] for m in g.party()],
        "bond": [m.bond_handler.bond for m in g.player.monsters],
        "faint": g.player.teleport_faint.to_dict(),
        "variables": {
            k: v for k, v in g.variables().items() if k.startswith("qa_") or k in ("hour", "daytime")
        },
    }


def save_in_slot_1():
    g.press("menu")
    g.wait_menu()
    g.choose("save")
    g.wait_menu()
    g.press("a", after=20)
    if not g.dialog():
        g.choose("overwrite")
    print("dialog", g.dialog(), files())
    g.next_page()
    g.press("b", after=30)


def load_slot_1():
    g.wait_menu()
    g.choose("load")
    g.wait_menu()
    g.press("a", after=2)
    g.wait_free()
    g.step(60)


if part == "when":
    g.player.monsters[0].current_hp = 7
    g.walk("u")
    g.turn("left")
    g.press("a")
    print("bed", g.read_dialogs(), files(), facts())
    g.wait_free()
    door = next(d for d in g.teleports() if d["to_map"] == "spyder_downstairs")
    print("stairs", g.go_through(door), files())
    g.start_wild("nut", 2)
    print("battle", g.play_battle())
    g.wait_free()
    print("after the battle", files())
    g.run_event("autosave")
    g.step(60)
    print("autosave action", files(), "dialogs", [d["text"] for d in g.dialog_log[-1:]])

if part == "load":
    npcs = g.npcs()
    g.player.monsters[0].current_hp = 7
    g.player.monsters[0].bond_handler.bond = 55
    g.action("set_monster_status", "", "poison")
    g.action("set_teleport_faint", "player", "spyder_bedroom.tmx", 6, 5)
    g.action("set_variable", "qa_kept:one")
    g.walk("dd")
    g.face("left")
    g.step(5)
    print("saved", facts())
    save_in_slot_1()
    data = json.loads((SAVES / "slot1.save").read_text())
    data["screenshot"] = f"{len(data['screenshot'])} characters"
    print("file", json.dumps({k: v if isinstance(v, (str, int)) else sorted(v) for k, v in data.items()}))
    print("monster", sorted(data["npc_state"]["monsters"][0]))

    g.walk("l")
    g.action("add_item", "tuxeball", 3)
    g.action("set_money", "player", 9)
    g.action("set_variable", "qa_kept:two")
    g.action("set_variable", "qa_new:yes")
    g.player.monsters[0].current_hp = 70
    g.player.monsters[0].bond_handler.bond = 1
    g.teleport("spyder_bedroom", (5, 5))
    g.set_time(20)
    print("changed", facts())
    first_event = len(g.event_log)
    g.press("menu")
    load_slot_1()
    print("loaded in the world", facts())
    print("same NPC places", g.npcs() == npcs)
    print("events", [e["name"] for e in g.event_log[first_event:]])

    g.press("menu")
    g.wait_menu()
    g.choose("exit")
    g.step(60)
    load_slot_1()
    print("loaded from the title", facts())

    before = (SAVES / "slot1.save").read_text()
    g.press("menu")
    g.wait_menu()
    g.choose("exit")
    g.step(60)
    g.choose("new game")
    g.step(200)
    print("new game", g.map, g.menu())
    print("slot 1 is as before", files(), (SAVES / "slot1.save").read_text() == before)

print("errors", g.errors)
