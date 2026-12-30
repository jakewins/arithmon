from driver import Game

slug = "spyder_flower_rockitten"


def rockitten() -> dict:
    return next(n for n in g.npcs() if n["slug"] == slug)


g = Game(map="spyder_flower_city", tile=(6, 24), settle=False)
g.wait_until(lambda: any(n["slug"] == slug for n in g.npcs()), "the rockitten")
print("appears", rockitten())
seen = set()
for i in range(120):
    g.step(30)
    now = rockitten()
    seen.add((now["x"], now["y"]))
print("tiles in 60 s", sorted(seen))
g.talk(slug)
print("player", g.tile, g.state()["facing"], "rockitten", rockitten())
g.finish_text()
print("says", g.read_dialogs(shot="talk"))
print("again")
g.talk(slug)
print("says", g.read_dialogs())
for facing in ("down", "left", "right", "up"):
    g.action("char_stop", slug)
    g.action("char_face", slug, facing)
    g.step(5)
    if rockitten()["facing"] == facing:
        g.shot(f"facing_{facing}")
print("missing line:")
g.action("char_talk", slug, "pre_battle")
g.step(30)
print("dialog", g.dialog(), "errors", g.errors)
