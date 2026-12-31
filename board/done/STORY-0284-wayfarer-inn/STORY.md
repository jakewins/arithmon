# STORY-0284: wayfarer-inn

## Description

Two floors of trainers with sick monsters, a maniac who gives away a botbot, a heal at the counter and a note that shows the enforcers' meeting. Neither map exists here. Three doors on Route 3 lead to it.

Covers: map:spyder_wayfarer_inn1, map:spyder_wayfarer_inn2
Depends on: STORY-0238, STORY-0241, STORY-0244, STORY-0247, STORY-0249, STORY-0281, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_wayfarer_inn1`

- We do not have this map. Upstream's is 15x16 with 43 events.
- Doors to: nimrod_room, route3, wayfarer_inn2.
- Trainers: `spyder_wayfarer1_morton` (mrmoswitch:14); `spyder_wayfarer1_jessie` (lapinou:12 cairfrey:12); `spyder_wayfarer1_nightshade` (lapinou:12 elofly:12); `spyder_wayfarer1_victor` (squabbit:14 squabbit:14); `spyder_wayfarer1_morningstar` (cairfrey:12 cairfrey:12 cairfrey:12 cairfrey:12); `spyder_wayfarer1_ratcher` (lapinou:14); `spyder_wayfarer1_bismuth` (hydrone:14).
- Sets: `chooses`, `enforcers_response`, `gotbotbot`, `quebotbot`, `wayfarer1_botbot`.

`spyder_wayfarer_inn2`

- We do not have this map. Upstream's is 15x16 with 16 events.
- Doors to: wayfarer_inn1.
- Trainers: `spyder_wayfarer1_bravo` (elofly:12 flacono:12 elofly:12 flacono:12); `spyder_wayfarer1_james` (botbot:12 picc:12 b_ver_1:12).

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_wayfarer_inn1.tmx
- maps/spyder_wayfarer_inn2.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_wayfarer_inn1.json`, `public/assets/events/spyder_wayfarer_inn1.yaml` (after STORY-0238)
- `public/assets/maps/spyder_wayfarer_inn2.json`, `public/assets/events/spyder_wayfarer_inn2.yaml` (after STORY-0238)

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_wayfarer_inn1`: `enforcers_response:done`. With `yes` the player is taken to the flashback at once, so nothing can be walked.

## Baselines to capture

- `baseline/map/spyder_wayfarer_inn1`
- `baseline/map/spyder_wayfarer_inn2`
- `baseline/event/enforcers-flashback`
- `baseline/event/botbot-gift`
- `baseline/battle/spyder_wayfarer1_victor` (all nine trainers)

## Out of scope

- Nimrod's own events (0293).

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] The flashback goes to `spyder_nimrod_room` and back to (9,6) at the inn, with the player visible again.
- [x] The botbot is given once, and the whole party is infected with it. When the botbot goes to the box it stays healthy, as upstream (`baseline/event/botbot-gift`).
- [x] Both stairs lead to the right end of the upper floor, and the thin walls hold.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.

## Decided by the coordinator

- **The Botbot infects the whole party**, as upstream (`baseline/event/botbot-gift`, B3). The illness is mild and its cure is free
  (`baseline/mechanic/plague`). That a player whose whole party is taken can get stuck in the café is cured there, in STORY-0281.
