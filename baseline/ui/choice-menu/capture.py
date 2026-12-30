"""Choice menus: size, place, cursor, a list too long to fit, cancel. Arg: a name of MENUS."""

import sys

from driver import Game

LONG = (
    "paper_town:leather_town:flower_city:timber_town:candy_port:cotton_town:yes:no:0floor:1floor:"
    "2floor:potion:tuxeball:rockitten:nut:tea:cureall:lambert:surfboard:restoration"
)
MENUS = {
    "yes-no": "yes:no",
    "five": "paper_town:leather_town:flower_city:timber_town:candy_port",
    "floors": "0floor:2floor:no",
    "thirteen": ":".join(LONG.split(":")[:13]),
    "twenty": LONG,
}
name = sys.argv[1]
count = len(MENUS[name].split(":"))
g = Game(map="spyder_paper_town", tile=(20, 19), scale=5)
g.run_event(f"translated_dialog_choice {MENUS[name]},answer")
g.wait_until(lambda: g.menu() is not None, "the menu")
state = g.client.current_state
sizes = []
while not state.open:
    sizes.append(state.menu.get_size())
    g.step()
print("opening sizes by frame", sizes)
g.wait_menu()
g.shot(name, full=True)
menu = state.menu
area = menu.get_scrollarea()


def at() -> tuple[int, int]:
    return g.menu()["selected"], area.get_offsets()[1]


print(g.menu())
print("menu", menu.get_rect(), "rows", [(w.get_title(), tuple(w.get_rect())) for w in menu.get_widgets()])
print("content", area.get_world_size(), "bars", [(b.get_rect(), b._slider_rect) for b in area._scrollbars])
down = [at()]
for i in range(count):
    g.press("down")
    down.append(at())
    if name == "twenty" and i in (12, 18):
        g.shot(f"{name}-down-{i + 1}", full=True)
print("down (option, scroll)", down)
up = []
for i in range(count):
    g.press("up")
    up.append(at())
    if i == 0 and name in ("yes-no", "five", "twenty"):
        g.shot(f"{name}-last", full=True)
print("up (option, scroll)", up)
if name == "twenty":
    g.press("up")
    for _ in range(14):
        g.press("up")
    g.shot(f"{name}-up", full=True)
if name == "five":
    g.key("down", True)
    held = []
    for frame in range(40):
        g.step()
        held.append(at()[0])
    g.key("down", False)
    print("down held, option by frame", held)
if name in ("yes-no", "twenty"):
    g.press("b", after=30)
    print("after b:", g.variables().get("answer"), "free", g.is_free())
else:
    chosen = at()[0]
    g.press("a", after=30)
    print("after a on option", chosen, ":", g.variables().get("answer"), "free", g.is_free())
print("sounds", {s["sound"] for s in g.sound_log})
print("errors", g.errors)
