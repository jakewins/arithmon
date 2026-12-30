"""The screen of choice_monster, as the scoop opens it: its layout, its keys and the page of each monster."""

from driver import Game

g = Game(map="spyder_paper_scoop", tile=(4, 8), facing="right", party=[], settle=False, scale=5,
         intro=True, variables={"question_intro": "yes", "spyder_intro": "yes", "choice_phase": "yes"})
g.wait_until(lambda: g.client.current_state.name == "ChoiceMonster", "the screen")
sizes = []
for _ in range(20):
    sizes.append(tuple(g.client.current_state.menu.get_rect().size))
    g.step()
print("opening sizes", sizes)
g.step(30)
g.shot("open", full=True)
menu = g.client.current_state.menu


def chosen() -> str:
    now = g.menu()
    return f"{now['selected']}:{now['options'][now['selected']]}"


rect = menu.get_rect()
print("window", rect, "menu", g.menu())
for w in menu.get_widgets():
    x, y, width, height = w.get_rect(to_real_position=True)
    print("  ", type(w).__name__, repr(w.get_title()), (x, y, width, height))
for key in ("down", "up", "right", "left"):
    path = [chosen()]
    for _ in range(11):
        g.press(key, after=10)
        path.append(chosen())
    print(key, path)
    while g.menu()["selected"]:
        g.press("down", after=10)
g.press("down", after=10)
path = [chosen()]
for _ in range(5):
    g.press("right", after=10)
    path.append(chosen())
print("right from pick", path)
for key in ("b", "menu"):
    g.press(key, after=20)
    print(key, "leaves", g.client.current_state.name)

g.set_variables({"myintrochoice": None})
first = g.variables()
for i in range(5):
    while g.menu()["selected"] != i * 2:
        g.press("down", after=10)
    g.press("a", after=40)
    page = g.client.current_state
    print("name", i, page.name, [w.get_title() for w in page.menu.get_widgets() if w.get_title()][:4])
    if i < 1:
        g.shot("info")
    before = page.name
    g.press("right", after=20)
    print("  right:", [w.get_title() for w in g.client.current_state.menu.get_widgets() if w.get_title()][:2])
    g.press("b", after=20)
    print("  closed:", g.client.current_state.name, chosen())
print("changed by looking", {k: v for k, v in g.variables().items() if first.get(k) != v},
      "in the journal", g.player.tuxepedia.get_monsters())

for i in range(5):
    while g.menu()["selected"] != i * 2 + 1:
        g.press("down", after=10)
    if i == 4:
        g.shot("last-pick", full=True)
    print("pick", chosen())
    g.press("a")
    g.wait_until(lambda: g.client.current_state.name == "ChoiceState", "yes or no")
    print("  ", {k: g.variables().get(k) for k in ("myintrochoice", "billie_choice")})
    if i == 0:
        g.step(30)
        g.shot("sure")
        print("  sure", g.menu())
    g.choose("no")
    g.set_variables({"billie_choice": None, "myintrochoice": None})
    g.wait_until(lambda: g.client.current_state.name == "ChoiceMonster", "the screen again")
    g.step(30)
print("sounds", sorted({s["sound"] for s in g.sound_log}))
print("errors", g.errors)
