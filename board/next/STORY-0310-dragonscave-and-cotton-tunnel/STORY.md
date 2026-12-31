# STORY-0310: dragonscave-and-cotton-tunnel

## Description

Nine trainers, Tru for the second time, and the drokoro at level 50. The way out leads through the tunnel to Cotton Town, where five new people stand.

Covers: map:spyder_dragonscave, map:spyder_cotton_tunnel
Depends on: STORY-0241, STORY-0242, STORY-0243, STORY-0250, STORY-0257, STORY-0273, STORY-0279, STORY-0308, STORY-0309, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_dragonscave`

- Our map is a placeholder: 1466 tiles differ from upstream's 20x40 map, and 0 of 42 events match. STORY-0238 replaces it.
- Doors to: cotton_tunnel, routec.
- Trainers: `spyder_dragonscave_tomas` (allagon:35 allagon:35); `spyder_dragonscave_lessa` (allagon:37 allagon:37); `spyder_dragonscave_cailin` (dragarbor:36 dragarbor:36); `spyder_dragonscave_griffin` (bigfin:35 bigfin:35); `spyder_dragonscave_daenny` (eaglace:37 eaglace:37); `spyder_dragonscave_benden` (dragarbor:36 sapragon:38 dragarbor:36 sapragon:38); `spyder_dragonscave_ray` (ghosteeth:40); `spyder_nimrod_tru` (embazook:40 arthrobolt:40 hydrone:40); `spyder_dragonscave_lucille` (coleorus:40); `spyder_dragonscave_mal` (djinnbo:40).
- Wild monsters from: `db/encounter/spyder_dragonscave.yaml`.
- Sets: `dragonscavebenden2`, `dragonscavedrokoro`, `dragonscavemal`.

`spyder_cotton_tunnel`

- The tiles are upstream's. Of 34 events, 1 match, 4 differ and 29 are missing. 1 of ours are not upstream's.
- Events to fix: Candy Tuxeball, Create Angry Brute, Create Benden, Create Candy Tuxeball, Create Carlos, Create Concerned Brute, Create Cureall, Create Imperial Potion, Create Imperial Tea, Create Lazy Brute, Create Petrified Dung, Create Professor, Create Raise Melee, Create ShopAssistant, Cureall, Encounters, Environment, Imperial Potion, Imperial Tea, Petrified Dung and 13 more (see INVENTORY.md).
- Data: inside should be true.
- Data: map type should be dungeon, is unset.
- Data: map properties differ: slug, edges.
- Doors to: cotton_town, dragonscave, dryadsgrove.
- Trainers: `spyder_cottontunnel_carlos` (agnidon:35 legko:35).
- Wild monsters from: `db/encounter/spyder_cotton_tunnel.yaml`.
- Sets: `cottontunnel_candy`, `cottontunnel_cureall`, `cottontunnel_dung`, `cottontunnel_melee`, `cottontunnel_potion`, `cottontunnel_tea`, `cottontunnelbenden`.
- Reads from elsewhere: `dragonscavedrokoro`.

## The shut door

STORY-0308 shut the doors that lead here: from Route C, (12,23), which is reached after the cure, and from the Cotton Tunnel, (3,16), which opens with `dragonscavedrokoro:yes`. When this story is built, take `spyder_dragonscave` out of `SHUT` in `src/game/world/water.ts`, and go through both of them both ways.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_dragonscave.tmx
- maps/spyder_cotton_tunnel.yaml
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_dragonscave.json`, `public/assets/events/spyder_dragonscave.yaml`
- `public/assets/maps/spyder_cotton_tunnel.json`, `public/assets/events/spyder_cotton_tunnel.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_dragonscave`: `dragonscavebenden2:yes`, `dragonscavedrokoro:yes`, `dragonscavemal:yes`
- `spyder_dragonscave`, before and after beating: `spyder_dragonscave_ray`, `spyder_dragonscave_lucille`
- `spyder_cotton_tunnel`: `cottontunnel_candy:yes`, `cottontunnel_cureall:yes`, `cottontunnel_dung:yes`, `cottontunnel_melee:yes`, `cottontunnel_potion:yes`, `cottontunnel_tea:yes`, `cottontunnelbenden:yes`, `dragonscavedrokoro:yes`

## Baselines to capture

- `baseline/map/spyder_dragonscave`
- `baseline/map/spyder_cotton_tunnel`
- `baseline/battle/spyder_nimrod_tru-cave`
- `baseline/event/wild-drokoro`

## Out of scope

- Omnichannel.

## Acceptance Criteria

- [ ] Deferred from STORY-0241: fact B1 of `baseline/npc/spyder_drokoro` passes, it stands at (12,4).
- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Tru fights only if he was beaten at Nimrod, and only once more.
- [ ] Catch the drokoro, beat it, and run from it. Benden's words in the tunnel fit each case.
- [ ] The tunnel can be walked both ways after `dragonscavedrokoro:yes` and not before.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
