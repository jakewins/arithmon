# STORY-0313: kernel-quest

## Description

All PCs stop working. Mom bumps into the player, Calliope lets them pass and then fights, and behind Route B a data centre holds seven quiz computers, five trainers and the kernel at level 50.

Covers: map:spyder_routee, map:spyder_routeb, map:spyder_datacenter
Depends on: STORY-0238, STORY-0241, STORY-0242, STORY-0243, STORY-0249, STORY-0263, STORY-0273, STORY-0312, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_routee`

- We do not have this map. Upstream's is 20x20 with 16 events.
- Doors to: routeb, timber_town, tunnel.
- Trainers: `spyder_routee_calliope` (tumblebee:40 windeye:35); `spyder_routee_aiolos` (dune_pincher:35 dinoflop:40).
- Reads from elsewhere: `kernelquestbegin`.

`spyder_routeb`

- Our map is a placeholder: 1599 tiles differ from upstream's 20x40 map, and 0 of 23 events match. STORY-0238 replaces it.
- Doors to: datacenter, routee.
- Trainers: `spyder_routeb_electra` (dracune:35 pantherafira:45 tumbleworm:40); `spyder_routeb_cytherea` (fluttaflap:35 criniotherme:35 tumblebee:40); `spyder_routeb_nephthys` (conifrost:45 djinnbo:45); `spyder_routeb_sedna` (squabbit:40); `spyder_routeb_calypso` (ruption:40 puparmor:35 sumchon:40).
- Sets: `routebbillie`, `routebelectra`.

`spyder_datacenter`

- Our map is a placeholder: 530 tiles differ from upstream's 20x20 map, and 0 of 53 events match. STORY-0238 replaces it.
- Doors to: routeb.
- Trainers: `spyder_datacenter_fermi` (chromeye:35 angrito:35 sadito:35 happito:35 neutrito:35); `spyder_datacenter_onnes` (ouroboutlet:45 angrito:40); `spyder_datacenter_bayliss` (sockeserp:45 sadito:40); `spyder_datacenter_chomsky` (fancair:45 happito:40); `spyder_datacenter_lagrange` (windeye:45 neutrito:45).
- Wild monsters from: `db/encounter/spyder_datacenter.yaml`.
- Sets: `binary144`, `binary193`, `binary77`, `datacenterbillie`, `datascreen1`, `datascreen2`, `datascreen3`, `datascreen4`, `datascreen5`, `datascreen6`, `datascreen7`, `heaviest`, `kernelquest`, `lightest`, `smallest`, `tallest`.

## Doors in the water

STORY-0307 shut the doors in the water that lead here. When this story is built, take `spyder_routee` out of `SHUT_BY_WATER` in `src/game/world/water.ts`, and swim through each of them both ways.

The gold pass from here moves the doorman of Timber Town out of the gap to the Walled Garden, but its doors stay shut until STORY-0314 is built. Build that one first, or keep the doorman in the gap until then.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_routee.tmx
- maps/spyder_routeb.tmx
- maps/spyder_datacenter.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_routee.json`, `public/assets/events/spyder_routee.yaml` (after STORY-0238)
- `public/assets/maps/spyder_routeb.json`, `public/assets/events/spyder_routeb.yaml`
- `public/assets/maps/spyder_datacenter.json`, `public/assets/events/spyder_datacenter.yaml`

## What to build

- Six wrong-answer events ask for two different values of one variable at once, so they can never run. The one at 8,12 (`PC7 No`) runs on the right answer. Record what upstream does with a wrong answer and match it.

- After a right answer at any of the seven computers "Correct!" comes again without end, and the player is stuck: no condition ends
  the `PC… Yes` events. Upstream's data is the same. Seen at computer 7 in STORY-0273, and again in its review. It was so before.
- STORY-0273 brought back six wrong answers, which cannot run, and `PC2` (Kernel), once only. `PC7 No` is still left out.

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_routee`: `kernelquestbegin:yes`
- `spyder_routeb`: `routebbillie:yes`
- `spyder_datacenter`: `datacenterbillie:yes`, `datascreen1:yes`, `datascreen2:yes`, `datascreen3:yes`, `datascreen4:yes`, `datascreen5:yes`, `datascreen6:yes`, `datascreen7:yes`, `kernelquest:done`

## Baselines to capture

- `baseline/map/spyder_routee`
- `baseline/map/spyder_routeb`
- `baseline/map/spyder_datacenter`
- `baseline/event/data-centre-quiz`
- `baseline/event/wild-kernel`

## Out of scope

- The quizzes are upstream's. They are not math problems of ours.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Answer each computer right and wrong. Screens open as upstream's do, and none is left shut for good.
- [ ] PCs are broken in every cafe and bedroom while `kernelquest:yes` holds, and work again after it.
- [ ] The gold pass can be picked up once.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
