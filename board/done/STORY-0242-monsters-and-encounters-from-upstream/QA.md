# QA: Monsters and encounters from upstream

**Verdict: PASS** (second review, 2026-12-30)

## Second review

| Todo | Result | Evidence |
|------|--------|----------|
| 01 dungeon zones, upstream | pass | own script, key held in cotton_tunnel and datacenter: 16 rolls in a walked step (141 of 1,500 steps met one, 9.4%), 9 in a run step (79 of 1,500, 5.3%; 65 of 1,200, 5.4%) |
| 01 dungeon zones, ours | pass | arrow keys held in the browser: cotton_tunnel 90 of 1,017 steps, dragons_cave 99 of 1,038, datacenter 100 of 990, omnichannel1 88 of 1,083. Together 377 of 4,128, 9.1%; the rule says 9.2% |
| 01 outdoors | pass | Route 1 by day 111 of 977 (11.4%), Route 2 by night 110 of 981 (11.2%); upstream 11% |
| 01 running | noted | a run step will keep 9.2% once STORY-0400 lands. Now a criterion of STORY-0289 |
| 02 info page | pass | STORY-0403 |
| 03 credits | pass | each exception agrees with ATTRIBUTIONS.md. 192 of 261 battle sheets have no entry there. Rockitten is one: its entry is for the overworld sprites only. CREDITS.md makes no claim for them |
| Sound list | pass | against main: 159 sounds and 222 technique sounds unchanged, 3 added, the calls of the 246 kept monsters unchanged. The 3 files equal upstream's and have a licence there. No `sf3` file |

Format, lint, tsc and 587 tests pass after a rebase on main ef53ba0.

Not checked: running in our game, which does not exist on this branch; the zones' rectangles (map stories); the
sounds by ear.

## First review: NEEDS FIX

- Baselines: baseline/monster/{rockitten,budaye,squabbit}, baseline/mechanic/random-encounters (upstream c6b44db1)
- Our commit: 7e83551, rebased on main 8c3d5ea
- QA by: the reviewer agent, who did not write the change

Blocking: todos 01 (dungeon battles 15 times too rare) and 02 (new overlap on the info page). Small: 03 (credits).

| Fact | Result | Evidence |
|------|--------|----------|
| rockitten, budaye, squabbit B1-B4 | pass | values read from the running page equal the baseline |
| the same, B5 | pass | techniques at each level of the three tables, in the running page |
| the same, B6 | pass, items not checked | the evolution action: rockitten 23 no, 24 rockat; squabbit 17 no, 18 rabbitosaur; budaye 30 and 100 no. Evolving by item is STORY-0258 |
| the same, B7 | pass | qa/battles.png |
| random-encounters B1, B3 | pass | held arrow keys on Route 1: day 56 in 513 steps (10.9%), night 53 in 527 (10.1%) |
| B2 | pass | with the roll forced: no battle on 4 steps off the grass, one on the first step onto it; none in 3 s standing on grass |
| B4, B5 | pass | only the 3 species, day levels 2-4, night 3-5; 109 battles are too few to judge the shares, the seeded test does |
| B6 | fail, known | our dusk starts at 17:00 and dawn at 05:00, in the code comment, for STORY-0240. Not tried by the clock |
| B7 | pass | species and level of the event; the battle opens at full HP |
| B8 | flagged | the unit test gives 1 in 100. We have no such zone |
| B9 | flagged | a party with no usable monster walks in grass with the roll forced: no battle |
| Zones with `moving,1` (not in the baseline) | fail | todo 01 |

## Data

A Python script with PyYAML that shares no code with the generator compared all 261 monsters (stats, types, moves
and levels, every evolution cause, catch rate, number, size, names, description key, sheet bytes) and all 124 rows
of all 18 tables with upstream: no difference. The generator's `--check` passes and a new run changes nothing.

## Old saves

Saves were written by `main` and loaded here with the title screen and real keys.

- 12 monsters with changed data, and a save in Cotton Town with items, money and a fainted monster: all
  unchanged: level, XP, HP, techniques, place, variables.
- All 246 kept species at 7 levels, in party and storage: 1,722 saves load unchanged.
- The 15 removed species disappear with only a console warning. A party of only those loads empty, and no wild
  battle starts. **No player can have such a save:** all blobs of main's 197 commits were searched. The 15
  came in with 5b904cc, are named only in monsters.ts, and no species that could be caught, given or evolved into
  (94, over all versions) is gone. The debug bridge is only in dev builds.

## Event files

The 5 removals are right: walking upstream's leather_shaft1, routeb and routec gave no roll; spyder_mansion and
leather_shaft2 have no such event. The dryad's grove and Route A (11, once per step) are right. The other 5 are todo 01.
The zones' rectangles are still placeholders, and two conditions are missing, as on main: dragonscave stops
after benden is beaten, datacenter after `kernelquest:done`. Those belong to the map stories.

## Side by side

qa/battles.png: the same art and sides. The layout of the battle screen differs, as before (STORY-0249).

Info page, there before this change: the name covers the ID; the text starts on the panel's left border and
long lines cross the right one; with two types the first icon sits on the sprite's frame; the evolutions of
vivipere run off the screen. New: todo 02, and "Lightning Salamander Species" (ampystoma) off the right edge.

## Experience

Average XP of a wild battle, computed from the tables:

| | main | here | upstream's formula |
|---|---|---|---|
| Route 1 day / night | 31 / 31 | 36 / 48 | 29 / 50 |
| Route 2 day / night | 52 / 64 | 55 / 69 | 67 / 104 |
| Route 5 day / night | 248 / 248 | 258 / 300 | 1161 / 1338 |

A little faster at the start, never clearly slower. Upstream has no value per species but it has a formula:
`loser XP // loser level * exp_req_mod` (experience_strategies.py), so level squared times 3 in the wild.
STORY-0249 has it. volcoli is met once, in a late dojo, and drokoro never.

## Deliberate differences

Dark Power.

## Not checked

- The clock hours of B6. Shares by species in the browser. Sea encounters (spyder.yaml), which we do not have.
- The info pages of the 251 monsters the game cannot open were measured, and 12 of them looked at.
- leather_shaft2 upstream was read, not walked.
