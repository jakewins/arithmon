import json
import sys
from datetime import datetime

from driver import Game

# One Game per process: run this with "save", "load", "problems", "sounds" and "damaged <kind> <screen>".
part = sys.argv[1]
name = "W" * 15 if part == "save" else "Red"  # 15 letters is upstream's limit for a name.
g = Game(map="spyder_paper_town", tile=(14, 8), name=name, items={"potion": 2}, scale=5)

from tuxemon.constants.paths import USER_GAME_SAVE_DIR as SAVES
from tuxemon.save_system import save


class GameDate(datetime):
    @classmethod
    def now(cls, tz=None):
        return g.now


save.datetime = GameDate  # The same time in each run.


def files():
    return sorted(p.name for p in SAVES.iterdir())


def where():
    menu = g.menu() or {}
    return g.state()["states"][0], menu.get("selected"), g.dialog()


def keys(*buttons):
    for button in buttons:
        g.press(button, after=30)
        print("  ", button, where())


def open_screen(option, shot=None):
    g.choose(option)
    menu = g.wait_menu()
    if shot:
        g.shot(shot)
    return menu


def rects():
    """Places in pixels of the 256x144 screen."""
    state = g.client.current_state
    scale = lambda r: [round(v / 5, 1) for v in (r.x, r.y, r.width, r.height)]
    return scale(state.rect), [scale(i.rect.move(state.rect.topleft)) for i in state.menu_items]


def copy_slot(source, *slots):
    for slot in slots:
        (SAVES / f"slot{slot}.save").write_text((SAVES / f"slot{source}.save").read_text())


g.press("menu")
print("world menu", g.wait_menu())

if part == "save":
    print("save, all empty", open_screen("save", "save-empty"))
    print("rects", rects())
    keys("up", "up", "up", "down", "right")
    g.shot("save-page-2")
    keys("down", "right", "left", "left", "b")
    open_screen("save")
    keys("down", "a")
    g.finish_text()
    g.shot("saved")
    print("after Saved!", files())
    keys("b", "a")
    print("one used", open_screen("save", "save-used"))
    keys("down", "a")
    print("question", g.wait_menu())
    g.shot("question")
    keys("up", "up", "up", "b", "a")
    g.choose("keep")
    print("keep", where(), files())
    keys("a")
    before = (SAVES / "slot2.save").read_text()
    g.choose("overwrite")
    print("overwrite", where(), files(), (SAVES / "slot2.save").read_text() != before)
    keys("a")
    open_screen("save")
    keys("down", "a")
    g.choose("delete")
    print("delete", where(), files())
    g.shot("deleted")

if part == "load":
    open_screen("save")
    keys("a", "a")
    print("slot 1 used", open_screen("load", "load-one"), rects())
    keys("down", "right", "b")
    copy_slot(1, 3)
    (SAVES / "slot1.save").unlink()
    print("slot 3 used", open_screen("load", "load-slot-3"))
    keys("a", "down", "up", "b")
    copy_slot(3, 2)
    print("slots 2 and 3 used", open_screen("load"))
    keys("up", "b")
    copy_slot(3, 1, 4, 5)
    print("slots 1 to 5 used", open_screen("load"))
    keys("down", "right")
    g.shot("load-page-2")
    keys("down", "down", "left", "b")
    copy_slot(1, 0)
    g.choose("exit")
    g.step(60)
    print("title with an autosave", g.menu())
    g.shot("title-autosave")
    print("load from the title", open_screen("load", "title-load"))
    keys("b")
    for slot in range(1, 6):
        (SAVES / f"slot{slot}.save").unlink()
    g.client.remove_state_by_name("StartState")
    g.client.push_state("StartState")
    g.step(60)
    print("title with only an autosave", files(), g.menu())

if part == "problems":
    open_screen("save")
    keys("a", "a")
    before = (SAVES / "slot1.save").read_text()
    real = save.save

    def full(*_args):
        raise OSError("No space left on device")

    save.save = full
    open_screen("save")
    keys("a", "a")
    g.finish_text()
    g.shot("save-failure")
    print("slot 1 is as before", (SAVES / "slot1.save").read_text() == before)
    save.save = real
    keys("a")
    copy_slot(1, 4)
    (SAVES / "slot1.save").unlink()
    print("only slot 4 used", open_screen("load", "load-slot-4"))
    keys("a", "right", "right", "right", "right", "b")
    (SAVES / "slot4.save").write_text("{damaged")
    try:
        open_screen("load")
    except Exception as error:
        print("load with a damaged slot 4:", repr(error))
    (SAVES / "slot4.save").unlink()
    try:
        open_screen("load")
    except Exception as error:
        print("load without saves:", repr(error))

if part == "sounds":
    from pygame_menu.sound import Sound

    # The question is a pygame-menu window, which plays its sounds in another way.
    Sound.play_sound_type = lambda _, kind: heard.append(f"question: {kind}")
    heard = []

    def listen(*buttons):
        for button in buttons:
            g.sound_log.clear()
            heard.clear()
            g.press(button, after=30)
            print("  ", button, where(), [s["sound"] for s in g.sound_log] + heard)

    open_screen("save")
    listen("down", "right", "left", "a", "a")
    open_screen("save")
    listen("a", "down", "up", "a", "a")
    open_screen("save")
    listen("b")

if part == "damaged":
    # Slot 1 is good and slot 2 has one thing wrong. Each kind needs its own run, because upstream may stop.
    kind, screen = sys.argv[2:4]
    open_screen("save")
    keys("a", "a")
    data = json.loads((SAVES / "slot1.save").read_text())
    if kind == "newer":
        data["version"] = 99
    elif kind == "no-party":
        del data["npc_state"]["monsters"]
    elif kind == "empty-party":
        data["npc_state"]["monsters"] = []
    elif kind == "no-map":
        data["npc_state"]["current_map"] = "no_such_map.tmx"
    elif kind == "no-player":
        del data["npc_state"]
    text = "{damaged" if kind == "text" else json.dumps(data)
    (SAVES / "slot2.save").write_text(text)
    try:
        print(kind, screen, open_screen(screen))
        keys("down", "a")
        g.step(120)
        print("after confirm", where(), len(g.state()["party"]) if "party" in g.state() else g.party())
    except Exception as error:
        print("stops:", repr(error)[:200])
    print("slot 2 is as before", (SAVES / "slot2.save").read_text() == text)

print("errors", json.dumps(g.errors))
