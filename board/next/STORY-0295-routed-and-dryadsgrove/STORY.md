# STORY-0295: routed-and-dryadsgrove

## Description

A side trip: an empty road, then a forest with 62 patches of grass, five strong trainers, a trade for Ruff and a wild volcoli.

Covers: map:spyder_routed, map:spyder_dryadsgrove
Depends on: STORY-0238, STORY-0239, STORY-0240, STORY-0241, STORY-0242, STORY-0243, STORY-0246, STORY-0249, STORY-0261, STORY-0273, STORY-0279, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_routed`

- We do not have this map. Upstream's is 40x40 with 10 events.
- Doors to: dryadsgrove, flower_city, leather_town.

`spyder_dryadsgrove`

- Our map is a placeholder: 2583 tiles differ from upstream's 40x40 map, and 0 of 102 events match. STORY-0238 replaces it.
- Doors to: cotton_town, cotton_tunnel, routec, routed.
- Trainers: `spyder_dryadsgrove_aquemini` (vivitrans:50 nudimind:50 noctalo:50 vivitrans:50 nudimind:50 noctalo:50); `spyder_dryadsgrove_ignatia` (vivicinder:50 masknake:50 criniotherme:50 vivicinder:50 masknake:50 criniotherme:50); `spyder_dryadsgrove_petra` (vivitron:50 sumchon:50 exapode:50 vivitron:50 sumchon:50 exapode:50); `spyder_dryadsgrove_sylvia` (viviphyta:50 dandylion:50 narcileaf:50); `spyder_dryadsgrove_ferris` (viviteel:50 allagon:50 araignee:50 viviteel:50 allagon:50 araignee:50).
- Wild monsters from: `db/encounter/spyder_dryadsgrove.yaml`.
- Sets: `dryadsgrovevolcoli`, `returnruff`, `ruff`, `ruff_back`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_routed.tmx
- maps/spyder_dryadsgrove.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_routed.json`, `public/assets/events/spyder_routed.yaml` (after STORY-0238)
- `public/assets/maps/spyder_dryadsgrove.json`, `public/assets/events/spyder_dryadsgrove.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_dryadsgrove`: `dryadsgrovevolcoli:yes`
- `spyder_dryadsgrove`, before and after beating: `spyder_dryadsgrove_aquemini`, `spyder_dryadsgrove_ignatia`, `spyder_dryadsgrove_petra`, `spyder_dryadsgrove_sylvia`, `spyder_dryadsgrove_ferris`

## Baselines to capture

- `baseline/map/spyder_routed`
- `baseline/map/spyder_dryadsgrove`
- `baseline/event/ruff`
- `baseline/event/wild-volcoli`

## Out of scope

- Catching everything that lives here.

## Decisions needed from the coordinator

From the baselines.

## Decisions needed from the coordinator

From the baselines.

1. **Whoever brings Ruff back can't play on** (`baseline/event/ruff` B9): the thanks and the list of monsters come again without end, and only closing the game helps. Recommendation: this differs from upstream on purpose: the event sets `returnruff` back when it ends, so it runs once.
2. **Any Wolffsky can be given away for Ruff**, for example the player's own of level 25 (same file). Wild ones live on Route A at night. Recommendation: this differs from upstream on purpose: only the Wolffsky that came from the boy can be chosen. If the engine can't tell them apart without much work, choose by the name RUFF.
3. **After Ruff has gone back**, the boy still asks "how's RUFF going?" (B5), because `ruff` stays `proceed`. Upstream's player never sees this, since the game hangs. Recommendation: keep that page and write no new text. He doesn't offer Ruff a second time.
4. **There is no reward for bringing Ruff back.** The criterion below speaks of "upstream's reward". Recommendation: no reward; change the criterion to "takes back the right monster, once, and the player can go on".
5. **Ferris (level 50, three monsters) stands in the only way from Cotton Town** (`baseline/map/spyder_dryadsgrove` B5). Benden must be beaten first, so it comes late. The other four can be avoided. Recommendation: keep.
6. **Three of the four sea doors end between rocks**, and the player can only swim back (B3). Nobody is trapped. Recommendation: keep.
7. **Volcoli is gone for good after running or losing.** This was decided in STORY-0273 and STORY-0279: as upstream. Nothing to decide.
8. **Route D is silent**, because its map asks for a tune by its file name (`baseline/map/spyder_routed` B4). The tune is there, with artist and licence. Recommendation: play it; upstream clearly meant to.
9. **Words for the user**: a boy gives his hurt pet away because the family can't pay the vet, and cries ("_SNIFF_"); his dad feels bad about it; "You must be rich"; the nymphs' "mortal", "Pray you survive your visit." and "Ungrateful man.", said to every player. Recommendation: keep, and tell the user about Ruff, which is the sad one.

What a builder should know:

- Every door of Route D is on the water, and its two rivers aren't joined: Flower City to the grove goes through Leather Town.
- The two halves of the grove aren't joined either. Test the south from the tunnel or from Route C's (15,0), the north from Cotton Town or from Route D.
- The trainers stay after a win, say nothing, and are gone on the next visit.
- Petra's Exapode has Lifeleech; upstream crashed when it fainted while Rockitten still had it. Decided in STORY-0296: test that ours goes on.
- "Talk Boy Healthy" and "Talk Boy Not Healthy" are left out in `left-out-events.yaml` until this story.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Ruff's owner takes back the right monster and gives upstream's reward.
- [ ] Volcoli's tile opens after the fight, however it ended.
- [ ] Doors to Cotton Town, the sea, Flower City and Leather Town all land right.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
