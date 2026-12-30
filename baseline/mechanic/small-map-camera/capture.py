"""Where a map is on the screen: capture.py [map x,y ...]. Without arguments, the maps of BASELINE.md.

Runs one game for each map and prints the screen position of the map's top left corner, in pixels at 256x144.
"""

import json
import subprocess
import sys

from driver import Game

MAPS = {
    "spyder_bedroom": (4, 4),  # narrower and lower
    "spyder_downstairs": (4, 4),
    "spyder_paper_rival_bedroom": (3, 4),
    "spyder_paper_rival_office": (3, 4),
    "spyder_paper_manor": (4, 5),
    "spyder_cotton_house1": (4, 5),
    "spyder_cotton_house2": (4, 5),
    "spyder_paper_daycare": (3, 7),  # narrower, exactly as high
    "spyder_paper_scoop": (4, 7),  # narrower only
    "spyder_cotton_scoop": (4, 7),
    "spyder_healing_center": (6, 7),
    "spyder_paper_rival_downstairs": (5, 6),
    "spyder_cotton_cafe": (5, 8),
    "spyder_omnichannel1": (6, 18),
    "spyder_greenwash_level3": (8, 8),  # exactly as wide
    "spyder_paper_town": (14, 8),  # large
    "spyder_timber_walledgarden1": (8, 6),  # exactly as wide, and its file does not say `edges: clamped`
}


def corner(g):
    """The map's top left corner on the screen."""
    g.client.draw()
    x, y = g.client.map_manager.current_map.renderer.get_center_offset()
    scale = g.client.map_manager.current_map.renderer.data.tile_size[0] / 16
    return x / scale, y / scale


def capture(name, tile, scale):
    g = Game(map=name, tile=tile, scale=scale)
    if scale == 5:
        g.shot(name)
        print(name, "scale 5: player", g.tile, "corner", corner(g), "background", g.client.screen.get_at((2, 2))[:3])
        return
    width, height = g.client.map_manager.map_size
    print(name, f"{width}x{height}", "player", g.tile, "corner", corner(g), "npcs", [(n["slug"], n["x"], n["y"]) for n in g.npcs()])
    # With the camera on each tile.
    corners = {}
    for y in range(int(height)):
        for x in range(int(width)):
            g.action("camera_position", x, y)
            g.step(1)
            corners[f"{x},{y}"] = corner(g)
    g.action("camera_position")
    print("  corner x", sorted({c[0] for c in corners.values()}), "y", sorted({c[1] for c in corners.values()}))
    print("CORNERS", json.dumps({name: corners}))
    print("  errors", g.errors)


if __name__ == "__main__":
    if len(sys.argv) == 4:
        x, y = sys.argv[2].split(",")
        capture(sys.argv[1], (int(x), int(y)), int(sys.argv[3]))
    else:
        for name, (x, y) in MAPS.items():
            for scale in "1", "5":
                subprocess.run([sys.executable, __file__, name, f"{x},{y}", scale], check=True)
