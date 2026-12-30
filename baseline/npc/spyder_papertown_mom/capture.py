from collections import Counter

from driver import DriverError, Game

slug = "spyder_papertown_mom"


def mom():
    n = g.client.get_npc(slug)
    return n.tile_pos, n.facing.value, "moving" if n.moving else "still"


def talk():
    """She can step into the way of the player: then try again."""
    for _ in range(20):
        try:
            return g.talk(slug)
        except DriverError:
            g.step(20)
    raise DriverError("Mom is always in the way")


g = Game(map="spyder_downstairs", tile=(8, 5), facing="right", settle=False)
g.wait_until(lambda: g.client.get_npc(slug), "Mom")
print("appears", mom())
from tuxemon.map.map import get_coords, get_direction  # noqa: E402 (needs a running Game)

npc = g.client.get_npc(slug)
tiles, steps, was_moving = Counter(), 0, False
for _ in range(300 * 60):
    g.step()
    tiles[npc.tile_pos] += 1
    steps += npc.moving and not was_moving
    was_moving = npc.moving
print("300 s:", steps, "steps, tiles", sorted(tiles))
print("exits", {t: g.exits(t, ignore_npcs=True) for t in sorted(tiles)})
print("doors", sorted((t["x"], t["y"], t["to"] if "to" in t else "") for t in g.teleports()))
g.shot("paces")
talk()
print("talk: player", g.tile, g.player.facing.value, "mom", mom())
g.finish_text()
print("says", repr(g.dialog()))
g.shot("talk")
at = mom()
g.step(600)
print("10 s later", mom(), "same as before:", at == mom())
g.read_dialogs()
g.step(600)
print("10 s after the text, player still looks at Mom:", mom(), "spokenmom", g.variables().get("spokenmom"))
talk()
g.finish_text()
print("second talk", repr(g.dialog()))
g.read_dialogs()
# Talk while she is on the way. She does not leave while the player looks at her, so look away.
away = {"up": "down", "down": "up", "left": "right", "right": "left"}
g.face(away[g.player.facing.value])
for _ in range(400):
    g.wait_until(lambda: npc.moving, "a step", 60)
    side = get_direction(g.tile, npc.tile_pos)
    if g.tile in get_coords(npc.tile_pos, g.client.map_manager.map_size):
        g.player.set_facing(side)
        g.press("a", hold=1, after=0)
        if "DialogState" in g.client.active_state_names:
            print("talk in mid-step: player", g.tile, side.value, "mom", mom(), tuple(npc.position))
            g.step(30)
            print("  half a second later", mom(), "dialog", repr(g.dialog()))
            break
    g.face(away[side.value])
    g.wait_until(lambda: not npc.moving, "the end of a step")
    g.face(away[get_direction(g.tile, npc.tile_pos).value])
