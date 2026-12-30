"""The name entry screen as the scoop opens it: `rename_player player,random`. Each key and button."""

from driver import Game

g = Game(map="spyder_paper_scoop", tile=(4, 8), facing="right", party=[], scale=5)
pg = g._pg


def name() -> str:
    return g.client.current_state.input_controller.current_string


def shown() -> tuple:
    d = g.client.current_state.input_display
    return d.prompt.text, d.text_area.text, d.char_counter.text


def open_entry() -> None:
    g.wait_free()
    g.run_event("rename_player player,random")
    g.wait_until(lambda: g.client.current_state.name == "InputMenu", "the screen")
    g.step(40)


def type_key(char: str, code: int) -> None:
    pg.event.post(pg.event.Event(pg.KEYDOWN, key=code, unicode=char, mod=0))
    g.step(2)
    pg.event.post(pg.event.Event(pg.KEYUP, key=code, unicode=char, mod=0))
    g.step(4)


def tell(what: str) -> None:
    menu = g.menu()
    at = menu["options"][menu["selected"]] if menu and menu["state"] == "InputMenu" else menu
    print(f"{what}: {shown() if g.client.current_state.name == 'InputMenu' else ''} chosen {at!r} name {g.player.name!r}")


open_entry()
state = g.client.current_state
print("columns", state.menu_items.columns, "buttons", g.menu()["options"])
for w in (state.input_display.prompt, state.input_display.text_area, state.input_display.char_counter):
    print("  text", w.text, tuple(w.rect))
for item in list(state.menu_items)[:2] + list(state.menu_items)[12:14] + list(state.menu_items)[-3:]:
    print("  item", tuple(item.rect))
g.shot("open", full=True)
tell("open")

for key in ("left", "right", "up", "down"):
    path = []
    for _ in range(16):
        g.press(key, after=8)
        menu = g.menu()
        path.append(menu["options"][menu["selected"]])
    print(key, path)
    g.highlight("A")
g.press("b", after=20)
g.press("menu", after=20)
tell("cancel and menu")
g.press("a")
tell("first press on A")
g.press("a")
tell("second press on A")
g.highlight("b")
g.press("a")
tell("press on b")
g.highlight("←")
for _ in range(6):
    g.press("a")
tell("6 times ←")
g.highlight("END")
g.press("a", after=20)
print("END with no name leaves", g.client.current_state.name)
g.highlight("Z")
for _ in range(17):
    g.press("a")
tell("17 times Z")
g.shot("too-long", full=True)
g.highlight("←")
g.press("a")
tell("then ←")
g.highlight("RANDOM")
names = []
for _ in range(40):
    g.press("a")
    names.append(name())
print("RANDOM", sorted(set(names)))
g.highlight("a")
before = name()
g.key("a", True)
g.step(100)
print("A held", g.client.current_state.name, g.menu() if g.menu() and g.menu()["state"] != "InputMenu" else name())
g.key("a", False)
g.step(10)
if g.client.current_state.name == "ChoiceState":
    g.step(30)
    g.shot("held")
    g.press("a", after=20)
    tell("chose the first variant")
for char, code in (("q", pg.K_q), ("é", 233), (" ", pg.K_SPACE), ("?", pg.K_QUESTION)):
    type_key(char, code)
    tell(f"typed {char!r}")
type_key("", pg.K_BACKSPACE)
tell("typed backspace")
typed = name()
for key in ("up", "down"):
    moves = []
    for i, option in enumerate(g.menu()["options"]):
        state.change_selection(i, animate=False)
        g.step(3)
        g.press(key, after=6)
        menu = g.menu()
        moves.append(f"{option}>{menu['options'][menu['selected']]}")
    print(key, "from each key", " ".join(moves))
g.highlight("END")
g.press("a", after=20)
print("END:", repr(typed), "->", repr(g.player.name), g.client.current_state.name, "free", g.is_free())
print("sounds", sorted({s["sound"] for s in g.sound_log}))
print("errors", g.errors)
