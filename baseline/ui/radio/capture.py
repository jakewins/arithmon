"""One Game per process: capture.py bedroom HOUR | leather HOUR | keys | app"""

import sys

from driver import Game
from screens import keys, look

part = sys.argv[1]
hour = int(sys.argv[2]) if len(sys.argv) > 2 else 12
leather = part == "leather"
where = {"map": "spyder_leather_house1", "tile": (7, 4)} if leather else {"map": "spyder_paper_rival_bedroom", "tile": (1, 5)}
if part == "app":
    where = {"map": "spyder_cotton_town", "tile": (31, 18)}
items = {"nu_phone": 1, "app_radio": 1} if part == "app" else {}
g = Game(scale=5, hour=hour, items=items, variables={"visitedcottoncafe": "yes"}, **where)


def radio() -> None:
    state = g.client.current_state
    if state.name == "NuPhoneRadioTuner":
        print(f"     {state.selected_freq:.2f}", state.menu.get_widget("station_label").get_title(), state.signal_bar.get_value())


print("stage", g.player.game_variables.get("stage_of_day"))
if part == "app":
    g.press("menu")
    g.choose("nu phone")
    g.step(20)
    keys(g, "a")
    look(g, "app", full=True, places=True)
    keys(g, "down", "a", "a", "b")
else:
    g.press("down" if leather else "left")
    keys(g, "a")
    shot = part == "bedroom" and hour == 12
    look(g, "tuner", shot=shot, full=True, places=shot)
    if part == "keys":
        for key in ["right"] * 4 + ["left"] * 3 + ["a", "a"] + ["left"] * 5 + ["right"] * 4:
            keys(g, key)
            radio()
        keys(g, "a", "a", "down", "left", "a", "a", "up", "up", "up")
    else:
        keys(g, "down", "a", "a", "a")
        keys(g, "a")
    keys(g, "b")
    keys(g, "b", "a")
print("errors", g.errors)
