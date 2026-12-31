# STORY-0303: candy-town

## Description

Enforcers check the party for the plague on arrival and take sick monsters. If all are sick the player wakes in the cafe with a present. Three houses buy paintings and trade, the gardener gives a present a day, and an egg may turn up.

Covers: map:spyder_candy_town, map:spyder_candy_cafe, map:spyder_candy_scoop, map:spyder_candy_house1, map:spyder_candy_house2, map:spyder_candy_house3
Depends on: STORY-0238, STORY-0241, STORY-0243, STORY-0244, STORY-0247, STORY-0248, STORY-0257, STORY-0260, STORY-0261, STORY-0264, STORY-0265, STORY-0273, STORY-0275, STORY-0281, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_candy_town`

- Our map is a placeholder: 2216 tiles differ from upstream's 40x40 map, and 1 of 39 events match. STORY-0238 replaces it.
- Doors to: candy_cafe, candy_center, candy_house1, candy_house2, candy_house3, candy_port, candy_scoop, greenwash, greenwash_greenhouse, route6, routec.
- Sets: `confiscation_candy`, `confiscation_done`, `elianeoutput`, `luckgiveegg`, `party_sick`, `seencandy`.

`spyder_candy_cafe`

- Our map is a placeholder: 205 tiles differ from upstream's 12x12 map, and 0 of 16 events match. STORY-0238 replaces it.
- Doors to: candy_town, greenwash_level3.
- Sets: `cafe_confiscation`, `cafe_done`, `chooses`, `flashback`, `incident_greenwash`.
- Reads from elsewhere: `confiscation_done`, `kernelquest`.

`spyder_candy_scoop`

- The map came in with STORY-0238. Upstream's is 13x11 with 7 events.
- Doors to: candy_town.
- Shops: `spyder_candy_scoop`, `spyder_candy_tech`.

`spyder_candy_house1`

- The map came in with STORY-0238. Upstream's is 10x8 with 16 events.
- Doors to: candy_town.
- Sets: `muse_bought`, `muse_bundle`, `muse_monsters`, `muse_starry`, `muse_trepidation`.

`spyder_candy_house2`

- The map came in with STORY-0238. Upstream's is 10x8 with 7 events.
- Doors to: candy_town.
- Sets: `cateye`, `prof_candy_hastraded`, `prof_willtrade`.

`spyder_candy_house3`

- The map came in with STORY-0238. Upstream's is 10x8 with 10 events.
- Doors to: candy_town.
- Sets: `catgirl_candy_hastraded`, `catgirl_candy_willtrade`, `giveegg`, `rhincus`, `shammer`.
- Reads from elsewhere: `luckgiveegg`.

## Doors in the water

STORY-0307 shut the doors in the water that lead here. When this story is built, take `spyder_candy_town` out of `SHUT_BY_WATER` in `src/game/world/water.ts`, and swim through each of them both ways.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_candy_town.tmx
- maps/spyder_candy_cafe.yaml
- maps/spyder_candy_scoop.tmx
- maps/spyder_candy_house1.tmx
- maps/spyder_candy_house2.tmx
- maps/spyder_candy_house3.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_candy_town.json`, `public/assets/events/spyder_candy_town.yaml`
- `public/assets/maps/spyder_candy_cafe.json`, `public/assets/events/spyder_candy_cafe.yaml`
- `public/assets/maps/spyder_candy_scoop.json`, `public/assets/events/spyder_candy_scoop.yaml` (after STORY-0238)
- `public/assets/maps/spyder_candy_house1.json`, `public/assets/events/spyder_candy_house1.yaml` (after STORY-0238)
- `public/assets/maps/spyder_candy_house2.json`, `public/assets/events/spyder_candy_house2.yaml` (after STORY-0238)
- `public/assets/maps/spyder_candy_house3.json`, `public/assets/events/spyder_candy_house3.yaml` (after STORY-0238)

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_candy_town`: `confiscation_candy:yes`, `confiscation_done:yes`, `party_sick:yes`
- `spyder_candy_cafe`: `cafe_confiscation:yes`, `cafe_done:yes`, `confiscation_done:yes`, `incident_greenwash:yes`
- `spyder_candy_house3`: `giveegg:yes`, `luckgiveegg:9`

## Baselines to capture

- `baseline/map/spyder_candy_town`
- `baseline/map/spyder_candy_cafe`
- `baseline/map/spyder_candy_scoop`
- `baseline/map/spyder_candy_house1`
- `baseline/map/spyder_candy_house2`
- `baseline/map/spyder_candy_house3`
- `baseline/event/confiscation`
- `baseline/event/sell-the-paintings`
- `baseline/event/candy-trades`
- `baseline/event/candy-garden`

## Out of scope

- The guard's flashback inside Greenwash (0306). Hospital (0309).

## Decided

- **The PC in the café opens the shelter as long as the party is empty**, whatever `kernelquest` says (`baseline/event/confiscation` B5: upstream leaves the player stuck for good).
- **The café's door never stays shut for a player who has no monster at all**, in the party or the shelter: Nora's Nudiflot 25 comes in every such case, also without a shelter (`baseline/mechanic/quarantine`, "Looks like a fault upstream").
- **To prove by play**: no order of infection, confiscation, the kernel's quest and the cure leaves anybody without a monster. From STORY-0312: `kernelquest` is no longer set after a loss against Beaverbrook.
- **With a full party the scientists' gift is used up**, and the monster waits in the box until the cure (`baseline/mechanic/quarantine` B6). Kept as upstream. The player gets no word about it; no monster is lost.
- **The gardener gives the present** since STORY-0273, unlike upstream.

## Decisions needed from the coordinator

From the baselines.

1. **Nobody tells the child that the monsters come back** (`baseline/event/confiscation` B6). Before the hospital there are only "to be quarantined until Greenwash develops a cure" and "the Enforcers took them to the Hospital!". The first kind word is the scientist's on the hospital's first floor. Recommendation: one line of our own, said by Henrik after his last text, because he speaks to a player who lost some as well as to one who lost all: "The nurses will look after them. You will get them back." If he should stay mean, Nora says it in the café, but then a player who lost only some never hears it.
2. **Back at the party ends a trade for good** (`baseline/event/candy-trades` B4, B10), so a wrong key loses the Zunna or the Propellercat. Recommendation: mark the trade as done only when a monster was traded, as the same question may come up for the other trades of the campaign.
3. **The trades say too little** (B2, B5, B8 there). Recommendation: Indiana says "I wish I could trade it for a nice quiet tuxemon, like a CATEYE." before the question as well; with both fossils ask once and let the player choose either; afterwards both repeat their first text.
4. **Tillie is silent with two paintings, and buys only once** (`baseline/event/sell-the-paintings` B5, B8). Recommendation: with two she offers to buy one, as with one; keep the single sale.
5. **The guard's story in the café is lost by one NO**, and NO lies under the cursor (`baseline/map/spyder_candy_cafe` B5, B7). Recommendation: ask again next time.
6. **The ancient egg has no use** (`baseline/event/candy-garden` B5). Recommendation: keep it as a find.
7. **For the user, words**: the enforcer's "Hand them over now ..." and "Don't you even think of trying to steal your tuxemon back" (can't be avoided with an infected monster); the guard's story (optional): "a chain reaction that destroys the entire facility", "Oh God... what have we done?"; milder: "Oh no... what have we done?". Recommendation: keep the first two with the line of point 1, and take the milder one for the third.

What a builder should know: the enforcer waits on the row (14..35,3) only, so who comes by the port or by sea meets him late or never. An infection caught after his visit is left alone. Nothing else in the town can be missed but points 2 to 5. The doors at (33,0), (34,0) and (39,28) to (39,35) lie in water.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Arrive with no, some and all monsters infected. Each path matches upstream, and the player always has a monster after it.
- [ ] Sell one painting, and all three as a bundle, for upstream's price.
- [ ] The egg comes only with upstream's lucky number.
- [ ] The Achievement Maniac (`spyder_citypark_house1`) gives his mission, and a player can finish it: get both fossils and Shammer (0306), then trade with
      the Cat Girl here (0261). All of it is built (STORY-0275), but two events are held back. To let him ask, delete `Talk Maniac1` and `Transfer Missions` below
      `spyder_citypark_house1` in `scripts/campaign/left-out-events.yaml`, keep `No Missions`, and run `npx tsx scripts/import-maps.ts spyder_citypark_house1`.
      If the trade, this town's boat or the laboratory is not there yet, do not do this, and move this line to the story that brings the last of them.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
