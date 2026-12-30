"""Drive the upstream Tuxemon game in-process: skip the intro, press keys, read state, save PNGs.

Run scripts with baseline/tools/run. One Game per process, because upstream keeps global state.
"""

from __future__ import annotations

import atexit
import json
import logging
import os
import random
import shutil
import subprocess
import sys
import tempfile
import time
from collections import deque
from collections.abc import Callable, Iterable, Mapping, Sequence
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any

REPO = Path(__file__).resolve().parents[2]
UPSTREAM = (REPO / "upstream").resolve()
FPS = 60
# Upstream also draws less often than it updates when it falls behind. Drawing is most of the cost.
DRAW_EVERY = 4
DIRS = {"u": (0, -1), "d": (0, 1), "l": (-1, 0), "r": (1, 0)}
DIR_NAMES = {"u": "up", "d": "down", "l": "left", "r": "right"}
Tile = tuple[int, int]

# The state after the intro: starter picked, Billie beaten. The same as setupGame in qa/harness.ts.
POST_INTRO = {
    "question_intro": "yes",
    "spyder_intro": "yes",
    "intro_scoop": "done",
    "choice_phase": "progress",
    "got_starter": "yes",
    "dantefirst": "yes",
    "dantebin": "yes",
    "firstfightdue": "no",
    "firstfightend": "no",
    "myintrochoice": "budaye",
    "billie_choice": "budaye",
    "mymonchoice": "rockitten",
}


class DriverError(RuntimeError):
    """The game did not do what the script asked for."""


class Clock:
    """Game time in place of wall time, so that a run is fast and repeatable."""

    def __init__(self) -> None:
        self.now = 1_700_000_000.0

    def time(self) -> float:
        return self.now

    def perf_counter(self) -> float:
        # Upstream has loops that spin until this clock moves.
        self.now += 1e-6
        return self.now


CLOCK = Clock()


class SilentMusic:
    """Stands in for the audio device: a song plays until something stops it."""

    def __init__(self) -> None:
        self.busy = False

    def play(self, loops: int = 0, start: float = 0.0, fade_ms: int = 0) -> None:
        self.busy = True

    def stop(self) -> None:
        self.busy = False

    def fadeout(self, time: int) -> None:
        self.busy = False

    def get_busy(self) -> bool:
        return self.busy

    def load(self, filename: str) -> None: ...
    def pause(self) -> None: ...
    def unpause(self) -> None: ...
    def set_volume(self, volume: float) -> None: ...

    def get_volume(self) -> float:
        return 0.0


class SilentMixer:
    def __init__(self) -> None:
        self.music = SilentMusic()

    def pre_init(self, **_settings: object) -> None: ...


def upstream_commit() -> str:
    return subprocess.check_output(
        ["git", "-C", str(UPSTREAM), "rev-parse", "HEAD"], text=True
    ).strip()


def _prepare_process(scale: int, title: bool) -> None:
    """Point upstream at a throwaway home and at our clock. Must run before the first import."""
    if "tuxemon" in sys.modules:
        raise DriverError("make one Game per process")
    pin = (REPO / "scripts/upstream.commit").read_text().strip()
    if upstream_commit() != pin:
        raise DriverError(f"upstream is at {upstream_commit()}, not at the pin {pin}")

    env = Path(os.environ["UPSTREAM_ENV"])
    home = Path(tempfile.mkdtemp(prefix="tuxemon-home-"))
    atexit.register(shutil.rmtree, home, ignore_errors=True)
    user = home / ".tuxemon"
    user.mkdir()
    (user / "cache").symlink_to(env / f"cache-{pin}")
    # JSON is valid YAML. Upstream fills in its own defaults for the rest.
    config = {
        "display": {
            "resolution_x": 256 * scale,
            "resolution_y": 144 * scale,
            "splash": False,
            "vsync": False,
        },
        "game": {"recompile_translations": False, "skip_titlescreen": not title},
    }
    (user / "tuxemon.yaml").write_text(json.dumps(config))
    # Upstream reads "mods" from the working directory, and its stray writes must not go upstream.
    (home / "mods").symlink_to(UPSTREAM / "mods")
    os.chdir(home)

    os.environ.update(
        HOME=str(home), SDL_VIDEODRIVER="dummy", SDL_AUDIODRIVER="dummy", PYGAME_HIDE_SUPPORT_PROMPT="1"
    )
    sys.pycache_prefix = str(env / "pycache")
    sys.path.insert(0, str(UPSTREAM))
    time.time = CLOCK.time
    time.perf_counter = CLOCK.perf_counter

    import pygame_menu.sound
    import yaml

    pygame_menu.sound.warn = lambda *_args: None  # It warns about the missing mixer in each menu.

    # The C parser gives the same data and starts the game 8 seconds sooner.
    yaml.SafeLoader = getattr(yaml, "CSafeLoader", yaml.SafeLoader)


class _ErrorLog(logging.Handler):
    def __init__(self) -> None:
        super().__init__(logging.ERROR)
        self.lines: list[str] = []

    def emit(self, record: logging.LogRecord) -> None:
        self.lines.append(f"{record.name}: {record.getMessage()}")


class Game:
    """A running upstream game, past the intro, with the player on `tile` of `map`.

    `variables` adds to POST_INTRO; use None to remove a variable, or intro=True for no defaults.
    `party` holds (slug, level). `hour` is the game's hour of day. `scale` is upstream's display
    scale: 1 is fast, 5 is what players get by default and lays out menus a little differently.
    `title=True` ignores all but `seed` and `scale`, and starts at the title: see new_game().
    """

    def __init__(
        self,
        map: str = "spyder_paper_town",
        tile: Tile = (20, 13),
        *,
        facing: str = "down",
        variables: Mapping[str, str | None] | None = None,
        intro: bool = False,
        party: Iterable[tuple[str, int]] = (("rockitten", 5),),
        items: Mapping[str, int] | None = None,
        money: int = 500,
        name: str = "Red",
        sprite: str = "adventurer",
        hour: int = 12,
        seed: int = 0,
        scale: int = 1,
        out: str | Path | None = None,
        settle: bool = True,
        title: bool = False,
    ) -> None:
        self.out = (Path(out) if out else Path(sys.argv[0]).parent).resolve()
        _prepare_process(scale, title)
        self.frame = 0
        self.drawing = True
        self.dialog_log: list[dict[str, Any]] = []
        self.event_log: list[dict[str, Any]] = []
        self.sound_log: list[dict[str, Any]] = []
        self._errors = _ErrorLog()
        self._fainted: tuple[bool, ...] = (False, False)

        import pygame

        self._pg = pygame
        from tuxemon.platform import platform

        platform.mixer = SilentMixer()
        logging.getLogger().addHandler(self._errors)
        from tuxemon import prepare

        # As in run_tuxemon.py, the display comes first: modules copy the scale when imported.
        context = prepare.pygame_init()
        from tuxemon import time_handler
        from tuxemon.client import LocalPygameClient
        from tuxemon.entity.npc import NPC
        from tuxemon.network.websocket_server import WebsocketServerWrapper
        from tuxemon.session import local_session
        from tuxemon.user_config import CONFIG

        # Upstream opens a multiplayer port on all interfaces at startup. Keep the rest of that code.
        WebsocketServerWrapper.start_listening = lambda _server, _port: None
        self.session = local_session
        self.set_time(hour)
        time_handler.TimeHandler.get_current_time = lambda _handler: self.now
        self.client = LocalPygameClient.create(CONFIG, context)
        local_session.set_client(self.client)
        self._watch()
        random.seed(seed)

        # From here on this follows upstream's GameLauncher.launch.
        self.client.push_state("BackgroundState")
        if title:
            self.client.push_state("IntroState")
            self.step(30)
            return
        self.player = NPC.create_player(local_session, slug="npc_red")
        chosen = {**({} if intro else POST_INTRO), **(variables or {})}
        self.set_variables(chosen)
        self.start_variables = {k: v for k, v in chosen.items() if v is not None}
        map_file = map if map.endswith(".tmx") else f"{map}.tmx"
        self.client.push_state("WorldState", session=local_session, map_name=map_file)
        self.action("teleport", "player", map_file, *tile)
        self.action("set_money", "player", money)
        self.player.name = name
        self.action("set_template", "player", sprite, sprite)
        for slug, level in party:
            self.action("add_monster", slug, level)
        for slug, count in (items or {}).items():
            self.action("add_item", slug, count)
        self.face(facing)
        random.seed(seed)
        if settle:
            # The map creates its NPCs, and the teleport state ends.
            self.step(30)

    def new_game(self) -> None:
        """From the title, press a key and choose New Game, as a player does. Needs title=True."""
        self.press("a", after=30)
        self.choose("new game")
        self.player = self.session.player
        self.start_variables = {}

    def __enter__(self) -> Game:
        return self

    def __exit__(self, *_exc: object) -> None:
        self.close()

    def close(self) -> None:
        self._pg.quit()

    def _watch(self) -> None:
        """Record each event that starts, each text that a dialog shows and each sound."""
        engine, alerts = self.client.event_engine, self.client.alert_manager
        sounds, game = self.client.sound_manager, self
        start_event, alert = engine.start_event, alerts.alert

        last_starts: dict[int, dict[str, Any]] = {}

        def watched_start(event: Any) -> None:
            if event.id not in engine.running_events:
                last = last_starts.get(event.id)
                if last and last["last_frame"] >= self.frame - 1:
                    last["last_frame"] = self.frame  # Some events start again on each frame.
                else:
                    box = event.box
                    entry = {"frame": self.frame, "name": event.name, "x": box.x, "y": box.y}
                    last_starts[event.id] = entry | {"last_frame": self.frame}
                    self.event_log.append(entry)
            start_event(event)

        def watched_alert(message: str, *args: Any, **kwargs: Any) -> None:
            if message.strip():
                self.dialog_log.append(
                    {"frame": self.frame, "text": message.strip()} | self._hp_in_play()
                )
            alert(message, *args, **kwargs)

        class Sound:
            def __init__(self, slug: str) -> None:
                self.slug = slug

            def play(self) -> None:
                game.sound_log.append({"frame": game.frame, "sound": self.slug})

            def set_volume(self, volume: float) -> None: ...

        engine.start_event = watched_start
        sounds.load_sound = Sound
        alerts.alert = watched_alert

    # --- Setup and time ---

    @property
    def now(self) -> datetime:
        return self._start + timedelta(seconds=self.frame / FPS)

    def set_time(self, hour: int, minute: int = 0) -> None:
        """Set the time of day. The date is a Monday in spring."""
        self._start = datetime(2024, 4, 15, hour, minute) - timedelta(seconds=self.frame / FPS)

    def set_variables(self, variables: Mapping[str, str | None]) -> None:
        for key, value in variables.items():
            if value is None:
                self.player.game_variables.remove(key)
            else:
                self.player.game_variables.set(key, value)

    def action(self, name: str, *params: object) -> None:
        """Run one upstream event action now. For an action that takes time, use run_event."""
        self.client.event_engine.execute_action(name, [str(p) for p in params])

    def run_event(self, *actions: str) -> None:
        """Start upstream actions, written as in a map file, as an event of the main loop."""
        from tuxemon.db import BoundingBox
        from tuxemon.event.eventparser import EventParser

        event = EventParser().create_event_object(
            {"actions": list(actions)}, "driver", BoundingBox(x=0, y=0, width=1, height=1)
        )
        self.client.event_engine.start_event(event)

    def teleport(self, map: str, tile: Tile, facing: str = "down") -> None:
        self.action("teleport", "player", map if map.endswith(".tmx") else f"{map}.tmx", *tile)
        self.face(facing)
        self.step(30)

    def face(self, facing: str) -> None:
        from tuxemon.db import Direction

        self.player.set_facing(Direction(facing))

    # --- Main loop and input ---

    def step(self, frames: int = 1) -> None:
        """Run upstream's own update for this many frames of 1/60 s, and its draw on each fourth."""
        for _ in range(frames):
            CLOCK.now += 1 / FPS
            self.frame += 1
            self.client.update(1 / FPS)
            if self.drawing and self.frame % DRAW_EVERY == 0:
                self.client.draw()

    def wait_until(self, done: Callable[[], bool], what: str, seconds: float = 30) -> None:
        for _ in range(int(seconds * FPS)):
            if done():
                return
            self.step()
        raise DriverError(f"timed out after {seconds}s of game time: {what}; {self.brief()}")

    def key(self, button: str, down: bool) -> None:
        """Hold or release a key: up, down, left, right, a (confirm), b (cancel, run) or menu."""
        pg = self._pg
        code = {
            "up": pg.K_UP,
            "down": pg.K_DOWN,
            "left": pg.K_LEFT,
            "right": pg.K_RIGHT,
            "a": pg.K_RETURN,
            "b": pg.K_RSHIFT,
            "menu": pg.K_ESCAPE,
        }[button]
        pg.event.post(pg.event.Event(pg.KEYDOWN if down else pg.KEYUP, key=code, unicode="", mod=0))

    def press(self, button: str, hold: int = 2, after: int = 6) -> None:
        self.key(button, True)
        self.step(hold)
        self.key(button, False)
        self.step(after)

    # --- Walking ---

    @property
    def tile(self) -> Tile:
        return self.player.tile_pos

    @property
    def map(self) -> str:
        path = self.client.map_manager.get_map_filepath()
        return Path(path).stem if path else ""

    def is_free(self) -> bool:
        """True if the player can walk: no dialog, menu, battle, cutscene or map change."""
        client = self.client
        return (
            client.current_state is not None
            and client.current_state.name == "WorldState"
            and client.movement_manager.is_movement_allowed(self.player)
            and not self.session.world.transition_manager.in_transition
        )

    def wait_free(self, seconds: float = 30) -> None:
        self.wait_until(self.is_free, "the player to get control", seconds)

    def walk_one(self, direction: str) -> bool:
        """Hold a direction (u, d, l, r) until a step starts. False if upstream does not allow it."""
        if not self.is_free():
            raise DriverError(f"the player cannot walk now; {self.brief()}")
        start, start_map = self.tile, self.map
        self.key(DIR_NAMES[direction], True)
        # Upstream cancels a step if the key goes up before the player has left the tile.
        for _ in range(6):
            self.step()
            if tuple(self.player.position) != start or not self.is_free():
                break
        self.key(DIR_NAMES[direction], False)
        for _ in range(10 * FPS):
            self.step()
            if not self.player.moving or not self.is_free():
                break
        return self.tile != start or self.map != start_map

    def walk(self, path: str) -> None:
        """Walk a path such as "uurr". Raises if a step is blocked or an event takes control."""
        for i, direction in enumerate(path):
            if not self.walk_one(direction):
                raise DriverError(f"step {i} ({direction}) of {path!r} is blocked; {self.brief()}")
            if i < len(path) - 1 and not self.is_free():
                raise DriverError(f"interrupted at step {i} of {path!r}; {self.brief()}")

    def find_path(self, goals: Iterable[Tile], avoid: Iterable[Tile] = ()) -> str | None:
        """The shortest path by upstream's own exits. NPCs block. Doors are avoided as a way through."""
        wanted = set(goals)
        doors = {(t["x"], t["y"]) for t in self.teleports()} | set(avoid)
        paths: dict[Tile, str] = {self.tile: ""}
        queue = deque([self.tile])
        while queue:
            at = queue.popleft()
            if at in wanted:
                return paths[at]
            if at in doors and at != self.tile:
                continue
            for letter in self.exits(at):
                to = neighbor(at, letter)
                if to not in paths:
                    paths[to] = paths[at] + letter
                    queue.append(to)
        return None

    def walk_to(self, x: int, y: int, avoid: Iterable[Tile] = ()) -> None:
        path = self.find_path([(x, y)], avoid)
        if path is None:
            raise DriverError(f"no path to {(x, y)}; {self.brief()}")
        self.walk(path)

    def turn(self, facing: str) -> None:
        """Face a blocked neighbor by a key press, as a player does. Raises if the player walks off."""
        start = self.tile
        self.press(facing, hold=1)
        if self.tile != start or self.player.facing.value != facing:
            raise DriverError(f"could not turn {facing} in place; {self.brief()}")

    def exits(self, tile: Tile, *, ignore_npcs: bool = False) -> str:
        """The directions that upstream's movement code allows from a tile, as letters of "udlr"."""
        from tuxemon.db import Direction

        client = self.client
        collisions, npcs = client.collision_manager, client.npc_manager
        entities, on_map = collisions._entity_map, npcs._on_map
        if ignore_npcs:
            collisions._entity_map, npcs._on_map = {}, type(on_map)()
        try:
            # Upstream turns the player before it tests the step, so facing is the direction.
            return "".join(
                letter
                for letter, name in DIR_NAMES.items()
                if client.pathfinder.is_tile_traversable(
                    tile, Direction(name), neighbor(tile, letter), False
                )
            )
        finally:
            collisions._entity_map, npcs._on_map = entities, on_map

    def go_through(self, door: Mapping[str, Any]) -> tuple[str, Tile]:
        """Step onto one of teleports() from a tile next to it. Returns where the player ends up."""
        here, at = self.map, (door["x"], door["y"])
        for letter, facing in DIR_NAMES.items():
            dx, dy = DIRS[letter]
            before = (at[0] - dx, at[1] - dy)
            if door["facing"] in ("", facing) and letter in self.exits(before):
                self.teleport(here, before, facing)
                self.walk_one(letter)
                self.wait_until(lambda: self.map != here and self.is_free(), f"the door at {at}", 10)
                self.step(30)
                return self.map, self.tile
        raise DriverError(f"no way to step onto the door at {at}; {self.brief()}")

    # --- NPCs and dialogs ---

    def npcs(self) -> list[dict[str, Any]]:
        return [
            {"slug": n.slug, "x": n.tile_pos[0], "y": n.tile_pos[1], "facing": n.facing.value}
            for n in self.client.npc_manager.npcs.values()
            if n is not self.player
        ]

    def talk(self, slug: str) -> None:
        """Walk next to an NPC, face it and press the interact key.

        An NPC that wanders may be out of reach for now, so this tries for a minute of game time.
        """
        for _ in range(120):
            npc = self.client.get_npc(slug)
            if npc is None:
                raise DriverError(f"no NPC {slug}; {self.brief()}")
            at = npc.tile_pos
            sides = {neighbor(at, letter): letter for letter in DIRS}
            path = self.find_path(sides)
            if path is None:
                self.step(30)
                continue
            self.walk(path)
            if npc.tile_pos == at and self.tile in sides:
                back = {"u": "down", "d": "up", "l": "right", "r": "left"}[sides[self.tile]]
                self.turn(back)
                self.press("a")
                return
        raise DriverError(f"cannot get next to {slug}, now at {npc.tile_pos}; {self.brief()}")

    def dialog(self) -> str | None:
        """The full text of the open dialog page, or None."""
        for state in self.client.active_states:
            if state.name == "DialogState":
                return str(state.dialog_box.text).strip()
        return None

    def finish_text(self) -> None:
        """Let the open dialog page draw all its text, without a key press."""
        self.wait_until(
            lambda: all(
                s.dialog_box.text and not s.dialog_box.drawing_text
                for s in self.client.active_states
                if s.name == "DialogState"
            ),
            "the dialog text to finish",
        )

    def next_page(self) -> None:
        """Finish the open dialog page, then press the key that shows the next one."""
        self.finish_text()
        self.press("a")

    def read_dialogs(self, shot: str | None = None, seconds: float = 60) -> list[str]:
        """Read pages until the player is free, must choose, or gets another screen to look at.

        `shot` saves each page as shot-N. state()["states"][0] names the screen on top.
        """
        pages: list[str] = []
        end = self.frame + seconds * FPS
        while self.frame < end:
            if self.dialog() is not None and self.client.current_state.name == "DialogState":
                self.finish_text()
                pages.append(self.dialog() or "")
                if shot:
                    self.shot(f"{shot}-{len(pages)}")
                self.press("a")
            elif self.menu() or self.combat():
                return pages
            elif self.client.current_state.name.endswith("InfoState"):
                self.step(30)
                return pages
            elif self.is_free() and not self.busy_events():
                return pages
            else:
                self.step()
        raise DriverError(f"dialogs did not end; {self.brief()}")

    def busy_events(self) -> list[str]:
        return [e.map_event.name for e in self.client.event_engine.running_events.values()]

    # --- Menus ---

    def menu(self) -> dict[str, Any] | None:
        """The menu on top: {"state", "options", "enabled", "selected"}, or None."""
        state = self.client.current_state
        if state is None:
            return None
        if hasattr(state, "menu_items"):
            items = list(state.menu_items)
            if not items or state.name == "DialogState":
                return None
            return {
                "state": state.name,
                "options": [_item_label(item) for item in items],
                "enabled": [item.enabled for item in items],
                "selected": state.selected_index,
            }
        if hasattr(state, "menu") and hasattr(state.menu, "get_widgets"):
            widgets = [w for w in state.menu.get_widgets() if w.is_selectable]
            chosen = state.menu.get_selected_widget()
            if not widgets:
                return None
            return {
                "state": state.name,
                "options": [w.get_title() for w in widgets],
                "enabled": [True] * len(widgets),
                "selected": widgets.index(chosen) if chosen in widgets else -1,
            }
        return None

    def wait_menu(self, seconds: float = 30) -> dict[str, Any]:
        self.wait_until(lambda: self.menu() is not None, "a menu", seconds)
        self.step(30)  # The menu opens with an animation and ignores keys until it ends.
        menu = self.menu()
        assert menu
        return menu

    def highlight(self, option: str) -> None:
        """Move the cursor to an option with arrow keys. Labels match without regard to case."""
        menu = self.wait_menu()
        labels = [label.lower() for label in menu["options"]]
        if option.lower() not in labels:
            raise DriverError(f"no option {option!r} in {menu}")
        want = labels.index(option.lower())
        for button in ("down", "right", "up", "left") * 2:
            for _ in labels:
                if self.menu()["selected"] == want:
                    return
                self.press(button)
        raise DriverError(f"the cursor cannot get to {option!r} in {menu}")

    def choose(self, option: str) -> None:
        self.highlight(option)
        self.press("a", after=20)

    # --- Battles ---

    def start_wild(self, slug: str, level: int, environment: str = "grass") -> None:
        """Start a wild battle and wait for the first menu.

        `environment` holds only on a map that sets none, such as spyder_downstairs. Route 1 sets its own again."""
        self.run_event(f"set_environment {environment}", f"wild_encounter {slug},{level}")
        self.wait_turn()

    def start_trainer(self, slug: str, environment: str = "grass") -> None:
        """Start a battle with a trainer. The party comes from upstream's NPC data."""
        create, remove = [f"create_npc {slug},0,0"], [f"remove_npc {slug}"]
        if self.client.get_npc(slug):
            create, remove = [], []
        self.run_event(
            f"set_environment {environment}", *create, f"start_battle player,{slug}", *remove
        )
        self.wait_turn()

    def combat(self) -> dict[str, Any] | None:
        """The battle in progress: turn, phase, message and the monsters in play, or None."""
        state = next((s for s in self.client.active_states if s.name == "CombatState"), None)
        if state is None:
            return None
        session = self.client.combat_session
        sides = {}
        for side, char in zip(("player", "enemy"), session.players):
            in_play = session.field_monsters.get_monsters(char)
            sides[side] = {
                "slug": char.slug,
                "active": [m.slug for m in in_play],
                "party": [monster_facts(m) for m in char.monsters],
            }
        return {
            "turn": session.turn,
            "phase": state.phase.name if state.phase else None,
            "message": str(state.text_area.text),
            "menu": self.menu(),
            **sides,
        }

    def _hp_in_play(self) -> dict[str, Any]:
        """The HP of the monsters in play, for the dialog log. Empty outside a battle."""
        session = self.client.combat_session
        if "CombatState" not in self.client.active_state_names or len(session.players) != 2:
            return {}
        return {
            side: {m.slug: m.current_hp for m in session.field_monsters.get_monsters(char)}
            for side, char in zip(("player", "enemy"), session.players)
        }

    def wait_turn(self, seconds: float = 90) -> bool:
        """Run the battle until the player must act. False if the battle ended."""
        started = False
        for _ in range(int(seconds * FPS)):
            current = self.client.current_state
            name = current.name if current else ""
            if self.combat() is not None:
                started = True
                sides = self.client.combat_session.players
                if len(sides) == 2:
                    self._fainted = tuple(side.party.is_fainted for side in sides)
                if name in ("MainCombatMenuState", "MonsterMenuState"):
                    self.wait_menu()
                    text = next(s for s in self.client.active_states if s.name == "CombatState")
                    self.wait_until(lambda: not text.text_area.drawing_text, "the battle text")
                    return True
                if name in ("LevelUpSummaryState", "WaitForInputState", "DialogState"):
                    self.step(60)
                    self.press("a")
            elif started:
                return False
            self.step()
        raise DriverError(f"the battle did not reach the player's turn; {self.brief()}")

    def use_technique(self, name: str | None = None) -> bool:
        """Choose Fight, then a technique by name (default: the first). False if the battle ended."""
        self.choose("fight")
        menu = self.wait_menu()
        if name is None:
            name = next(o for o, on in zip(menu["options"], menu["enabled"]) if on)
        self.choose(name)
        return self.wait_turn()

    def open_bag(self) -> dict[str, Any]:
        """Open the bag, from the world or from the player's turn in a battle. Returns the menu."""
        if self.combat() is not None:
            self.choose("item")
        else:
            self.press("menu")
            self.choose("bag")
        self.wait_menu()
        self.step(30)
        return self.menu() or {}

    def use_item(self, name: str, on: str | None = None) -> bool | None:
        """Use an item from the bag by its shown name, on a monster by its shown name.

        Throw a tuxeball without `on`. In a battle this returns wait_turn(): False if it ended. In
        the world it returns None and leaves the dialog with the result open.
        """
        in_battle = self.combat() is not None
        self.open_bag()
        self.choose(name)
        if not in_battle:
            self.choose("use")
        if on is not None:
            self.choose(on)
        return self.wait_turn() if in_battle else None

    def battle_result(self) -> str:
        """How the last battle ended: won, lost, draw, or ended (ran away, captured)."""
        return {(False, True): "won", (True, False): "lost", (True, True): "draw"}.get(
            self._fainted, "ended"
        )

    def play_battle(self, max_turns: int = 50) -> str:
        """Fight on with the first technique that is ready. Returns battle_result()."""
        going = self.combat() is not None
        for _ in range(max_turns):
            if not going:
                return self.battle_result()
            menu = self.wait_menu()
            if menu["state"] == "MonsterMenuState":
                self.press("a", after=20)
                going = self.wait_turn()
            else:
                going = self.use_technique()
        raise DriverError(f"no winner after {max_turns} turns; {self.brief()}")

    # --- State ---

    def variables(self) -> dict[str, Any]:
        return dict(self.player.game_variables.items())

    def party(self) -> list[dict[str, Any]]:
        return [monster_facts(m) for m in self.player.monsters]

    def items(self) -> dict[str, int]:
        return {item.slug: item.quantity for item in self.player.items}

    def state(self) -> dict[str, Any]:
        return {
            "map": self.map,
            "tile": self.tile,
            "facing": self.player.facing.value,
            "free": self.is_free(),
            "states": list(self.client.active_state_names),
            "events": self.busy_events(),
            "npcs": self.npcs(),
            "variables": self.variables(),
            "dialog": self.dialog(),
            "menu": self.menu(),
            "party": self.party(),
            "items": self.items(),
            "music": self.client.current_music.current_song,
            "money": self.player.money_controller.money_manager.get_money(),
            "combat": self.combat(),
            "time": self.now.isoformat(timespec="minutes"),
        }

    def brief(self) -> str:
        return (
            f"map={self.map} tile={self.tile} facing={self.player.facing.value} "
            f"states={list(self.client.active_state_names)} events={self.busy_events()} "
            f"dialog={self.dialog()!r}"
        )

    @property
    def errors(self) -> list[str]:
        """What upstream logged as errors. It swallows many exceptions, so look here."""
        return self._errors.lines

    def teleports(self, active_only: bool = False) -> list[dict[str, Any]]:
        """Tiles that send the player elsewhere when stepped on, with the facing if one is needed.

        `active_only` leaves out those whose other conditions, such as variables, are not met now.
        """
        found = []
        for event in self.client.map_manager.events:
            if not any(
                c.type in ("char_at", "char_moved") and c.parameters[:1] == ["player"]
                and c.operator.value == "is"
                for c in event.conds
            ):
                continue
            if active_only and not self._conditions_hold(event):
                continue
            facing = next((c.parameters[1] for c in event.conds if c.type == "char_facing"), "")
            for act in event.acts:
                if act.type in ("transition_teleport", "teleport") and act.parameters[0] == "player":
                    to_map, to_x, to_y = act.parameters[1:4]
                    for tile in _box_tiles(event.box):
                        found.append(
                            {
                                "x": tile[0],
                                "y": tile[1],
                                "to_map": str(to_map).removesuffix(".tmx"),
                                "to_x": int(to_x),
                                "to_y": int(to_y),
                                "facing": facing,
                            }
                        )
        return found

    def _conditions_hold(self, event: Any) -> bool:
        """Test the conditions that do not depend on where the player is, with upstream's code."""
        spatial = ("char_at", "char_moved", "char_facing", "char_facing_tile", "button_pressed")
        return all(
            self.client.evaluator.evaluate(c) for c in event.conds if c.type not in spatial
        )

    # --- Output ---

    def shot(self, name: str, full: bool = False) -> Path:
        """Save the frame that the player sees now as <out>/<name>.png, at 256x144.

        `full` keeps the size of the display, 1280x720 at scale 5. Use it to compare text.

        The red disc at the bottom right is upstream's sign that an event has locked the controls. It
        is 30 screen pixels at any scale, so at scale 1 it looks five times too large.
        """
        self.client.draw()
        path = self.out / f"{name}.png"
        path.parent.mkdir(parents=True, exist_ok=True)
        frame = self.client.screen
        if not full:
            frame = self._pg.transform.scale(frame, (256, 144))
        self._pg.image.save(frame, str(path))
        return path


def neighbor(tile: Tile, letter: str) -> Tile:
    dx, dy = DIRS[letter]
    return (tile[0] + dx, tile[1] + dy)


def monster_facts(monster: Any) -> dict[str, Any]:
    return {
        "slug": monster.slug,
        "name": monster.name,
        "level": monster.level,
        "hp": monster.current_hp,
        "max_hp": monster.hp,
        "status": monster.status.current_status.slug if monster.status.current_status else None,
        "techniques": [t.slug for t in monster.moves.get_moves()],
        "exp": monster.total_experience,
    }


def _box_tiles(box: Any) -> list[Tile]:
    return [(box.x + i, box.y + j) for j in range(box.height) for i in range(box.width)]


def _item_label(item: Any) -> str:
    thing = item.game_object
    if type(thing).__name__ == "InputMenuObj":  # A key of the name entry screen.
        keys = {"backspace": "←", "confirm": "END", "pick_random": "RANDOM", "empty": ""}
        return str(thing.char or keys[thing.action.__name__])
    return str(item.label or getattr(thing, "name", None) or thing)
