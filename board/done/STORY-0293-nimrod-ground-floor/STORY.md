# STORY-0293: nimrod-ground-floor

## Description

Guards, Tru with five monsters, Dr. Elara's memory of Xeon, letters and notes. A side room serves as the stage for two flashbacks.

Covers: map:spyder_nimrod_bottom, map:spyder_nimrod_room
Depends on: STORY-0238, STORY-0241, STORY-0242, STORY-0243, STORY-0244, STORY-0247, STORY-0249, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_nimrod_bottom`

- Our map is a placeholder: 641 tiles differ from upstream's 18x20 map, and 0 of 29 events match. STORY-0238 replaces it.
- Doors to: flower_city, nimrod_middle, nimrod_room.
- Trainers: `spyder_nimrod_rebel` (grimachin:25 grimachin:25); `spyder_nimrod_bowie` (tigrock:35 embazook:35 tigrock:35 embazook:35); `spyder_nimrod_tru` (grimachin:20 tigrock:25 komodraw:25 sharpfin:25 embazook:25 grimachin:20 tigrock:25 komodraw:25 sharpfin:25 embazook:25).
- Sets: `flashback`, `xeon_creation`.
- Cutscenes: Flashback Xeon.

`spyder_nimrod_room`

- Our map is a placeholder: 168 tiles differ from upstream's 9x7 map, and 0 of 7 events match. STORY-0238 replaces it.
- Doors to: nimrod_bottom, nimrod_middle, wayfarer_inn1.
- Sets: `enforcers_response`, `flashback`, `zircon_argon`.
- Cutscenes: Enforcers Rapid Response, FlashBack Zircon and Argon.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_nimrod_bottom.tmx
- maps/spyder_nimrod_room.yaml
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_nimrod_bottom.json`, `public/assets/events/spyder_nimrod_bottom.yaml`
- `public/assets/maps/spyder_nimrod_room.json`, `public/assets/events/spyder_nimrod_room.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_nimrod_bottom`: `xeon_creation:yes`
- `spyder_nimrod_room`: `enforcers_response:yes`, `zircon_argon:yes`

## Baselines to capture

- `baseline/map/spyder_nimrod_bottom`
- `baseline/map/spyder_nimrod_room`
- `baseline/battle/spyder_nimrod_tru`
- `baseline/event/xeon-flashback`

## Out of scope

- The floors above.

## Decided by the coordinator

2026-12-31: as recommended. NO at Dr. Elara's question can be asked again. No word is changed; a table with milder proposals for the user is in JOURNAL.md. The questions were:

1. **NO at Dr. Elara's question is for good**, and it is the option under the cursor (`baseline/event/xeon-flashback` B5). Recommendation: Elara asks again until the scene was seen. The story doesn't need it, so upstream's way does no harm either.
2. **For the user, words**: two medical reports in the meeting room about a soldier who hears voices of the dead and an overseer in distress (`baseline/map/spyder_nimrod_room` B4, Notes), and the soldier's "Damn it..." in Flower City (`xeon-flashback` B7). Recommendation: keep both unless the user objects; the reports come only with A at the papers.

What a builder should know: the inventory names each trainer's monsters twice, because there is one event for the sight and one for speaking. Each has them once (`baseline/battle/spyder_nimrod_tru` B1). Of the states listed above, none can be exported: each starts a scene and ends as `done`. No tile depends on them. The win over Tru frees one tile, (7,19).

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Tru can be beaten once here, and `battle_outcome_count` is 1 after it.
- [x] The camera comes back to the player after the flashback.
- [x] The soldier in Flower City's house reacts to `xeon_creation:done`.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [x] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side. (Run in the review of STORY-0402.)
