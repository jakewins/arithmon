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

## Decided

By the coordinator, 2026-12-31, from the baselines.

- **"Correct!" comes once**, and the screen opens. Upstream repeats it without end and holds the player for good (`baseline/event/data-centre-quiz` B2).
- **A wrong answer says "Wrong!"**, upstream's own word, without the fight, and the computer can be asked again at once. Upstream's player gets neither word nor fight, but a child has to see that the answer didn't fit. The screen stays shut.
- **Computer 7 says only "Correct!"** after the right answer: no "Wrong!", no Blasdoor.
- **After a loss to the Kernel nothing that follows happens**: `kernelquest` stays `yes`, Billie doesn't come, and the Kernel can be fought again. Our `wild_encounter` goes on after a loss, as upstream (`stopLostBattles` in `src/game/event/engine.ts`), so this needs a change for this event.
- **Billie's words after the win can't be missed**: the event has no tile and comes before the player can take a step. Test it, also after a save and a reload right after the battle.
- **The questions stay as they are.**

## The questions

| Computer    | Needed for the Kernel | Question                         | Choices, the right one marked         | Can a first grader know it?                            |
| ----------- | --------------------- | -------------------------------- | ------------------------------------- | ------------------------------------------------------ |
| 10, (17,18) | yes, first            | "11000001"                       | **Baobaraffe**, Statursus, Exclawvate | No. It is 193 in binary, Baobaraffe's number           |
| 8, (14,13)  | yes, second           | "Which is the smallest monster?" | **Ignibus**, Squink, Possessun        | Reading yes. Only by looking up the height: 68, 70, 69 |
| 5, (11,8)   | yes, third            | "10010000"                       | **Shammer**, Drokoro, Rhincus         | No. 144 in binary                                      |
| 9, (11,18)  | no                    | "Which is the heaviest monster?" | Apeoro, **Jemuar**, Mauai             | Only by looking up the weight: 145, 150, 139           |
| 7, (7,13)   | no                    | "Which is the tallest monster?"  | Pythock, **Snarlon**, Pigabyte        | Only by looking up the height: 154, 160, 155           |
| 4, (4,8)    | no                    | "Which is the lightest monster?" | **Snokari**, Woodoor, Furnursus       | Only by looking up the weight: 45, 46, 47              |
| 6, (17,8)   | no                    | "1001101"                        | **Shybulb**, Ruption, Narcileaf       | No. 77 in binary                                       |

Where the player can look up number, height and weight in our game, and for which monsters, was not checked. With three choices and no price for a wrong one a child gets through by trying: at the three computers that are needed the right answer is the first in the list. While the names are shown the question can't be seen any more.

## Decisions needed from the coordinator

From the baselines.

1. **Running from the Kernel** also finishes the quest upstream, and Billie praises the player. Recommendation: as after a loss, nothing that follows, so that only a win or a catch counts.
2. **The Kernel can be fought again** after the win. Recommendation: keep, as upstream. It is one of the few fights left at the end.
3. **Electra on Route B** is beaten for good after a loss upstream (`routebelectra`). Our engine ends a trainer's event at a loss, so by reading it is right already. Recommendation: test it.
4. **For the user, words:**

| Key                       | Speaker  | Avoidable | Now                                                                              | Milder proposal                                                    |
| ------------------------- | -------- | --------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `spyder_routee_calliope1` | Calliope | no        | "So you're the little squirt who crashed Omnichannel and blew up all our plans?" | "So you're the little one who upset all our plans at Omnichannel?" |

What a builder should know:

- **Fights that can't be avoided**: Calliope (Tumblebee 40, Windeye 35) and Aiolos (Dune Pincher 35, Dinoflop 40) on Route E; Electra (35, 45, 40), Cytherea (35, 35, 40), Nephthys (45, 45), Sedna (40) and Calypso (40, 35, 40) on Route B; Onnes (45, 40), Chomsky (45, 40) and the Kernel 50 in the data centre. That is 20 monsters of trainers, and the Kernel, with no healing place on the way, and wild monsters of 40 to 50 every 9 steps in the data centre. The player can turn back at any time.
- **A loss** leads to the place stored last. None of the three maps stores one.
- **The way there** is over the water: Route E's south bank can be reached only by a swim, so it needs Mom's surfboard.
- **What reads `kernelquest`**: the PCs in the bedroom, the cafes of Timber and Candy Town and the cathedral, the five people in the clinic (they set `bumpintomom`), and the data centre. None expects it after a loss to Beaverbrook.
- **The gold pass** lies at (1,14), before any computer or trainer, until it is taken. Nothing here can be missed for good. No one-way steps.

## Decided by the coordinator

All recommendations above are accepted. In short:

- "Correct!" comes once and the screen opens; "Wrong!" comes without the fight, and he may answer again at once.
- Running from the Kernel counts like a loss: the quest stays open. The Kernel is a `wild_encounter`, which goes on after a loss, so this needs a change in the code.
- The Kernel can be fought again, as upstream. Electra is not beaten by a loss: test it.
- The questions stay. The list with the answers goes to the user.
- Words: Calliope's "little squirt" goes to the user, with the milder line. Until he answers, upstream's words stay.
- **The hacker says "south-east of Timber Town"**, a deliberate difference (`spyder_cottontown_hacker2`). Upstream says "north-east" (`baseline/event/kernel-quest-begins` B3), but the way starts in the water at (33,39), the south-east edge of the town.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Answer each computer right and wrong. Screens open as upstream's do, and none is left shut for good.
- [x] PCs are broken in every cafe and bedroom while `kernelquest:yes` holds, and work again after it.
- [x] The gold pass can be picked up once.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
