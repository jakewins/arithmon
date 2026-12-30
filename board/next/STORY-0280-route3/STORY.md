# STORY-0280: route3

## Description

Ten trainers, from Novak at level 13 to Zoolander with four monsters, a rookie who blocks the way west, Shaft's plan with an egg from which a dragon hatches, a desert with its own monsters and the boulder.

Covers: map:spyder_route3
Depends on: STORY-0238, STORY-0239, STORY-0240, STORY-0241, STORY-0242, STORY-0243, STORY-0245, STORY-0249, STORY-0257, STORY-0279, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_route3`

- Our map is a placeholder: 2641 tiles differ from upstream's 40x40 map, and 1 of 77 events match. STORY-0238 replaces it.
- Doors to: leather_town, route4, wayfarer_inn1.
- Trainers: `spyder_route3_zoolander` (eruptibus:14 rockat:14 forturtle:16 grinflare:16); `spyder_route3_qqq` (cardiling:16 cardiling:16); `spyder_route3_weaver` (pythwire:12 squabbit:12 pythwire:12 squabbit:12); `spyder_route3_novak` (elofly:13 elofly:13); `spyder_route3_curie` (propellercat:13); `spyder_route3_connor` (weavifly:12 cataspike:8 cataspike:8 cataspike:8 cataspike:8 cataspike:8); `spyder_route3_wanda` (nudiflot_male:8 nudiflot_female:8 nudiflot_male:8 nudiflot_female:8 nudiflot_male:8 nudiflot_female:8 nudiflot_male:8 nudiflot_female:8 nudiflot_male:8 nudiflot_female:8 nudiflot_male:8 nudiflot_female:8); `spyder_route3_twig` (aardorn:11 foofle:11 aardorn:11 foofle:11); `spyder_route3_surat` (rockat:12 foofle:12); `spyder_route3_roxby` (rockitten:13 ignibus:13).
- The inventory doubles the parties of the rookie, Weaver, Novak, Wanda and Twig, because it adds up two events. Each battle has the party once.
- Wild monsters from: `db/encounter/spyder_route3.yaml`, `db/encounter/spyder_route3_desert.yaml`.
- Sets: `shaftscheme`.
- Reads from elsewhere: `spyder_boulder`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_route3.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_route3.json`, `public/assets/events/spyder_route3.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_route3`: `shaftscheme:yes`, `spyder_boulder:remove_entity`
- `spyder_route3`, before and after beating: `spyder_route3_qqq`

## Baselines to capture

- `baseline/map/spyder_route3`
- `baseline/battle/spyder_route3_zoolander`
- `baseline/event/shaft-plan`
- `baseline/event/route3-boulder`

## Out of scope

- The Wayfarer Inn (0284).

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Zoolander gives the sledgehammer and Wanda the fishing rod, once each. They come after the first fight, won or lost, and never again (see below).
- [ ] The desert has the monsters of `spyder_route3_desert`.
- [ ] The rookie leaves after he was beaten, and Route 4 opens.
- [ ] Mom's line about Zoolander changes at home.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.

## Decided by the coordinator

- **The sledgehammer and the fishing rod come after the first fight, also after a loss**, as upstream, **but only once**. A child who can't beat
  Zoolander must not get stuck: only this hammer opens the way to the inn. Upstream gives another one after each further fight.
  (`baseline/battle/spyder_route3_zoolander`, faults)
