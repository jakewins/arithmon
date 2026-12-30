"""A whole wild battle from Route 1's table, at the size that players see."""

from driver import Game

g = Game(map="spyder_route1", tile=(20, 10), party=[("rockitten", 5)], scale=5, seed=3)
g.run_event("random_encounter spyder_route1,100")
g.wait_until(lambda: "CombatState" in g.client.active_state_names, "the battle")
g.wait_turn()
foe = g.client.combat_session.players[1].monsters[0]
print("foe", foe.slug, foe.level, "factor", foe.experience_modifier, "stats", foe.base_stats)
print("mine", g.player.monsters[0].base_stats)
print("menu", g.menu())
g.shot("menu")
g.choose("fight")
g.step(30)
print("techniques", g.menu())
g.shot("fight")
g.press("b", after=30)
start = g.frame
shots = 0
while g.combat() is not None:
    lines = len(g.dialog_log)
    menu = g.menu()
    if menu and menu["state"] == "MainCombatMenuState" and menu["enabled"][0]:
        g.choose("fight")
        g.wait_menu()
        g.press("a", after=2)
    elif g.client.current_state.name in ("LevelUpSummaryState", "WaitForInputState"):
        g.press("a")
    else:
        g.step()
    if len(g.dialog_log) > lines:
        shots += 1
        g.step(60)
        if shots in (1, 5, 6, 7):  # The first hit, the fainting, the experience and the end.
            g.shot(f"text-{shots}")
g.wait_free()
for line in g.dialog_log:
    print("log", line["frame"], repr(line["text"]), line.get("player"), line.get("enemy"))
end = g.state()
print("end", {k: end[k] for k in ("map", "tile", "facing", "money")}, end["party"])
print("variables", {k: v for k, v in end["variables"].items() if k.startswith(("battle", "run"))})
print("errors", g.errors)
