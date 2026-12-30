"""capture.py <scene>: lose a battle, and follow the player until everything is quiet. See SCENES."""

import signal
import sys
from typing import Any

from driver import DriverError, Game
from timeline import look

# End the run if it hangs. SDL swallows a plain kill, but not this signal.
signal.alarm(300)

PAPER = ("spyder_bedroom.tmx", 3, 4)
CAFE = ("spyder_cotton_cafe.tmx", 1, 10)
LEATHER = ("spyder_leather_center.tmx", 6, 7)
INN = ("spyder_wayfarer_inn1.tmx", 11, 9)
R2 = "spyder_route2"
# scene: (map, tile, how the battle comes, faint point). A step letter walks, "here" means the tile itself
# starts it, "press" presses A, "talk <slug>" talks, "wild" is a wild battle.
SCENES: dict[str, tuple] = {
    "wild": ("spyder_route1", (20, 18), "wild", PAPER),
    "wild-no-point": ("spyder_route1", (20, 18), "wild", None),
    "roddick-no-point": (R2, (6, 3), "talk spyder_route2_roddick", None),
    "wild-cafe": (R2, (6, 3), "wild", CAFE),
    "roddick-sight": (R2, (6, 7), "l", PAPER),
    "roddick-talk": (R2, (6, 3), "talk spyder_route2_roddick", PAPER),
    "marion-sight": (R2, (21, 12), "r", PAPER),
    "marion-talk": (R2, (23, 9), "talk spyder_route2_marion", PAPER),
    "graf-sight": (R2, (28, 7), "r", PAPER),
    "graf-talk": (R2, (30, 3), "talk spyder_route2_graf", PAPER),
    "billie": (R2, (2, 8), "l", PAPER),
    "clinic": (R2, (6, 7), "l", LEATHER),
    "clinic-poor": (R2, (6, 7), "l", LEATHER),
    "clinic-door": (R2, (6, 7), "l", LEATHER),
    "same-map": ("spyder_wayfarer_inn1", (13, 3), "talk spyder_wayfarer1_victor", INN),
    "dojo": ("spyder_dojo3", (10, 9), "talk spyder_dojo_saturn", LEATHER),
    "mal": ("spyder_dragonscave", (11, 9), "here", LEATHER),
    "electra": ("spyder_routeb", (16, 36), "here", LEATHER),
    "zoolander": ("spyder_route3", (6, 20), "talk spyder_route3_zoolander", INN),
    "wanda": ("spyder_route3", (32, 18), "here", INN),
    "hospital": ("spyder_candy_hospital3", (5, 7), "press", LEATHER),
    "scoop": ("spyder_scoop3", (6, 11), "here", ("spyder_scoop2.tmx", 4, 4)),
    "route4-billie": ("spyder_route4", (3, 6), "here", CAFE),
    "radiotower": ("spyder_radiotower", (9, 17), "u", LEATHER),
}


ONCE = ("mal", "electra", "zoolander", "wanda", "hospital", "scoop", "route4-billie")


def follow(seconds: float, quiet: int = 90, shots: bool = False) -> None:
    """Print each change of what the player sees and of the party, and press A at each page."""
    before: dict[str, Any] = {}
    still = 0
    for _ in range(int(seconds * 60)):
        if g.dialog() is not None and g.client.current_state.name == "DialogState":
            g.finish_text()
        now = look(g)
        now = {k: now[k] for k in ("map", "player", "states", "fading", "text", "npcs", "tint")}
        now["npcs"] = sorted(slug for slug, _, _ in now["npcs"] if slug != "wild_encounter")
        now["party"] = [(m["slug"], m["hp"], m["status"]) for m in g.party()]
        now["money"], now["music"] = g.state()["money"], g.state()["music"]
        now["events"] = [e["name"] for e in g.event_log[mark[0]:]]
        mark[0] = len(g.event_log)
        changed = {k: v for k, v in now.items() if v != before.get(k) and (k != "events" or v)}
        if changed:
            print(f"  {g.frame - start[0]:5}", changed)
        before = now
        if now["text"]:
            g.press("a")
        elif g.menu():
            return
        else:
            g.step()
        still = still + 1 if g.is_free() and not g.busy_events() and not changed else 0
        if still > quiet:
            return
    print("  still going after", seconds, "s")


def begin() -> None:
    how = SCENES[scene][2]
    if how == "wild":
        g.run_event("wild_encounter grintot,20")
    elif how.startswith("talk"):
        g.talk(how.split()[1])
    elif how == "press":
        g.press("a")
    elif how != "here":
        g.walk_one(how)
    for _ in range(3000):
        if g.combat() is not None:
            return
        if g.dialog() is not None:
            print("  before the battle:", g.read_dialogs())
        else:
            g.step()
    raise DriverError(f"no battle; {g.brief()}")


def lose() -> None:
    begin()
    g.wait_turn()
    print("  foe", [(m["slug"], m["level"]) for m in g.combat()["enemy"]["party"]])
    finish()


def finish() -> None:
    """Fight on with 1 HP each until the battle is lost."""
    hurt()
    while g.combat() is not None and g.client.current_state.name != "WorldState":
        if g.menu():
            menu = g.wait_menu()
            if menu["state"] == "MainCombatMenuState":
                g.choose("fight")
            else:
                g.press("a", after=20)
        g.step()


def hurt() -> None:
    """Leave each monster of the player 1 HP, so that the first hit ends the battle."""
    for monster in g.player.monsters:
        monster.current_hp = 1


def values() -> dict:
    v = g.variables()
    return {k: v.get(k) for k in ("battle_last_result", "battle_last_winner", "party_lost_hp", "route2billie",
                                 "kernelquest", "dragonscavemal", "routebelectra", "hospitalcure", "route4billie") if v.get(k) is not None}


scene = sys.argv[1]
where, tile, how, point = SCENES[scene]
start, mark = [0], [0]
g = Game(map=where, tile=tile, facing="up", party=[("rockitten", 5), ("nut", 5)], items={"potion": 2},
         variables={"tuintro": "yes"} if scene == "dojo" else None, money=30 if scene == "clinic-poor" else 500)
if point:
    g.action("set_teleport_faint", "player", *point)
print(scene, "at", g.map, g.tile, "faint point", point, "money", g.state()["money"], "npcs", len(g.npcs()))
lose()
g.sound_log.clear()
start[0], mark[0] = g.frame, len(g.event_log)
print("the battle is over:")
follow(12 if scene == "wild-no-point" else 40)
g.step(30)
if scene in ("wild", "wild-no-point", "wild-cafe", "clinic", "same-map", "scoop"):
    g.shot(scene)
s = g.state()
print("wakes at", s["map"], s["tile"], s["facing"], "money", s["money"], "items", g.items(), "free", g.is_free(),
      "open", g.exits(g.tile), "look", g.player.appearance_manager.state.sprite_name)
print("party", [(m["slug"], m["level"], m["hp"], m["max_hp"], m["exp"], m["status"]) for m in g.party()])
print("plague", [{k: v.name for k, v in m.plague._plagues.items()} for m in g.player.monsters])
print("variables", values(), "sounds", g.sound_log)


def door() -> None:
    """Walk out with real keys. Do not use teleport(): on the same map it doubles the events that load_yaml adds."""
    print("the way out:")
    out = next(d for d in g.teleports(active_only=True))
    g.walk_to(out["x"], out["y"] - 1)
    start[0], mark[0] = g.frame, len(g.event_log)
    g.walk_one("d")
    follow(20)
    print("  now at", g.map, g.tile, [m["hp"] for m in g.party()])


def nurse() -> None:
    g.wait_free()
    g.walk_to(5, 6)
    g.turn("up")
    money = g.state()["money"]
    hurt()
    print("  events named Talk Nurse:", [e.name for e in g.client.map_manager.events].count("Talk Nurse"))
    g.press("a")
    for answer in range(12):
        start[0], mark[0] = g.frame, len(g.event_log)
        follow(30)
        g.step(20)
        if not g.menu():
            break
        print("   ", g.menu()["options"], "-> yes")
        g.choose("yes")
    bill = {k: b.amount for k, b in g.player.money_controller.money_manager.bills.items()}
    print("  answers", answer, "party", [(m["hp"], m["max_hp"]) for m in g.party()], "money", money, "->",
          g.state()["money"], "bill", bill, "states", g.client.current_state.name, "free", g.is_free())
    if not g.is_free():
        g.shot(scene + "-stuck")
        print("errors", len(g.errors))
        raise SystemExit


if scene.startswith("clinic"):
    if scene == "clinic-door":
        door()
    print("nurse, visit 1:" if scene != "clinic-door" else "nurse, visit 2:")
    nurse()
    door()
    for visit in (2, 3):
        # Back in by the door of the town, with the party hurt again.
        g.walk_one("u")
        g.wait_until(lambda: g.map == "spyder_leather_center" and g.is_free(), "the clinic")
        print(f"nurse, visit {visit if scene != 'clinic-door' else visit + 1}:")
        nurse()
        door()
elif point and scene not in ("same-map", "dojo", "radiotower", *ONCE):
    print("back to the same place:")
    g.teleport(where, tile, "up")
    g.wait_free()
    print("  npcs", [(n["slug"], n["x"], n["y"]) for n in g.npcs()])
    if how == "wild":
        g.step(120)
        print("  free", g.is_free())
    else:
        begin()
        g.wait_turn()
        print("  the battle comes again:", [(m["slug"], m["level"], m["hp"]) for m in g.combat()["enemy"]["party"]],
              "mine", [(m["slug"], m["hp"]) for m in g.party()])
        print("lost again:")
        finish()
        start[0], mark[0] = g.frame, len(g.event_log)
        follow(40)
        print("  wakes at", g.map, g.tile, [m["hp"] for m in g.party()], "money", g.state()["money"], "free", g.is_free())
elif scene == "roddick-no-point":
    print("talks to Roddick again, with a fainted party:")
    g.press("a")
    start[0], mark[0] = g.frame, len(g.event_log)
    follow(20)
    combat = g.combat()
    print("  battle", combat and [(m["slug"], m["level"]) for m in combat["enemy"]["party"]], "states",
          [s.name for s in g.client.active_states], "free", g.is_free(), "mine", [m["hp"] for m in g.party()], "menu", g.menu())
elif scene in ONCE:
    print("back there, healed:")
    g.action("set_monster_health")
    g.action("set_monster_status")
    g.teleport(where, tile, "up")
    if how == "press" or how.startswith("talk"):
        g.wait_free()
        g.talk(how.split()[1]) if how.startswith("talk") else g.press("a")
    start[0], mark[0] = g.frame, len(g.event_log)
    follow(12)
    print("  battle", g.combat() is not None, "items", g.items(), "npcs", [n["slug"] for n in g.npcs()])
elif scene in ("dojo", "same-map"):
    print("afterwards", "items", g.items(), "npcs", [(n["slug"], n["x"], n["y"]) for n in g.npcs()])
print("errors", sorted(set(map(str, g.errors))), len(g.errors))
