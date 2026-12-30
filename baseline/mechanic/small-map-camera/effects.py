"""What is drawn by map position or over the whole screen, on small maps: effects.py walk|bedroom|fade."""

import sys

from capture import corner
from driver import Game


def walk():
    """The picture scrolls only in the direction in which the map is larger."""
    g = Game(map="spyder_cotton_cafe", tile=(6, 10), scale=5)
    g.key("up", True)
    for frame in range(120):
        g.step(1)
        if frame % 8 == 0:
            print("frame", frame, "player", tuple(round(v, 2) for v in g.player.position), "corner", corner(g))
    g.key("up", False)
    g.wait_free()
    print("ends", g.tile, corner(g))


def bedroom():
    """Bubble, tint, text, menu, camera and pictures in a room that is small in both directions."""
    g = Game(map="spyder_bedroom", tile=(4, 4), scale=5)
    g.action("camera_position", 0, 0)
    g.step(4)
    print("camera_position 0,0:", corner(g))
    g.action("camera_position")
    g.action("camera_position", 9, 3)
    print("camera_position 9,3 is outside:", g.errors[-1:])
    g.action("set_bubble", "player", "exclamation")
    g.step(2)
    g.shot("bubble")
    g.action("set_layer", "102:51:0:128")
    g.step(2)
    g.shot("tint")
    print("tint at the screen's corner", g.client.screen.get_at((2, 2))[:3])
    g.action("set_layer")
    g.action("change_bg", "gradient_blue", "spyder_tumble", "image")
    g.step(4)
    g.shot("picture")
    g.action("change_bg")
    g.step(4)
    g.run_event("translated_dialog spyder_papertown_grannypiper9")
    g.wait_until(g.dialog, "the text")
    g.finish_text()
    g.shot("text")
    g.press("a")
    g.wait_free()
    g.run_event("translated_dialog_choice yes:no,answer")
    g.wait_menu()
    g.step(30)
    g.shot("menu")


def fade():
    g = Game(map="spyder_bedroom", tile=(4, 4), scale=5)
    g.run_event("screen_transition 1", "set_variable faded:yes")
    for frame in range(1, 61):
        g.step(1)
        if frame == 30:
            g.shot("fade-30")
        if frame % 15 == 0:
            print(frame, corner(g), "floor", g.client.screen.get_at((640, 400))[:3])


if __name__ == "__main__":
    {"walk": walk, "bedroom": bedroom, "fade": fade}[sys.argv[1]]()
