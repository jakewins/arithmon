"""What Mom says in each state of the campaign, from first to last, and in the states between them."""

from driver import Game

ZOO = "spyder_route3_zoolander"
g = Game(map="spyder_downstairs", tile=(4, 5), party=[])


def mom(what: str, shot: str | None = None) -> None:
    before = g.variables()
    mark = len(g.event_log)
    g.talk("spyder_papertown_mom")
    npc = next(n for n in g.npcs() if n["slug"] == "spyder_papertown_mom")
    print(f"{what}: Mom {npc['x'], npc['y']} {npc['facing']}, player {g.tile} {g.player.facing.value}")
    for page in g.read_dialogs(shot=shot):
        print("    ", page)
    print("     events", [e["name"] for e in g.event_log[mark:]],
          "sets", {k: v for k, v in g.variables().items() if before.get(k) != v})


mom("first talk, no monster", "first")
mom("again, no monster")
g.action("add_monster", "rockitten", 5)
mom("with a monster")
mom("with a monster, again")
g.action("set_battle", "player", "won", ZOO)
mom("Zoolander beaten")
g.set_variables({"captainreturns": "yes"})
mom("the captain is back")
g.set_variables({"omnichannelradioannounce": "yes"})
mom("after the radio")
mom("after the radio, again")
g.set_variables({"captainreturns": None})
mom("after the radio, the captain not back")
g.set_variables({"captainreturns": "yes", "spokenmom": None})
mom("after the radio, first talk ever")
g.player.battle_handler.clear_battles()
g.set_variables({"omnichannelradioannounce": None})
mom("the captain is back, Zoolander not beaten")
g.set_variables({"omnichannelradioannounce": "yes"})
mom("after the radio, Zoolander not beaten")
g.player.monsters.clear()
mom("after the radio, no monster in the party")
print("errors", g.errors)
