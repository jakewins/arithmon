from driver import Game

slug = "spyder_drokoro"
g = Game(map="spyder_dragonscave", tile=(12, 8))
print("npc", next(n for n in g.npcs() if n["slug"] == slug))
standing = g.shot("standing").read_bytes()
for facing in ("left", "right", "up", "down"):
    g.action("char_face", slug, facing)
    g.step(5)
    print(facing, "same picture:", g.shot("standing").read_bytes() == standing)
print("errors", g.errors)
