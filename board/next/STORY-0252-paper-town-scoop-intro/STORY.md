# STORY-0252: paper-town-scoop-intro

## Description

The first scene in the shop: the queue, the player's name, the monster the player wants, Billie's pick, and being turned away.

Covers: map:spyder_paper_scoop, action:rename_player, action:choice_monster
Depends on: STORY-0237, STORY-0241, STORY-0243, STORY-0244, STORY-0247, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_paper_scoop`

- The tiles are upstream's. Of 27 events, 27 match, 0 differ and 0 are missing.
- Doors to: bedroom, paper_town.
- Sets: `areyousure`, `billie_choice`, `choice_phase`, `dantefirst`, `intro_scoop`, `myintrochoice`, `spokendante`.
- Reads from elsewhere: `omnichannelradioannounce`.
- Cutscenes: Intro Storekeeper.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_paper_scoop.tmx
- maps/spyder_paper_scoop.yaml
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_paper_scoop.json`, `public/assets/events/spyder_paper_scoop.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_paper_scoop`: `choice_phase:progress`, `intro_scoop:done`

## Baselines to capture

- `baseline/map/spyder_paper_scoop`
- `baseline/event/scoop-queue`
- `baseline/ui/name-entry`
- `baseline/ui/choose-monster`

## Out of scope

- Shop stock limits (0264).

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] For each of the five monsters, `billie_choice` is the one upstream picks.
- [ ] The queue walks out by upstream's paths and nobody is left in the doorway.
- [ ] Coming back later, the shop sells and Dante has his later lines.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
