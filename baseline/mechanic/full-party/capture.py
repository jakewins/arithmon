"""One Game per process: capture.py catch | swap | give | shelter-full | hidden | conditions"""

import sys

from driver import Game

part = sys.argv[1]
SIX = [("rockitten", 30), ("budaye", 12), ("lambert", 20), ("nut", 7), ("agnite", 9), ("tweesher", 3)]
g = Game(party=SIX, items={"tuxeball": 40}, scale=5 if part in ("catch", "swap") else 1)
boxes = g.player.monster_boxes


def stock() -> str:
    stored = {k: len(v) for k, v in g.session.player.monster_boxes.monster_boxes.items()}
    return f"party {[m.name for m in g.session.player.monsters]} boxes {stored}"


def options() -> list[str]:
    g.run_event("access_pc player")
    g.step(30)
    found = g.menu()["options"]
    if "PICK UP TUXEMON" in found:
        g.choose("pick up tuxemon")
        g.step(30)
        found = g.menu()["options"]
        g.press("b", after=30)
    else:
        g.choose("log off")
    return found


if part == "catch":
    print("before:", stock())
    g.start_wild("pairagrin", 2)
    g.wait_turn()
    update, frames = g.client.update, []

    def watch(dt: float) -> None:
        update(dt)
        if "Gotcha" in g.dialog_log[-1]["text"]:
            frames.append(g.now)
            if len(frames) == 200:
                g.shot("caught")

    g.client.update = watch
    g.use_item("tuxeball")
    g.client.update = update
    print("frames with the text until the world is back:", len(frames))
    print(repr(g.dialog_log[-1]["text"]))
    for _ in range(60):
        if g.is_free():
            break
        g.press("a", after=20)
    print("said:", [line["text"] for line in g.dialog_log])
    print("after:", stock())
    new = boxes.get_monsters("Kennel")[-1]
    print("in the shelter:", new.name, new.level, new.current_hp, "of", new.hp, new.acquisition.value)
    print("tuxepedia: caught", g.player.tuxepedia.is_caught("pairagrin"))
    print("experience of the party:", [m.total_experience for m in g.player.monsters])

if part == "swap":
    # The seventh monster into the party: with six there is no swap, one has to go first.
    g.action("add_monster", "cardiwing", 10)
    g.teleport("spyder_bedroom", (4, 4))
    g.run_event("access_pc player")
    g.step(30)
    g.choose("drop off tuxemon")
    g.step(30)
    g.press("a", after=30)
    g.press("down", after=10)
    g.press("a", after=30)
    print("one away:", stock(), "dialog", g.dialog())
    g.run_event("access_pc player")
    g.step(30)
    g.choose("pick up tuxemon")
    g.step(30)
    g.press("a", after=30)
    if g.menu()["state"] == "MonsterStorageState":
        g.press("a", after=30)
    print("in the shelter:", g.menu()["options"])
    for _ in range(g.menu()["options"].index("CARDIWING") - 1):
        g.press("down", after=10)
    g.press("a", after=30)
    g.choose("pick")
    print(g.dialog(), stock())
    g.press("a", after=30)
    g.press("a", after=30)
    g.action("save_game", 1)
    g.action("load_game", 1)
    g.step(120)
    print("after a load:", stock(), [m.name for m in g.session.player.monster_boxes.get_monsters("Kennel")])

if part == "give":
    g.action("add_monster", "cardiwing", 10)
    g.step(60)
    print("a seventh as a gift:", stock(), "dialog", g.dialog(), "sounds", g.sound_log)
    print(options())

if part == "shelter-full":
    from tuxemon.monster.monster import Monster

    options()
    for _ in range(29):
        boxes.add_monster("Kennel", Monster.spawn_base("nut", 5))
    for number in range(30, 33):
        g.action("add_monster", "cardiwing", 10)
        print("monster", number, "in storage:", stock())
    g.step(30)
    try:
        g.session.client.event_engine.execute_action("set_variable", ["x:y"])
        from tuxemon.event.conditions.has_kennel import HasKennelCondition

        print("has_kennel Kennel:", HasKennelCondition("player", "Kennel", "less_than", 1).test(g.session))
    except Exception as error:
        print("has_kennel Kennel:", repr(error))
    print(options(), stock())
    for _ in range(29):
        boxes.add_monster("Kennel", Monster.spawn_base("nut", 5))
    g.action("add_monster", "cardiwing", 10)
    print("again full:", stock(), options())

if part == "hidden":
    from tuxemon.monster.monster import Monster

    g.action("create_kennel", "player", "Secret", "true")
    boxes.add_monster("Secret", Monster.spawn_base("nut", 5))
    print("only a hidden box has one:", options(), stock())
    g.action("add_monster", "cardiwing", 10)
    print("and the shelter one:", options())
    g.action("save_game", 1)
    g.action("load_game", 1)
    g.step(120)
    boxes = g.session.player.monster_boxes
    print("after a load:", stock(), "hidden:", boxes.is_box_hidden("Secret", "monster"), options())
    g.action("set_kennel_visible", "player", "Secret", "true")
    print("made visible:", options())
    g.action("set_kennel_visible", "player", "Secret", "false")
    print("and hidden:", options())
    for name in ("Kennel", "nowhere"):
        try:
            g.action("set_kennel_visible", "player", name, "false")
            print("hide", name, "-> no error")
        except Exception as error:
            print("hide", name, "->", repr(error))
    g.action("create_kennel", "player", "Secret", "false")
    print("create it again:", options())

if part == "conditions":
    from tuxemon.event.conditions.has_kennel import HasKennelCondition
    from tuxemon.event.conditions.kennel import KennelCondition

    def show(when: str) -> None:
        for name in ("Kennel", "Secret"):
            found = {o: KennelCondition("player", name, o).test(g.session) for o in ("exist", "visible", "hidden")}
            try:
                empty = HasKennelCondition("player", name, "less_than", 1).test(g.session)
            except Exception as error:
                empty = repr(error)
            print(f"{when}: {name} {found} less_than 1: {empty}")

    show("no box yet")
    g.action("add_monster", "cardiwing", 10)
    show("a seventh monster, PC never used")
    options()
    show("PC used")
    g.action("create_kennel", "player", "Secret", "true")
    show("Secret made")

print("errors", sorted(set(g.errors)))
