"""capture.py <order> [full]: Selby with fossils in this order: r, s, b (both at once), n (no first, with both), 0 (none); a letter for each visit, as "r s". See BASELINE.md."""

import signal
import sys

from driver import Game

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
visits = sys.argv[1].split()
full = "full" in sys.argv
g = Game(map="spyder_greenwash_level2", tile=(10, 16), facing="down", party=[("rockitten", 5)] * (6 if full else 1), variables={"maniac_achievements": "yes"})  # fmt: skip
g.wait_free()


def talk(answer: str, shot: str = "") -> None:
    """Up to Selby, and through every page."""
    g.talk("spyder_greenwash_selby")
    pages, quiet = 0, 0
    for _ in range(60 * 90):
        g.step()
        menu = g.menu()
        if g.dialog() is not None and (not menu or menu["state"] == "DialogState"):
            g.finish_text()
            pages += 1
            print("   says", repr(g.dialog()))
            if shot:
                g.shot(f"{shot}-{pages}")
            g.press("a", after=20)
            quiet = 0
        elif menu and menu["state"] == "ChoiceState":
            print("   asks", menu["options"], "->", answer)
            if shot:
                g.shot(f"{shot}-ask")
            g.choose(answer)
            quiet = 0
        elif g.is_free():
            quiet += 1
            if quiet > 40:
                return


def show(what: str) -> None:
    v = g.variables()
    box = [(m.slug, m.level) for ms in g.player.monster_boxes.monster_boxes.values() for m in ms]
    print(what, "| party", [(m["slug"], m["level"]) for m in g.party()][-3:], "| box", box, "| bag", g.items(), "|", {k: v[k] for k in ("rhincus_choice", "shammer_choice", "both_fossils", "got_rhincus", "got_shammer", "got_both_fossils") if k in v})


print("first visit")
talk("yes", "hello" if visits == ["b"] else "")
for i, visit in enumerate(visits):
    for slug in {"r": ["rhincus_fossil"], "s": ["shammer_fossil"], "b": ["rhincus_fossil", "shammer_fossil"], "n": ["rhincus_fossil", "shammer_fossil"]}.get(visit, []):
        g.action("add_item", slug)
    show(f"visit {visit}, before")
    talk("no" if visit == "n" else "yes", f"{visit}" if len(visits) == 1 else "")
    show(f"visit {visit}, after")
    print("   talk once more")
    talk("yes")
    show("   then")
print("could the mission end:", all(g.variables().get(k) == "yes" for k in ("got_both_fossils", "got_shammer")))
print("errors", sorted(set(g.errors)))
