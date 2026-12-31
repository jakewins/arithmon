# STORY-0302: route6

## Description

Nine trainers and Billie's sixth fight, from two sides. A log blocks a path, Rigel and Gunner stand in the way.

Covers: map:spyder_route6
Depends on: STORY-0238, STORY-0239, STORY-0240, STORY-0241, STORY-0242, STORY-0243, STORY-0246, STORY-0249, STORY-0279, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_route6`

- Our map is a placeholder: 1489 tiles differ from upstream's 40x20 map, and 0 of 59 events match. STORY-0238 replaces it.
- Doors to: candy_town, tunnel.
- Trainers: `spyder_route6_frances` (narcileaf:30 shybulb:30 shybulb:30); `spyder_route6_ping` (foofle:30 foofle:30); `spyder_route6_richard` (hydrone:30 pigabyte:30 hydrone:30 pigabyte:30); `spyder_route6_blair` (grintrock:30 grinflare:30 grintrock:30 grinflare:30); `spyder_route6_maxwell` (propellercat:30 birdling:30 propellercat:30 birdling:30); `spyder_route6_orion` (spighter:20 zunna:30 spighter:20 zunna:30); `spyder_route6_mungo` (noctula:20 noctula:20); `spyder_route6_rigel` (ignibus:30); `spyder_route6_gunner` (enduros:20 viviteel:20); `spyder_billie` (billie_choice:35 eyesore:35 cardiwing:35 viviphyta:35).
- Wild monsters from: `db/encounter/spyder_route6.yaml`.
- Sets: `route6billie`.
- Reads from elsewhere: `route6rigel`, `spyder_log`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_route6.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_route6.json`, `public/assets/events/spyder_route6.yaml`

## What to build

- Upstream reads `route6rigel`, but no event sets it, so Rigel stays (`baseline/event/route6-log` B3).

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_route6`: `route6billie:yes`, `route6rigel:yes`, `spyder_log:remove_entity`
- `spyder_route6`, before and after beating: `spyder_route6_gunner`

## Baselines to capture

- `baseline/map/spyder_route6`
- `baseline/battle/spyder_billie-route6`
- `baseline/battle/spyder_route6_gunner`, all nine trainers
- `baseline/event/route6-log`

## Out of scope

- Candy Town.

## Decided

- **The log stays** for good, as upstream (`baseline/event/route6-log` B1). The criterion about the tool is tested with the hatchet put in the bag.
- **Music**: the town's, as in the tunnel (STORY-0301), since upstream has none here (`baseline/map/spyder_route6` B1).
- **Rigel and Gunner repeat their second text** when spoken to after the battle (`baseline/battle/spyder_route6_gunner` B2).
- **Maxwell's words** "I just hope they don't decide its safest to put down the tuxemon we fused!" go to the user, with the milder "I just hope nothing happens to the tuxemon we fused!". Upstream's words stay until there is an answer. The other texts stay.
- **Billie's win is noted at once**, before the last words and the walk away, as on Route 4 and Route A. Upstream notes it at the end, so whoever saves or leaves before that fights again.
- **The door to Candy Town stays open on foot.** Nobody can be shut in there today: see the journal.

What a builder should know: on foot from the tunnel seven fights can't be avoided, Billie first with four monsters of level 35, then Maxwell, Orion, Mungo, Blair, Richard (level 20 to 30) and Gunner (20). Swimming, only Billie. A loss leads to the last place that was stored; that is the Scoop office for a child who has been in no clinic or café since. The nurse in the tunnel, a few steps back, heals for nothing. The doors at (33,19), (34,19), (0,9) and (0,10) lie in water and need STORY-0307. Nobody is shut in (`baseline/map/spyder_route6` B7).

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Billie comes from the side the player entered by, and only once in all.
- [x] The log can be removed with upstream's tool and stays gone.
- [ ] All eleven ways into Candy Town and Tunnel land right.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
