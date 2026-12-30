"""The advert after a new game: what each picture is, and what is left of it on the next map."""

import sys

from driver import Game
from timeline import watch

scale = int(sys.argv[1]) if len(sys.argv) > 1 else 5
unset = ("question_intro", "spyder_intro", "intro_scoop", "choice_phase", "got_starter")
g = Game(map="spyder_bedroom", tile=(4, 4), intro=True, party=[], scale=scale,
         variables=dict.fromkeys(unset), settle=False)
g.wait_until(lambda: g.menu() is not None or g.dialog() is not None, "the question")
print(g.read_dialogs())
g.choose("no")
watch(g, "advert", until_map="spyder_paper_scoop")
print("errors", g.errors)
