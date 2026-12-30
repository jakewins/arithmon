# STORY-0266: cotton-town-buildings

## Description

The cafe, the Scoop, the art shop and two houses. The tiles are right. Most events were rewritten with our own text: 11 of 12 in the Scoop differ, and in the art shop 23 differ and seven are missing.

Covers: map:spyder_cotton_cafe, map:spyder_cotton_scoop, map:spyder_cotton_artshop, map:spyder_cotton_house1, map:spyder_cotton_house2
Depends on: STORY-0237, STORY-0238, STORY-0241, STORY-0243, STORY-0244, STORY-0248, STORY-0249, STORY-0257, STORY-0260, STORY-0264, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_cotton_cafe`

- The tiles are upstream's. Of 25 events, 1 match, 15 differ and 9 are missing. 4 of ours are not upstream's.
- Events to fix: Cayden Talk, Create Assistant (1st), Create Barmaid - accessible, Create Barmaid - hidden away, Create Florist (1st), Create Goth (1st), Create Granny (1st), Create Hacker, Create Homemaker (1st), First Visit to Cotton Cafe, Heal Tuxemon, Hillary Talk, Hillary Talk 2, Juliana Talk, Juliana Talk 2, Lotus Talk, Rand facing, Route Music, Talk Barmaid, Talk Barmaid (1st) and 4 more (see INVENTORY.md).
- Doors to: cotton_town.
- Trainers: `spyder_cottoncafe_cayden` (capiti:4 tweesher:4).
- Sets: `cafebattle`, `chooses`, `introdcottoncafe2`, `visitedcottoncafe`.

`spyder_cotton_scoop`

- The tiles are upstream's. Of 12 events, 1 match, 11 differ and 0 are missing. 1 of ours are not upstream's.
- Events to fix: Assistant Talk, Create Assistant, Create Shopkeeper, Create Tech Shop, Devices, explain, Devices, no explain, Open Shop, Open Tech, Receive capture device, Teleport to Cotton Town.
- Doors to: cotton_town.
- Shops: `spyder_cotton_scoop`, `spyder_cotton_tech`.
- Sets: `heardcapture`, `visitcottonmart`.

`spyder_cotton_artshop`

- The tiles are upstream's. Of 32 events, 2 match, 23 differ and 7 are missing. 11 of ours are not upstream's.
- Events to fix: Afford Pay, Barmaid Sell Bundle, Barmaid Sell Bundle Op, Barmaid Sell Monsters, Barmaid Sell Monsters Op, Barmaid Sell Starry, Barmaid Sell Starry Op, Barmaid Sell Trepidation, Barmaid Sell Trepidation Op, Barmaid Sold Bundle, Barmaid Sold Nothing, Billie Visit, Cannot Affort, Create Five, Create Four, Create Monster, Create Starry, Create Trepidation, Florist Talk, Goth Talk and 10 more (see INVENTORY.md).
- Doors to: cotton_town.
- Sets: `artshop_billie`, `barmaid_monsters`, `barmaid_sell_bundle`, `barmaid_starry`, `barmaid_trepidation`, `bought_bundle`, `bought_monsters_eyes`, `bought_starry`, `bought_trepidation`, `has_sold_painting`, `has_sold_paintings`, `paygallery`.

`spyder_cotton_house1`

- The tiles are upstream's. Of 6 events, 0 match, 6 differ and 0 are missing. 1 of ours are not upstream's.
- Events to fix: Create Firefighter, Create Homemaker, Go outside, Talk Firefighter, Talk Homemaker, Watch TV.
- Doors to: cotton_town.

`spyder_cotton_house2`

- The tiles are upstream's. Of 8 events, 2 match, 6 differ and 0 are missing. 1 of ours are not upstream's.
- Events to fix: Create Catgirl, Create Picnicker, Create Shopkeeper, Talk Catgirl, Talk Picnicker, Talk Shopkeeper.
- Doors to: cotton_town.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_cotton_cafe.tmx
- maps/spyder_cotton_scoop.tmx
- maps/spyder_cotton_artshop.tmx
- maps/spyder_cotton_house1.tmx
- maps/spyder_cotton_house2.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_cotton_cafe.json`, `public/assets/events/spyder_cotton_cafe.yaml`
- `public/assets/maps/spyder_cotton_scoop.json`, `public/assets/events/spyder_cotton_scoop.yaml`
- `public/assets/maps/spyder_cotton_artshop.json`, `public/assets/events/spyder_cotton_artshop.yaml`
- `public/assets/maps/spyder_cotton_house1.json`, `public/assets/events/spyder_cotton_house1.yaml`
- `public/assets/maps/spyder_cotton_house2.json`, `public/assets/events/spyder_cotton_house2.yaml`

## What to build

- Replace our events with upstream's. Upstream's art shop calls `remove_noc` by mistake. The player sees the sold painting stay on the wall until the next visit (`baseline/event/buy-a-painting` B3, B4). Keep that.
- Upstream crashes when the player says YES without enough money, for the $50 fee and for the paintings, as its `money_is` misreads written numbers. Do what its events mean instead: see "Looks like a fault upstream" in `baseline/event/buy-a-painting` and `baseline/event/gallery-fee`.

- The five free Tuxeballs can't be lost: cancelling the question asks again, and only an answer sets `visitcottonmart`. Upstream sets it before the answer. Ours has this already in `public/assets/events/spyder_cotton_scoop.yaml`: keep it when the events are replaced.

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_cotton_cafe`: `visitedcottoncafe:yes`
- `spyder_cotton_artshop`: `artshop_billie:yes`, `barmaid_sell_bundle:yes`, `bought_bundle:yes`

## Baselines to capture

- `baseline/map/spyder_cotton_cafe`
- `baseline/map/spyder_cotton_scoop`
- `baseline/map/spyder_cotton_artshop`
- `baseline/map/spyder_cotton_house1`
- `baseline/map/spyder_cotton_house2`
- `baseline/battle/spyder_cottoncafe_cayden`
- `baseline/event/capture-lesson`
- `baseline/event/buy-a-painting`
- `baseline/event/gallery-fee`
- `baseline/event/billie-at-the-gallery`
- `baseline/event/cafe-talk`
- `baseline/event/heal-at-the-cafe`

## Out of scope

- Selling the paintings in Candy Town (0303).

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] The cafe heals, plays its sound and gives the Tuxepedia app once.
- [ ] The Scoop gives five tuxeballs once, and both shop counters sell upstream's goods.
- [ ] Each painting can be bought once. Bought alone it is gone from the wall on the next visit; bought as the set, at once.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
