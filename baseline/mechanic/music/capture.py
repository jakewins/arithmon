"""Which tune upstream plays, and when. There is no sound: this logs the calls to the audio device.

One Game per process, so name one scenario: walk, wild, run, lose, trainer, no_tune, routed.
"""

import sys
from pathlib import Path

from driver import FPS, Game

scenario = sys.argv[1] if len(sys.argv) > 1 else "walk"


def watch(g):
    """Print each call to the music device with the game time in seconds."""
    from tuxemon.platform import platform

    device = platform.mixer.music
    real = {name: getattr(device, name) for name in ("load", "play", "fadeout", "stop", "pause")}

    def log(what):
        print(f"  {g.frame / FPS:7.2f}s {what} (screen {g.client.current_state.name})")

    def load(path):
        log(f"load {Path(path).name}")

    def play(loops=0, start=0.0, fade_ms=0):
        log(f"play loops={loops} fade_ms={fade_ms}")
        real["play"](loops, start, fade_ms)

    def fadeout(ms):
        log(f"fadeout {ms}")
        real["fadeout"](ms)

    def stop():
        log("stop")
        real["stop"]()

    def set_volume(volume):
        log(f"volume {volume}")

    device.load, device.play, device.fadeout = load, play, fadeout
    device.stop, device.set_volume = stop, set_volume


def music(g, where):
    print(where, "->", g.state()["map"], g.state()["music"])


def fight(g, start):
    print("battle starts")
    start()
    music(g, "in battle")
    print("result", g.play_battle())
    g.read_dialogs()
    g.wait_free()
    music(g, "back on the map")
    g.step(120)
    music(g, "two seconds later")


setups = {
    "walk": {"map": "spyder_bedroom", "tile": (4, 4)},
    "wild": {"map": "spyder_route1", "tile": (10, 10), "party": [("rockitten", 30)]},
    "run": {"map": "spyder_route1", "tile": (10, 10), "party": [("rockitten", 60)]},
    "lose": {"map": "spyder_route1", "tile": (10, 10), "party": [("rockitten", 2)]},
    "trainer": {"map": "spyder_paper_town", "party": [("rockitten", 30)]},
    "no_tune": {"map": "spyder_route4", "tile": (10, 10), "party": [("rockitten", 30)]},
    "routed": {"map": "spyder_routed", "tile": (20, 20)},
}
g = Game(**setups[scenario])
music(g, "start")
watch(g)

if scenario == "walk":
    for to in ("spyder_downstairs", "spyder_paper_town", "spyder_route1"):
        door = next(t for t in g.teleports() if t["to_map"] == to)
        print("go to", to)
        g.go_through(door)
        g.step(60)
        music(g, "arrived")
    from tuxemon.event.conditions.music_playing import MusicPlayingCondition

    for song in ("music_the_wild_places", "music_town_theme"):
        print("music_playing", song, MusicPlayingCondition(song).test(g.session))
elif scenario == "wild":
    fight(g, lambda: g.start_wild("pairagrin", 2))
elif scenario == "lose":
    fight(g, lambda: g.start_wild("pairagrin", 40))
elif scenario == "no_tune":
    fight(g, lambda: g.start_wild("pairagrin", 2))
elif scenario == "run":
    print("battle starts")
    g.start_wild("pairagrin", 2)
    print("menu", g.menu()["options"])
    g.choose("run")
    g.wait_turn()
    g.wait_free()
    music(g, "back on the map")
elif scenario == "trainer":
    g.action("create_npc", "spyder_billie", 1, 1)
    g.action("add_monster", "budaye", 2, "spyder_billie", 1, 1)
    fight(g, lambda: g.start_trainer("spyder_billie"))
elif scenario == "routed":
    frames = 60
    g.step(frames)
    music(g, "after one second")
    print("times the event started:", sum(e["name"] == "Play Music" for e in g.event_log))
print("errors", sorted(set(g.errors)), len(g.errors))
