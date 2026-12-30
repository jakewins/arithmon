"""Opens the info page of monsters in the running game, as the bins and the scoop do.

  capture.py <slug>...    a screenshot of each, its texts with their places, and which key closes it
"""

import json
import sys

from driver import Game

g = Game(map="spyder_paper_town", tile=(22, 9), scale=5)
SCALE = 5


def page() -> bool:
    return g.client.current_state.name == "JournalInfoState"


for i, slug in enumerate(sys.argv[1:]):
    g.run_event(f"open_journal {slug}")
    g.wait_until(page, "the page opens")
    g.step(30)
    g.shot(slug)
    menu = g.client.current_state.menu
    texts = {}
    for w in menu.get_widgets():
        x, y, width, height = (round(v / SCALE, 1) for v in w.get_rect(to_real_position=True))
        texts[w.get_id()] = {"text": w.get_title(), "box": [x, y, width, height]}
    print(slug, json.dumps({k: v for k, v in texts.items() if v["text"]}, ensure_ascii=False))
    key = ("a", "b", "menu")[i % 3]
    g.press(key)
    g.step(10)
    print("  closed by", key, not page())
print("errors", g.errors)
