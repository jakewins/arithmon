# STORY-0240: journal

## 2026-12-30: built

The baselines were complete. Nothing was added to them.

### Changed

- `src/game/clock.ts` is the only place that asks for the time. It has upstream's facts and hours. `session.timeStage`
  is gone: it was "day" in each real game, so night monsters never came.
- The four time events of `spyder.yaml` run now. `time_is` knows each fact, `check_world` compares the colour, and
  `update_time` writes the eight variables.
- `src/game/world/tint.ts` lays the colour over the map.
- A map keeps the battle background of the map before it, as upstream. Route 1, City Park, Cotton Town and the Cotton
  Tunnel got upstream's events that choose one.
- `src/game/data/environments.ts` has the backgrounds of the campaign. A battle loads only its own two pictures.

### The clock in QA scripts

The harness stops the clock at 12:00 when the game starts, and `setupGame` does so too, so pictures do not depend on
the time of day. Use `setupGame(page, { hour: 23 })` or `setHour(page, 23)` for the night. The date is always
Monday 2024-04-15. `A.setHour()` without an hour follows the computer again. A game without QA always does.

### Evidence

Real browser, `qa/local/cotton/night.ts`; hours and flashbacks also in `src/__tests__/day-night.test.ts`.

| Fact | Result |
|---|---|
| Route 1 at noon, dusk, midnight | same. In the midnight picture only the wandering character differs |
| Changes at 4:00 and 20:00 | same, while the player stands. 16:00 and 18:00 change nothing |
| `daytime` 6:00 to 17:59, season, weekday | same, by the test |
| Variables of the arrival | same eight. They stay until the next arrival |
| Doors at night | same. The tint is there while the screen is still black. Outside in Paper Town: 0 pixels differ |
| All 73 maps at 23:00 | 19 outside have the tint, 54 inside have none |
| The package (23:00) | same: brown to the end, none after it |
| The TV (12:00 and 23:00) | brown both times. Upstream loses it at night |
| Eight backgrounds and islands | same pictures, but for `interior` and the night_grass islands, see below |
| Route 1 battle at 0:00, 12:00, 18:00 | same: night_grass, grass, grass |
| Roddick at 12:00 and 23:00 | same |
| 20:00 to noon during a battle | the battle keeps its picture |
| Maps that choose nothing | the cafe keeps night_grass, Brideswood keeps cave |
| Text at night | dialog and menu are above the tint and keep their colours |

`qa/route2-environment-test.ts` said that Cotton Town goes back to its own background. Upstream does not, so the script
now checks that the cafe keeps the last one. Both Route 2 scripts pass.

### Deliberate differences

- A flashback keeps its colour at night, as the story asks. `spyder.yaml` stays upstream's file, so the extra condition
  for "Night Day Cycle Outside" is in `campaignEvents.ts`.
- `interior` shows the grass background and islands, as in STORY-0238, and `night_grass` has the islands of the day.
  Upstream names no artist or licence for `battle_interior.png` and `night_grass_island_sheet.png`, so we do not
  publish them.
- After loading a game on a map that chooses no background, we use the one of the map entry. Upstream has none then,
  and no battle starts.

### Not checked

- The stories of Leather Town and the Nimrod tower (B10, B11): their events are not in our maps yet. The test covers
  their form: a colour outside and inside, at night.
- The inventory was run but its output is not committed; that is the coordinator's step.

## 2026-12-30: review passed

See QA.md. Rebased on `main` 970b2adf: `session.ts` keeps the kennels of STORY-0248 without `timeStage`, and the audit keeps
both notes. `qa/paper-scoop-talk-dante-test.ts` failed once while another script ran, and passed three times alone.
