"""The pictures of set_bubble above the player and a character, and when they go away."""

import sys

from driver import Game

scale = int(sys.argv[1]) if len(sys.argv) > 1 else 5
g = Game(map="spyder_candy_inn2", tile=(5, 6), scale=scale, variables={"beeevent": "done"})
print("npcs", g.npcs())
KINDS = ["angry", "confused", "dots", "drop", "exclamation", "fireworks", "heart", "money", "note",
         "question", "sleep", "tuxeball"]
g.shot("none")
for kind in KINDS:
    g.action("set_bubble", "player", kind)
    g.step(4)
    g.shot(f"player-{kind}")
bubbles = g.client.map_renderer.bubble_manager
way = g.exits(g.tile)
g.key({"u": "up", "d": "down", "l": "left", "r": "right"}[way[0]], True)
g.step(10)
print("in mid-step", g.tile, tuple(g.player.position), way)
g.shot("walking")
g.key({"u": "up", "d": "down", "l": "left", "r": "right"}[way[0]], False)
g.step(30)
g.run_event("set_layer 102:51:0:128")
g.step(4)
g.shot("tinted")
g.run_event("set_layer")
g.action("set_template", "player", "invisible")
g.step(4)
print("invisible player, bubble", len(bubbles._bubbles))
g.shot("invisible")
g.action("set_template", "player", "default")
g.teleport("spyder_paper_town", (14, 8))
print("after a map change, bubbles", [n.slug for n in bubbles._bubbles])
g.shot("next-map")
g.action("set_bubble", "player")
g.step(4)
print("after set_bubble player", len(bubbles._bubbles))
g.shot("removed")
g.teleport("spyder_paper_town", (11, 14))
g.action("set_bubble", "spyder_papertown_silver", "exclamation")
g.step(4)
g.shot("npc")
g.action("remove_npc", "spyder_papertown_silver")
g.step(60)
print("after remove_npc, bubbles", [n.slug for n in bubbles._bubbles])
g.shot("npc-removed")
print("errors", g.errors)
