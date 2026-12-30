---
name: baseline
description: Establish what upstream Tuxemon really does for one feature (a map, character, trigger, battle, item, monster or screen) by playing it, and record that with screenshots under baseline/. Use before porting, fixing or QA-ing a feature.
user-invocable: true
allowed-tools: Bash Read Write Edit
---

# Baseline

Given a feature, play it in upstream Tuxemon and record what happens. Porting and QA agents treat the
result as the truth, so a wrong baseline is worse than none.

- We port the `spyder` campaign only. Its files start with `spyder_`; a map's `scenario` property and
  `maps/spyder.yaml` belong to it too. Ignore the others.
- Never change `upstream/`: no edits, checkouts or saves.
- Observe the running game. The source says where to look; only the game says what happens. A fact that
  you only read is allowed if you mark it "From source, not observed" with file:line.
- If you can't make something happen, say so in the baseline. Don't fill the gap with a guess.
- Record what upstream does, including what looks like a bug. In Paper Town the player can walk on trees.

## 1. Check for an existing baseline

Look in `baseline/<kind>/`. If one exists and its `upstream_commit` equals `scripts/upstream.commit`, extend
it instead of starting another.

## 2. Find the feature

Under `upstream/mods/tuxemon/`:

| Feature | Where |
|---|---|
| Map, door, trigger | `maps/<map>.tmx` and, for some maps, `maps/<map>.yaml`; `maps/spyder.yaml` runs on every map |
| Character | `db/npc/*.yaml`; `grep -rn <slug> maps/spyder*` shows where it appears |
| Dialog text | `l18n/en_US/LC_MESSAGES/base.po` |
| Monster, technique, item | `db/monster`, `db/technique`, `db/item`, `db/encounter`, `db/economy` |
| Art | `gfx/`, `sprites/` |
| What an action or condition does | `upstream/tuxemon/event/actions/`, `event/conditions/` |
| Screens and battle | `upstream/tuxemon/states/`; combat rules in `upstream/tuxemon/combat/` |

Read the conditions of the event. They tell you which variables, party, facing and tile to set up, and
which branches exist: before and after, win and lose, yes and no.

## 3. Play it

Write `baseline/<kind>/<slug>/capture.py` and run it with `baseline/tools/run <path to capture.py>`. The first
run on a machine sets up the environment. A `Game` starts in about 3 seconds, runs much faster than real
time, and gives the same result each time for the same script and `seed`.

```python
from driver import Game

g = Game(map="spyder_paper_town", tile=(14, 8), party=[("nut", 5)], items={"potion": 1})
g.walk_to(11, 14)
g.talk("spyder_papertown_silver")
print(g.read_dialogs(shot="talk"))
print(g.state())
```

- Setup: `map, tile, facing, variables, party, items, money, name, hour, seed, scale`. The default is just
  after the intro (`POST_INTRO` in driver.py). A variable set to `None` is unset. `intro=True` leaves the
  intro variables out. `settle=False` returns before the map's own events have finished.
- Move: `walk("uurr")`, `walk_one("u")` (False if blocked), `walk_to(x, y)`, `turn("left")`, `teleport`,
  `exits(tile)`, `teleports()`, `go_through(door)`.
- Talk and choose: `talk(slug)`, `press("a")`, `dialog()`, `read_dialogs(shot=...)`, `menu()`, `choose("yes")`.
  `read_dialogs` returns when the player is free, must choose, or gets another screen to look at.
- Fight: `start_wild(slug, level)`, `start_trainer(slug)` (that NPC needs a party: `action("add_monster", ...)`),
  `wait_turn()`, `use_technique(name)`, `combat()`, `play_battle()`.
- Look: `state()`, `variables()`, `party()`, `items()`, `npcs()`, `dialog_log`, `event_log`, `sound_log`,
  `errors`, `shot(name)`.
- From the title: `Game(title=True)` starts at the title screen, without a player. `new_game()` presses a key and
  chooses New Game. Only `scale` and `seed` count with it.
- A whole map, in `baseline/tools/room.py`: `map_picture(g, name)` saves it as one picture (use `scale=1`),
  `report_presses(g)` presses A from each walkable tile in four directions, `report_doors(g)` steps onto each open door,
  and `report_events(g)` says which events of the map did not run. Take away characters that wander with
  `send_away(g, slug, event)` before `report_presses`.
- A scene, in `baseline/tools/timeline.py`: `follow(g, shot_name)` reads all pages and prints each character's route
  between them.
- Anything else: `action(name, ...)` runs one upstream event action, `run_event("...", ...)` a list of them,
  `step(frames)` and `wait_until(...)` run the clock.

What to watch for:

- Walk the last steps to a trigger with real key presses. `teleport` skips the approach, and can put the
  player on a tile that no one can reach.
- Try each side of a character or sign, and each branch of the event.
- One `Game` per process. For a second setup, take an argument, as `baseline/battle/first_fight_billie` does.
- Screenshots are 256x144. At `scale=1` small text is smudged, menu items sit a few pixels off, and full
  screens such as the journal lay out their text wrongly. Use `scale=5`, the size players get, when the
  feature is a menu, a screen or the text itself. It takes about twice as long.
- The red disc at the bottom right means that the controls are locked. At `scale=1` it is far too large.
- There is no sound. `state()["music"]` and `sound_log` name what would play.
- If `errors` is not empty, upstream itself complained. Put that in the baseline.
- Run at most 4 captures at once, and keep each under a minute.

## 4. Export where the player can walk

For a map:

```bash
baseline/tools/run baseline/tools/walkability.py spyder_route1 --verify [--var name=value] [--start x,y]
```

This asks upstream's own movement code about each tile. `--verify` then presses each direction key on each
reachable tile and lists the differences; there must be none.

- `walkability.json`: `{"map", "width", "height", "variables", "moves": {"x,y": "udlr"}, "npcs": [{"slug", "x", "y"}],
  "teleports": [{"x", "y", "to_map", "to_x", "to_y"}]}`. `moves` ignores NPCs, and has tiles that no one can
  get to, such as the inside of a wall. Tile 0,0 is the top left.
- `reach.json`: the `reachable` tiles from `starts` (by default, each tile where a teleport arrives),
  `cut_off_by_npcs`, `one_way` steps, `inactive_teleports` (conditions not met) and the `verified` result.
  `carried_further` lists steps that take the player more than one tile, such as jumping down a ledge.

If variables open or close a way, export the other state into another directory with `--out`.

## 5. Look at the screenshots

Open each PNG with Read. Check that it shows what you are about to claim. Delete those that no fact uses.

## 6. Write it down

`baseline/<kind>/<slug>/` holds BASELINE.md, capture.py and the PNGs, and for a map the two JSON files. `kind`
is one of map, npc, event, battle, monster, item, ui, mechanic. For the slug use upstream's own name.

```markdown
---
feature: Conversation with the homemaker in Paper Town
kind: npc
campaign: spyder
upstream_commit: <scripts/upstream.commit>
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_town.tmx
setup:
  map: spyder_paper_town
  tile: [14, 8]
  variables: {}
  party: [[rockitten, 5]]
---

# Title

## Summary
## Behavior
- **B1** One checkable fact (evidence: a screenshot, driver output, or "From source, not observed: file:line").
## Assets
Original upstream paths, and where we have a copy.
## Reproduce
The command.
```

Each fact is one that a QA agent can check in our game with yes or no: exact text, tiles, facings, numbers,
order. "Billie walks up" is not enough; "Billie appears at (13,14) and stops below the player" is.

Good examples: `baseline/map/spyder_paper_town`, `baseline/npc/spyder_papertown_silver`,
`baseline/battle/first_fight_billie`.

## 7. Commit

Run capture.py once more, check that `git -C upstream status --short` prints nothing, commit and land with
`scripts/land`. Never push.
