"""capture.py same [lost] | full | places: what the monsters are like that come back, and who is not cured. See BASELINE.md."""

import json
import signal
import sys

from driver import Game
from timeline import follow

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
how = sys.argv[2] if len(sys.argv) > 2 else "won"
SICK, SHELTER, WARD = "spyderbite", "Kennel", "quarantine"
TEAM = [("rockitten", 30), ("budaye", 12), ("lambert", 20), ("nut", 7), ("agnite", 9), ("tweesher", 3)]
g = Game(map="spyder_candy_hospital1", tile=(3, 11), facing="left", party=[("rockitten", 100), *TEAM[1:]] if which == "places" else TEAM, items={"aardant": 1}, money=500, variables={"billie_choice": "budaye"}, scale=5)  # fmt: skip
g.wait_free()
g.action("set_teleport_faint", "player", "spyder_candy_center.tmx", 6, 7)


def me():
    return g.session.player


def ill(monster) -> str:
    return ",".join(v.value for v in monster.plague.current_plagues.values()) or "healthy"


def state(monster) -> dict:
    return json.loads(json.dumps(monster.get_state(), default=str))


def show(what: str) -> None:
    boxes = me().monster_boxes
    print(what, "| party", [(m.slug, ill(m)) for m in me().monsters], "| boxes", {k: [(m.slug, ill(m)) for m in v][:6] + ([f"{len(v)} in all"] if len(v) > 6 else []) for k, v in boxes.monster_boxes.items()})


def save_and_load() -> None:
    g.action("save_game", 1)
    g.step(30)
    g.press("a", after=30)
    g.action("load_game", 1)
    g.player = g.session.player
    g.step(150)
    g.wait_free()


def cure(end: str) -> None:
    """Billie's battle through the real event."""
    g.teleport("spyder_candy_hospital3", (5, 7), "up")
    g.wait_free()
    g.press("a", after=30)
    for _ in range(60 * 30):
        g.step()
        if g.combat() is not None:
            break
        if g.dialog() is not None:
            g.finish_text()
            g.press("a", after=20)
    print("  at the table:", g.brief())
    g.wait_turn()
    for m in me().monsters:
        m.current_hp = 1 if end == "lost" else m.hp
    if end != "lost":
        for m in g.client.combat_session.players[1].monsters:
            m.current_hp = 1
    print("the battle ends", g.play_battle(200), follow(g), g.map)
    g.step(120)


def pc(option: str) -> None:
    g.run_event("access_pc player")
    g.step(40)
    print("  pc:", g.menu()["options"])
    g.choose(option)
    g.step(40)
    print("  boxes:", g.menu()["options"])


def pick(shot: str = "") -> None:
    """The first monster of the ward, by the PC's menus."""
    pc("pick up tuxemon")
    g.choose(next(o for o in g.menu()["options"] if "shelter" not in o.lower()))
    g.step(30)
    g.shot(shot, full=True) if shot else None
    g.press("a", after=30)
    options = g.menu()["options"]
    print("  options:", options)
    if "pick" in [o.lower() for o in options]:
        g.choose("pick")
        g.step(30)
        print("  says", g.dialog())
    for _ in range(6):
        if g.is_free():
            break
        g.press("b" if g.dialog() is None else "a", after=30)
    g.wait_free()


if which == "same":
    first = me().monsters[0]
    first.name = "Tiger"
    first.current_hp = 5
    first.give_experience(37)
    me().monsters[1].current_hp = 0
    for i, m in enumerate(me().monsters):
        m.current_hp = max(0, m.current_hp - i)
    for m in me().monsters:
        m.plague.infect(SICK)
    before = {m.instance_id: state(m) for m in me().monsters}
    show("before")
    g.action("quarantine", "player", SICK, "in")
    show("taken")
    save_and_load()
    show("saved and loaded")
    g.action("add_monster", "rockat", 100)
    for place, at, slug in (("spyder_candy_hospital1", (3, 11), "spyder_hospital1_smith"), ("spyder_candy_hospital2", (3, 17), "spyder_hospital1_trafford")):
        g.teleport(place, at, "left")
        g.wait_free()
        print(g.brief(), g.npcs()[-3:])
        g.talk(slug)
        print(slug, g.read_dialogs())
        g.wait_free()
        g.step(60)
    show("after both scientists")
    save_and_load()
    cure(how)
    show("after the cure")
    save_and_load()
    show("saved and loaded")
    for i in range(4):
        pick("ward" if i == 0 else "")
    show("taken from the PC")
    for m in me().monsters:
        if m.instance_id not in before:
            continue
        a, b = before[m.instance_id], state(m)
        print(m.slug, "differs in", {k: (a.get(k), b.get(k)) for k in sorted(set(a) | set(b)) if a.get(k) != b.get(k)})
if which == "full":
    from tuxemon.monster.monster import Monster

    boxes = me().monster_boxes
    for m in me().monsters:
        m.plague.infect(SICK)
    g.action("quarantine", "player", SICK, "in")
    for slug, level in TEAM:
        g.action("add_monster", slug, level)
    if not boxes.has_box(SHELTER, "monster"):
        g.action("create_kennel", "player", SHELTER)
    while boxes.get_box_size(SHELTER, "monster") < 30:
        boxes.add_monster(SHELTER, Monster.spawn_base("nut", 5))
    show("party and shelter full")
    g.action("set_variable", "hospitalcure:yes")
    g.step(120)
    show("after the cure")
    pick("ward-party-full")
    pc("drop off tuxemon")
    ward = next(o for o in g.menu()["options"] if "shelter" not in o.lower())
    g.choose(next(o for o in g.menu()["options"] if "shelter" in o.lower()))
    g.step(20)
    print("  into the full shelter:", g.dialog())
    g.press("a", after=20)
    print("  then", g.menu() and g.menu()["options"])
    g.choose(ward)
    g.step(30)
    g.press("a", after=30)
    g.wait_free()
    show("one put into the ward")
    pick()
    show("one taken")
if which == "places":
    boxes, daycare = me().monster_boxes, me().daycare
    if not boxes.has_box(SHELTER, "monster"):
        g.action("create_kennel", "player", SHELTER)
    for m in me().monsters:
        m.plague.infect(SICK)
    print("ranks", [(m.slug, m.evolution_rank()) for m in me().monsters])
    g.action("add_monster", "ferricran", 30)
    print("the seventh goes to", {k: [(m.slug, ill(m)) for m in v] for k, v in boxes.monster_boxes.items()})
    for m in boxes.get_monsters(SHELTER):
        m.plague.infect(SICK)
    from tuxemon.monster.monster import Monster

    for slug in ("rockat", "jemuar", "ampystoma", "pantherafira", "budaye"):
        parent = Monster.spawn_base(slug, 30)
        parent.plague.infect(SICK)
        if daycare.add_parent(parent):
            print("the daycare takes", slug, "though it is", ill(parent))
            break
        print("the daycare refuses", slug, parent.evolution_rank())
    show("before")
    cure("won")
    show("after the cure")
    print("daycare", [(m.slug, ill(m)) for m in daycare.parents])
    save_and_load()
    print("daycare, saved and loaded", [(m.slug, ill(m)) for m in me().daycare.parents])
    me().daycare.withdraw_parents()
    show("fetched from the daycare")
    print("the table again:")
    g.teleport("spyder_candy_hospital3", (5, 7), "up")
    g.wait_free()
    g.press("a", after=40)
    print("  ", g.dialog(), g.is_free())
print("errors", sorted(set(g.errors)))
