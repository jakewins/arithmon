"""capture.py take | no | back | hurt | full | dad | return yes|no|back|other: the boy, his dad and Ruff in Dryad's Grove. See BASELINE.md."""

import signal
import sys

from driver import DriverError, Game
from floor import calm

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
mode, how = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else ""
HOME, BOY = "spyder_dryadsgrove", "spyder_dryadsgrove_boy"
party = [("rockitten", 30)] + ([("wolffsky", 25)] if how == "other" else [("nut", 5)] * 5 if mode == "full" else [])
g = Game(map=HOME, tile=(25, 32), facing="up", party=party)
calm(g)  # No wild monsters and no trainers by sight.
g.wait_free()


def show(what: str) -> None:
    boxes = {name: [m.slug for m in g.player.monster_boxes.get_monsters(name)] for name in g.player.monster_boxes.monster_boxes}
    print(what, "party", [(m.slug, m.name, m.level, m.gender.value, m.current_hp, str(m.acquisition)) for m in g.player.monsters], "boxes", boxes,
          {k: v for k, v in g.variables().items() if "ruff" in k}, "money", g.state()["money"], "bag", g.items(), "free", g.is_free())


def ask(shot: str | None = None) -> None:
    g.talk(BOY)
    g.step(20)
    print("boy:", g.read_dialogs(shot=shot), (g.menu() or {}).get("options"), "at", (g.menu() or {}).get("selected"))
    g.step(20)


def go_on(seconds: int, answer: str = "a") -> None:
    """What comes by itself: texts are read, a list of monsters is answered with `answer`."""
    pages, lists, free, first = [], 0, 0, g.frame
    while g.frame - first < seconds * 60:
        free += g.is_free() and not g.busy_events()
        if g.dialog() is not None and g.client.current_state.name == "DialogState":
            g.finish_text()
            pages.append(g.dialog())
            g.press("a")
        elif g.menu():
            g.step(30)
            lists += 1
            if lists <= 3:
                print("  list", g.menu()["options"], g.menu()["enabled"])
            g.press(answer if lists == 1 or answer == "b" else "b", after=20)
        else:
            g.step()
    print(f"  in {seconds} seconds {len(pages)} pages, {lists} lists, free for {free} frames:", list(dict.fromkeys(pages)))


show("before")
if mode == "dad":
    for _ in range(2):
        g.talk("spyder_dryadsgrove_dad")
        print("dad, from", g.tile, g.read_dialogs(shot="dad"))
if mode == "hurt":
    g.player.monsters[0].current_hp -= 1
    ask()
    ask()
if mode in ("take", "no", "back", "full", "return"):
    ask("ask" if mode == "take" else None)
    if mode == "back":
        g.press("b", after=60)
        show("after going back")
        ask()
    else:
        g.choose("no" if mode == "no" else "yes")
        g.step(20)
        print("then", g.read_dialogs())
        g.step(60)
        show("after")
        ask()
    if mode == "take":
        g.shot("return-question")
        g.press("b", after=60)
        g.player.monsters[0].current_hp -= 1
        print("with a hurt monster:")
        ask()
if mode == "return":
    if g.menu() is None:
        print("no question")
    else:
        g.choose("no" if how == "no" else "yes")
        g.step(20)
        go_on(60 if how != "no" else 10, "b" if how == "back" else "a")
        show("after the answer")
        print("state", g.client.current_state.name, "events that run", g.busy_events())
        if how != "no" and not g.is_free():
            g.shot("without-end") if how == "yes" else None
            sys.exit()
        try:
            ask()
        except DriverError as error:
            print("cannot speak to the boy:", str(error)[:300])
print("errors", sorted(set(g.errors)))
