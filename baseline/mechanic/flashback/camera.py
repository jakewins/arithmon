"""camera_position in Paper Town: to a tile, near the map's corner, and back to the player."""

from driver import Game

g = Game(map="spyder_paper_town", tile=(14, 8), scale=5)
camera = g.client.camera_manager.get_active_camera()
steps = {"start": None, "to-24-14": ("camera_position", 24, 14), "to-0-0": ("camera_position", 0, 0),
         "outside": ("camera_position", 999, 999), "back": ("camera_position",)}
for name, action in steps.items():
    if action:
        g.action(*action)
    g.step(8)
    print(name, "camera", tuple(v / 5 for v in camera.get_position()), "follows", camera.is_following())
    if name not in ("start", "outside"):
        g.shot(f"camera-{name}")
g.action("camera_position", 24, 14)
g.walk_one("r")
print("after a step, camera", tuple(v / 5 for v in camera.get_position()), "player", g.tile)
g.action("camera_position")
g.step(4)
start = g.frame
g.run_event("screen_transition 1", "set_variable faded:yes")
g.wait_until(lambda: g.variables().get("faded") == "yes", "the end of screen_transition")
print("screen_transition 1 takes", round((g.frame - start) / 60, 2), "s")
print("errors", g.errors)
