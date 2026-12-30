# STORY-0242 journal

## 2026-12-30: built

- `scripts/campaign/generate-monsters.ts` writes `src/game/data/generated/{monsters,encounters}.ts` and copies
  the battle sheets. `--check` fails if any of them is out of date. It stops on a field that we do not port.
- Upstream's chance: `uniform(0, 100) <= second argument`, one roll per step that ends on grass; no argument
  means 1. `encounter_rate` only sets shares (random_encounter.py:80, encounter.py:130-155). Ours is
  `rollStep` in `src/game/data/encounters.ts`.

| Route 1, chance 11% | steps | battles | share |
|---|---|---|---|
| upstream, walked, day | 4,000 | 427 | 10.7% |
| upstream, walked, night | 4,000 | 443 | 11.1% |
| ours, walked in the browser, day | 2,000 | 211 | 10.6% |
| ours, walked in the browser, night | 2,000 | 229 | 11.5% |

One standard error is 0.5 points at 4,000 steps and 0.7 at 2,000. The four browser walks of 1,000 steps gave
121, 90, 112 and 117, where 110 is expected. Species and levels are upstream's in all of them.

- With an inventory made here, all 261 monsters and all 18 tables are `matches`. Not committed (TEAM.md).
- An old save in the browser: Continue loads a level 9 Squabbit with `scratch` and `pounce`, and leaves out a
  Snarlon, which is not of this campaign.
- 15 battle sheets were placeholders (a brown disc for Squabbit), and are now upstream's. The inventory now
  compares the files.
- New monsters know only their last four techniques, as upstream (baseline/monster/*, B5).
- Removed random battles from leather_shaft1, leather_shaft2, mansion, routeB and routeC: upstream has none
  there. The other placeholder maps now use upstream's tables and chances.
- Item, bond and other evolutions no longer happen by a guessed level. They wait for STORY-0258.
- `baseXpYield` is ours: 60, 100 or 140 by evolution stage, until STORY-0249.

For STORY-0400, in the scene and not changed here: arriving on a grass tile by teleport rolls once in our
game and not upstream; pressing against something solid while on grass rolls once upstream and not in ours.

## 2026-12-30: reviewed, changes requested

Data, old saves, evolutions, Routes 1 and 2 pass. Two faults block it, see QA.md and `todos/open/`:

- 01: "The other placeholder maps now use upstream's tables and chances" is wrong for five dungeon maps.
  Upstream rolls their 0.6 on each frame of a step, about 9% per step; ours is 0.6%.
- 02: the new descriptions cover the evolution heading for 71 more monsters, Ignibus in the scoop among them.
- 03, small: CREDITS.md gives one licence for art that has several.

## 2026-12-30: review todos done

01, dungeon encounters:

- Upstream rolls 16 times in a walked step and 9 times in a run step. The frame rate of the screen changes
  nothing (30, 60 and 144 tried): its main loop always updates 60 times a second. Recorded in
  baseline/mechanic/random-encounters, B10 to B13.
- Ours rolls once for each completed step, with the chance of 16 rolls: `chancePerStep` in
  `src/game/data/encounters.ts`. It looks at the event's conditions, so the five maps now have upstream's
  `is check_char_parameter player,moving,1`, and omnichannel1 is fixed too.
- The chance is for walking speed. When STORY-0400 brings running, a run step will keep 9.2%, where upstream has
  about 5%. In engine-audit.yaml.

Steps that met a monster, 0.6 in 100 for each roll (formula: 9.2%). Ours: real arrow keys held in the browser.

| | upstream | ours |
|---|---|---|
| mansion_basement | 352 of 4,000, 8.8% | 149 of 1,760, 8.5% |
| mansion_top | 764 of 8,000, 9.6% | 154 of 1,700, 9.1% |
| dragonscave | 373 of 4,000, 9.3% | not walked |

One standard error of ours is 0.7 points. A basement walk with the processor slowed eight times, about 45 frames
a second, gave 24 of 288, 8.3%. The three other slowed walks stalled after their first battle and count for
nothing.

02, the info page: done in STORY-0403.

03, credits: CREDITS.md links upstream's ATTRIBUTIONS.md at the pin and names each exception. 192 battle
sheets have no artist or licence there, not only the 15 new ones. Upstream's general licence statement covers
its code only, so whether we may use them is an open question for the owner.

Experience is unchanged. STORY-0249 now asks for upstream's formula, with the reviewer's table.

Rebased on STORY-0243 (music and sound). Its sound list still had the old species, and its test failed, so
`scripts/import-audio.ts` ran again: calls for the 15 new monsters, three more sound files, all credited.

## 2026-12-30: second review, PASS

The three todos hold. See QA.md. The chance of a run step in a dungeon is now a criterion of STORY-0289.
