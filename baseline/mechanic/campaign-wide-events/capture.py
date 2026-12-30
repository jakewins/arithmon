"""capture.py runs|status|states|info|save|cheat: what the events of maps/spyder.yaml do, and when. See BASELINE.md."""

import sys
from pathlib import Path

import yaml
from driver import Game

CAMPAIGN = yaml.safe_load(Path("upstream/mods/tuxemon/maps/spyder.yaml").read_text())["events"]
R1, HALL = "spyder_route1", "spyder_downstairs"


def new(**kw) -> Game:
    base = dict(map=R1, tile=(20, 18), party=[("rockitten", 5), ("nut", 5)], items={"potion": 2})
    return Game(**{**base, **kw})


def report(what: str, act) -> None:
    """Print the campaign's events that started while `act` ran, with how often, and the variables that changed."""
    before, first = g.variables(), len(g.event_log)
    act()
    ran: dict[str, int] = {}
    for event in g.event_log[first:]:
        if event["name"] in CAMPAIGN:
            ran[event["name"]] = ran.get(event["name"], 0) + 1
    changed = {k: v for k, v in g.variables().items() if before.get(k) != v}
    print(f"{what}: ran {ran}; changed {changed}")


def loaded() -> str:
    names = [e.name for e in g.client.map_manager.events]
    return f"{g.map}: {sum(n in CAMPAIGN for n in names)} of {len(CAMPAIGN)} campaign events, {len(names)} in all"


def runs() -> None:
    for where, tile in ((R1, (20, 18)), (HALL, (4, 5)), ("spyder_leather_center", (6, 7))):
        report(f"arrive on {where}", lambda: (g.teleport(where, tile, "down"), g.wait_free()))
        print("  ", loaded())
    report("teleport again to the same map", lambda: (g.teleport("spyder_leather_center", (6, 7), "up"), g.wait_free()))
    g.teleport(R1, (20, 18), "down")
    g.wait_free()
    report("stand for 5 s", lambda: g.step(300))
    report("a wild battle up to the menu", lambda: (g.run_event("wild_encounter grintot,5"), g.wait_turn()))
    report("5 s at the battle menu", lambda: g.step(300))


def status() -> None:
    first = g.player.monsters[0]
    print("money", g.state()["money"], "party_lost_hp", g.variables().get("party_lost_hp"))
    first.current_hp -= 7
    report("hurt by 7, standing for 1 s", lambda: g.step(60))
    report("open the menu", lambda: g.press("menu", after=60))
    first.current_hp -= 3
    report("hurt by 3 more with the menu open", lambda: g.step(60))
    first.current_hp = first.hp
    report("healed with the menu open", lambda: g.step(60))
    report("close the menu", lambda: g.press("b", after=60))


def states() -> None:
    """Which state counts as current at each moment."""
    def note(what: str) -> None:
        print(f"{what}: current state {g.client.current_state.name}")

    note("standing")
    g.press("menu", after=30)
    note("menu open")
    g.press("b", after=30)
    g.action("transition_teleport", "player", HALL + ".tmx", 4, 5, 0.3)
    last = ""
    for frame in range(120):
        g.step()
        name = g.client.current_state.name
        if name != last:
            print(f"  changing maps, frame {frame}: {name}")
        last = name
    g.run_event("wild_encounter grintot,5")
    last = ""
    for frame in range(900):
        name = g.client.current_state.name
        if name != last:
            print(f"  battle, frame {frame}: {name}")
        last = name
        if g.menu():
            break
        g.step()


def info() -> None:
    iid = g.player.monsters[0].instance_id.hex
    g.set_variables({"sold": iid})
    for attribute in ("level", "name", "slug", "current_hp", "gender", "owner_steps", "owner_name"):
        report(f"info sold,{attribute}", lambda: (g.action("info", "sold", attribute), g.step(2)))
    g.set_variables({"sold": "none"})
    report("info sold,level without a monster", lambda: (g.action("info", "sold", "level"), g.step(2)))


def save() -> None:
    g.action("set_teleport_faint", "player", "spyder_bedroom.tmx", 6, 5)
    g.set_variables({"mark": "kept"})
    g.set_time(23)
    g.step(30)
    print("before", g.map, g.tile, loaded())
    g.action("save_game", 1)
    print("text", g.read_dialogs())
    g.set_variables({"mark": "changed"})
    g.teleport(HALL, (4, 5), "down")
    g.wait_free()
    first = len(g.event_log)
    g.action("load_game", 1)
    for _ in range(120):
        g.step()
    names = [e["name"] for e in g.event_log[first:]]
    print("after", g.map, g.tile, "mark", g.variables().get("mark"), loaded())
    print("ran", sorted({n for n in names if n in CAMPAIGN}), "others", sorted({n for n in names if n not in CAMPAIGN}))
    faint = g.player.teleport_faint
    print("faint point", faint.map_name, faint.x, faint.y, "free", g.is_free())
    for monster in g.player.monsters:
        monster.current_hp = 0
    g.step(150)
    print("all fainted ->", g.map, g.tile, [m["hp"] for m in g.party()], "free", g.is_free())


def cheat() -> None:
    print("name", g.player.name, "party", [(m["slug"], m["level"]) for m in g.party()])
    g.player.name = "ApexPlayer"
    report("named ApexPlayer with one monster", lambda: g.step(120))
    print("party", [(m["slug"], m["level"]) for m in g.party()])


scene = sys.argv[1]
g = new(party=[("rockitten", 5)]) if scene == "cheat" else new()
globals()[scene]()
print("errors", sorted(set(map(str, g.errors))), len(g.errors))
