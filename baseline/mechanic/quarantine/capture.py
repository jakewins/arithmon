"""capture.py gate <some|all|none> [box|nobox] | hospital <full|room> | cure <won|lost> | empty: monsters taken away and given back. See BASELINE.md."""

import signal
import sys

from driver import DriverError, Game

signal.alarm(560)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
how = sys.argv[2] if len(sys.argv) > 2 else ""
kennel = sys.argv[3] if len(sys.argv) > 3 else ""
SICK = "spyderbite"
TEAM = [("rockitten", 30), ("budaye", 12), ("lambert", 20), ("nut", 7), ("agnite", 9), ("tweesher", 3)]
START = {"gate": ("spyder_candy_town", (16, 1)), "hospital": ("spyder_candy_hospital1", (3, 11)), "cure": ("spyder_candy_hospital3", (6, 9)), "empty": ("spyder_route2", (10, 1))}
place, tile = START[which]
g = Game(map=place, tile=tile, facing="up", party=[("rockitten", 100), ("budaye", 100)] if which == "cure" else TEAM[:4 if which == "gate" else 6], money=500)
g.wait_free()


def ill(monster) -> str:
    return ",".join(v.value for v in monster.plague.current_plagues.values()) or "healthy"


def show(what: str) -> None:
    boxes = g.player.monster_boxes
    print(what, "| party", [(m.slug, m.level, ill(m)) for m in g.player.monsters], "| boxes",
          {k: [(m.slug, ill(m)) for m in v] for k, v in boxes.monster_boxes.items()}, "hidden", [k for k in boxes.monster_boxes if boxes.is_box_hidden(k, "monster")],
          {k: v for k, v in g.variables().items() if "confisc" in k or "quarantine" in k or k in ("party_sick", "cafe_done", "hospitalcure")})


def follow(seconds: int = 60, name: str = "") -> None:
    """Read every page, note where the player is, until the player is free for two seconds."""
    free, shots, at = 0, 0, None
    for _ in range(seconds * 60):
        g.step()
        if g.map != at:
            at = g.map
            print("  on", at, g.tile, "frame", g.frame)
        if g.dialog() is not None and g.client.current_state.name == "DialogState":
            g.finish_text()
            shots += 1
            print("  says", repr(g.dialog()))
            if name:
                g.shot(f"{name}-{shots}")
            g.press("a")
        elif g.combat() is not None and g.wait_turn():
            print("  battle", [(m["slug"], m["level"]) for m in g.combat()["enemy"]["party"]])
            for m in g.player.monsters:
                m.current_hp = 1 if how == "lost" else m.hp
            if how != "lost":
                for m in g.client.combat_session.players[1].monsters:
                    m.current_hp = 1
            print("  ends", g.play_battle())
        free = free + 1 if g.is_free() else 0
        if free > 120:
            return
    print("  NOT FREE AFTER", seconds, "s", g.brief())


if which == "gate":
    for i, m in enumerate(g.player.monsters):
        if how == "all" or (how == "some" and i != 1):
            m.plague.infect(SICK)
    if kennel in ("box", "empty"):
        g.action("add_monster", "nut", 5)
        extra = g.player.monsters[-1]
        g.player.monster_boxes.create_box("Kennel")
        g.player.party.transfer_monster_to_box(extra, "Kennel")
        if kennel == "empty":
            g.player.monster_boxes.remove_from_box("monster", "Kennel", extra)
    show("before")
    print("npcs", g.npcs()[:6])
    try:
        g.walk_one("d")
        g.walk_one("d")
    except DriverError as error:
        print("  walking:", str(error)[:120])
    try:
        follow(60, f"{how}-{kennel}" if kennel else how)
    except Exception as error:  # What a player would see is a stopped game.
        print("THE GAME STOPS:", type(error).__name__, error)
    show("after")
    print("at", g.map, g.tile, "free", g.is_free())
    if g.map == "spyder_candy_cafe":
        g.step(300)
        print("later", g.map, g.tile, "free", g.is_free(), [n for n in g.npcs()])
        for key in ("a", "b", "menu", "down"):
            g.press(key, after=60)
        print("after the keys", g.tile, g.menu() and g.menu()["options"], g.dialog())
        g.shot(f"{how}-{kennel}-end")
if which == "hospital":
    for m in g.player.monsters[:5 if how == "room" else 6]:
        m.plague.infect(SICK)
    g.action("quarantine", "player", SICK, "in")
    show("taken")
    if how == "full":
        for name, level in TEAM:
            g.action("add_monster", name, level)
    for map_name, at, slug in (("spyder_candy_hospital1", (3, 11), "spyder_hospital1_smith"), ("spyder_candy_hospital2", (3, 17), "spyder_hospital1_trafford")):
        g.teleport(map_name, at, "left")
        g.wait_free()
        try:
            g.talk(slug)
        except DriverError as error:
            print("  ", str(error)[:200], g.npcs())
            continue
        print(slug, g.read_dialogs(shot=slug.rsplit("_", 1)[1]))
        g.wait_free()
        g.step(120)
        show("  then")
        print("   still there", any(n["slug"] == slug for n in g.npcs()))
    g.action("save_game", 1)
    g.action("load_game", 1)
    g.step(120)
    g.player = g.session.player if hasattr(g, "player") and not isinstance(getattr(type(g), "player", None), property) else g.player
    show("after a load")
    g.action("set_variable", "hospitalcure:yes")
    g.step(120)
    show("after the cure")
if which == "cure":
    for m in g.player.monsters:
        m.plague.infect(SICK)
    show("before")
    print("exits", g.tile, g.exits(g.tile), "npcs", g.npcs())
    g.action("set_teleport_faint", "player", "spyder_candy_center.tmx", 6, 7)
    for at in ((5, 7), (6, 7)):
        g.teleport(place, at, "up")
        g.step(60)
        if g.is_free():
            break
    g.press("a", after=4)
    follow(120, f"cure-{how}")
    show("after")
    print("at", g.map, g.tile)
if which == "empty":
    for m in g.player.monsters:
        m.plague.infect(SICK)
    g.action("quarantine", "player", SICK, "in")
    show("nobody left")
    for words in ("all", "some", "none"):
        from tuxemon.event.conditions.party_infected import PartyInfectedCondition

        print("party_infected", words, PartyInfectedCondition("player", SICK, words).test(g.session))
    g.teleport("spyder_route3", (10, 30), "up")
    g.wait_free()
    steps = 0
    while steps < 400 and g.combat() is None:
        g.walk_one("ud"[steps % 2])
        steps += 1
    print("wild monsters after", steps, "steps:", g.combat())
    show("then")
print("errors", sorted(set(g.errors)))
