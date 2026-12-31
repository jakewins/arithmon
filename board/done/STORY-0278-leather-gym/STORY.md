# STORY-0278: leather-gym

## Description

Chad and Brad train by fighting each other when the player talks to one of them, and a board keeps the score. The player looks on
and cannot fight either of them, so their level 24 is no hurdle (`baseline/event/chad-versus-brad`, B12).

Covers: map:spyder_leather_gym
Depends on: STORY-0238, STORY-0241, STORY-0244, STORY-0260, STORY-0262, STORY-0277, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_leather_gym`

- Our map is a placeholder: 440 tiles differ from upstream's 25x11 map, and 0 of 21 events match. STORY-0238 replaces it.
- Doors to: leather_town.
- Trainers: `spyder_leathergym_brad` (sumchon:24); `spyder_leathergym_chad` (boxali:24).
- Sets: `brad_points`, `chad_points`, `chadvsbrad`.
- Reads from elsewhere: `battle_last_winner`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_leather_gym.yaml
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_leather_gym.json`, `public/assets/events/spyder_leather_gym.yaml`

## Variable states to check for walkability

No variable opens or closes a path here. The default state is enough.

## Baselines to capture

- `baseline/map/spyder_leather_gym`
- `baseline/event/chad-versus-brad`

## Decided by the coordinator

- **The board shows whole numbers**: "Chad 2 vs Brad 1". (`baseline/event/chad-versus-brad` B10 and its fault)
- **After a draw nobody gets a point.** (the same baseline, faults)
- **The fight stays as upstream, without a way out**, however long it takes. (the same baseline, B4 and B5)

## Out of scope

- Fights the player takes part in. Upstream has none here.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Start three fights. The board adds up, both fighters are healed after each, and the text shows whole numbers (upstream shows "2.0": `baseline/event/chad-versus-brad`, B10).
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
