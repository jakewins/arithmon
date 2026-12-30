"""Dialog boxes: each place, text placing, long pages, char_talk, timing and keys."""

from driver import Game

LINE = "spyder_timber_cafe_flashback1"
# Args of translated_dialog, by the name of the screenshot.
CASES = {
    "plain": LINE,
    "bottomright": f"{LINE},,bottomright",
    "bottomleft": f"{LINE},,bottomleft",
    "topleft": f"{LINE},,topleft",
    "topright": f"{LINE},,topright",
    "top": f"{LINE},,top",
    "center": f"{LINE},,center",
    "left": f"{LINE},,left",
    "right": f"{LINE},,right",
    "item-center": "potion,,center,center,center",
    "text-center-at-bottom": "memnomnom,,,center,center",
    "text-right-bottom": "potion,,left,right,bottom",
    "unknown-place": "potion,,nowhere,odd,odd",
    "style-black-orange": "potion,,top,,,black-orange",
    "portrait-monster": f"{LINE},rockitten",
    "portrait-party": f"{LINE},0",
    "portrait-npc": f"{LINE},spyder_billie",
}

g = Game(map="spyder_paper_town", tile=(20, 19), scale=5)


def box():
    return next((s for s in g.client.active_states if s.name == "DialogState"), None)


def open_box(event: str) -> None:
    g.run_event(event)
    g.wait_until(lambda: box() is not None and bool(box().dialog_box.text), "the dialog")


def pages(event: str, shot: str) -> list[str]:
    """Show an event to its end, with a full-size shot of each finished page."""
    seen = []
    open_box(event)
    while box() is not None:
        g.finish_text()
        seen.append(box().dialog_box.text)
        g.shot(f"{shot}-{len(seen)}", full=True)
        g.press("a")
    g.wait_free()
    return seen


def pixels():
    g.client.draw()
    return g.client.screen.copy()


def shows_only_the_map(rect) -> bool:
    """True if the screen in `rect` gets to look as it does for the same dialog with no portrait.

    The flowers and the water there move, so this waits for the same animation frame.
    """
    area = rect.clip(g.client.screen.get_rect())
    want = g._pg.image.tobytes(plain["plain"].subsurface(area), "RGB")
    for _ in range(600):
        if g._pg.image.tobytes(pixels().subsurface(area), "RGB") == want:
            return True
        g.step()
    return False


plain = {}
for name, args in CASES.items():
    open_box(f"translated_dialog {args}")
    g.finish_text()
    state = box()
    frame = pixels()
    note = ""
    if name.startswith("portrait"):
        bare = shows_only_the_map(state.avatar.rect)
        note = f"portrait loaded at {state.avatar.rect}, but only the map shows there: {bare}"
    else:
        if name != "unknown-place":
            g.shot(name, full=True)
        plain[name] = frame
    print(name, args, "box", tuple(state.rect), "text area", tuple(state.dialog_box.rect), note)
    if name == "portrait-monster":
        g.shot(name, full=True)
    g.press("a")
    while box() is not None:
        g.finish_text()
        g.press("a")
    g.wait_free()

print("pages", pages(f"translated_dialog {LINE}", "pages"))
print("five lines", pages("translated_dialog spyder_dojo_xiang3d", "five-lines"))
print("six lines", pages("translated_dialog spyder_nimrod_papers2", "six-lines"))

# char_talk needs the character on the map. These lines hold "\n".
for slug, field in (("spyder_dojo_kataro", "pre_battle"), ("spyder_walled_midas", "post_battle_lose")):
    g.action("create_npc", slug, 1, 1)
    print("char_talk", slug, field, pages(f"char_talk {slug},{field}", f"talk-{slug}"))
    g.action("remove_npc", slug)

# Timing: the box grows for 0.2 s, then a letter comes each 0.025 s and spaces take no time.
start = g.frame
g.run_event(f"translated_dialog {LINE}")
sizes = []
while box() is None or not box().dialog_box.text:
    g.step()
    if box() is not None:
        sizes.append(tuple(box().rect))
    if len(sizes) == 2:
        g.shot("opening", full=True)
print("opening rects by frame", sizes)
opened = g.frame
g.step(60)
g.shot("drawing", full=True)
while box().dialog_box.drawing_text:
    g.step()
letters = len(box().dialog_box.text.replace(" ", ""))
print("letters", letters, "seconds", (g.frame - opened) / 60)

# Keys.
g.press("b")
print("b on a finished page:", box().dialog_box.text[:20])
g.press("a")
g.step(30)
print("a on a finished page:", box().dialog_box.text[:20], "still drawing", box().dialog_box.drawing_text)
g.press("a", hold=1, after=0)
print("a while drawing:", box().dialog_box.text[:20], "still drawing", box().dialog_box.drawing_text)
g.key("a", True)
g.step(5)
g.finish_text()
text = box().dialog_box.text if box() else None
g.step(180)
print("a held for 3 s goes on past one page:", (box().dialog_box.text if box() else None) != text)
g.key("a", False)
g.step(5)
while box() is not None:
    g.finish_text()
    g.press("a")
g.run_event(f"translated_dialog {LINE}")
g.step(6)
g.press("a", hold=2, after=0)
g.finish_text()
g.shot("pressed-while-opening", full=True)
print("errors", g.errors)
