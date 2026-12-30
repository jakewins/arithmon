from driver import Game

g = Game(map="spyder_paper_town", tile=(14, 8))
print("npc", [n for n in g.npcs() if n["slug"] == "spyder_papertown_silver"])
for tile, facing in {(11, 14): "left", (9, 14): "right", (10, 13): "down", (10, 15): "up"}.items():
    if not g.exits(tile):
        print("cannot stand on", tile)
        continue
    g.teleport("spyder_paper_town", tile)
    g.turn(facing)
    g.step(20)
    g.shot(f"from_{tile[0]}_{tile[1]}")
    g.press("a")
    said = g.read_dialogs(shot=f"talk_{tile[0]}_{tile[1]}")
    npc = next(n for n in g.npcs() if n["slug"] == "spyder_papertown_silver")
    print("from", tile, said, "npc now", npc)

g.step(600)
print("after 10 s", next(n for n in g.npcs() if n["slug"] == "spyder_papertown_silver"))
g.teleport("spyder_paper_town", (11, 14))
print("walk into the NPC moves the player:", g.walk_one("l"))
print("errors", g.errors)
