# Journal

## 2026-12-31: built

The five maps came with STORY-0238. New here:

- **The four trades** are back, on the actions of STORY-0261. The answer is forgotten before the party opens, so going back, or NO to the last
  question, leaves the trade open. Sandy says what the other three say.
- **The captain asks once**, also with `seencandy` and without `seentimber`, by the same change as in Leather Town.
- **The captain's flashback is left out**, `Trigger Flashback` and `Flashback`, until the user has decided. No word was changed. The player walks to the
  counter and nothing starts, also in an old save with `ocaptain:yes`. To bring it back, delete the two entries in
  `scripts/campaign/left-out-events.yaml` and run `npx tsx scripts/import-maps.ts spyder_flower_scoop`.
- **Old saves** (`leaveClosedParts` in `rescue.ts`): the old Flower City had almost no walls. A save in the north west, at Nimrod's door or in the yard of
  the dojo would load behind the guard, from where the way leads only on to Timber Town. Such a player now stands in front of the clinic. Who
  may be there by the story stays: with `dojothrimonster` or `captainreturns` for the north west, with the pass for the yard.

### What needs the flashback

Nothing. Searched in all maps of the campaign:

- `ocaptain` is read and set only in the Scoop.
- `flashback` is on only while a scene plays, and only the colors of day and night look at it. Eight other maps set it for scenes of their own.
- The boat and the captain in five towns, and Lissa leaving, wait for `captainreturns`. The mansion sets it, after `foundcaptain` from its basement.
- What is lost is a hint: the scene is the only place that says that the captain went to the mansion. Lissa still says that nobody has seen him.

The scene itself works: played once from the old file, with its people, brown colors, camera and end. Not all its pages were compared.

### Doors

| Door                     | Behind it                                                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| (16,15) clinic           | Real. Heals free.                                                                                                               |
| (25,23) Scoop            | Real, without the flashback.                                                                                                    |
| (10,27), (8,25) pet shop | Upstream's map. Its own story (0287) is not done. Both ways out are open.                                                       |
| (15,21) house 1          | Real.                                                                                                                           |
| (23,17) house 2          | Real. As upstream, one leaves by (6..7,7), not where one came in.                                                               |
| (39,4), (39,5) Route 4   | Upstream's map, being checked in `wip/route4`. Open both ways.                                                                  |
| (27,0), (28,0) Route A   | Upstream's map, not checked by its story yet. The way back is open; people stand before the mansion.                            |
| (34,17) dojo             | The monk lets in only with `dojo_pass`. First floor (0291): the services are left out, the way back is open.                    |
| (19,9) Nimrod            | The guard is there until `dojothrimonster`, which the fourth floor of the dojo sets (0292). Out again by the front door (0294). |
| (11,3..5) Nimrod's gate  | Only from the north west. Behind it stands Tru, who fights.                                                                     |
| (0,9) Route 5            | Only from the north west, after Tru is beaten or coming back from Timber Town. Open both ways.                                  |
| (0,32..34), (25..27,39)  | In the river. Nobody gets there on foot.                                                                                        |

No open door traps the player.

### Result for each fact

`baseline/map/spyder_flower_city`

| Fact     | Result                                                                                                                           |
| -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| B1       | Same by the tiles in the inventory. Looked at by day and by night only around (37,4).                                            |
| B2       | Same: `qa/walkability.ts` finds no difference, also with `captainreturns` and with `dojothrimonster`, and with keys on 24 tiles. |
| B3       | Same, both ways. Route 5 tried with `dojothrimonster`.                                                                           |
| B4       | Same by walkability.                                                                                                             |
| B5 to B8 | Same.                                                                                                                            |
| B9       | Same. The barriers are gone after a win against Tru (the win was written into the session, not fought).                          |
| B10      | Same characters and tiles.                                                                                                       |
| B11      | Same, with the question and the open trade as decided.                                                                           |
| B12      | Same, by day and at 23:00.                                                                                                       |
| B13      | Same by the parts that can be reached. The way through the mansion, dojo and Nimrod was not played.                              |
| B14, B15 | Same. B14 by the code, not played.                                                                                               |
| B16      | Same texts, each from one side.                                                                                                  |
| B17      | See below.                                                                                                                       |
| B18      | Same.                                                                                                                            |
| B19      | Same, but one question instead of two.                                                                                           |
| B20      | Same: all five journeys.                                                                                                         |

`baseline/map/spyder_flower_center`, `_scoop`, `_house1`, `_house2`

| Fact                 | Result                                                                                              |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| center B1 to B3      | Same.                                                                                               |
| center B4            | The nurse and the computer answer. The sign says nothing, as in each clinic (STORY-0262).           |
| center B5            | Differs by decision of the user: healing is free. $100 before and after.                            |
| center B6            | Not played here (STORY-0263).                                                                       |
| scoop B1 to B4       | Same. The assistant was tried from (3,6) only.                                                      |
| scoop B5             | Not tried.                                                                                          |
| house1 B1 to B3      | Same, each person from one side.                                                                    |
| house1 B4, house2 B6 | Not tried.                                                                                          |
| house2 B1 to B5      | Same, also after `soldier_on_mission`.                                                              |

`baseline/event/flower-city-trades`

| Fact     | Result                                                                                                                                       |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| B1 to B7 | Same for all four, with these decisions: one more question, going back leaves the trade open, Sandy's text. After the trade they are silent. |

Going back, NO and two of a kind were played with Mieke. A monster in the PC was not tried: `has_monster` looks only at the party.
Old saves with a saved YES open the party once after loading. Going back ends it.

`baseline/event/captain-flashback`: B1 to B8 are left out on purpose.

`baseline/npc/spyder_flower_rockitten`: B1, B3, B4 and B5 are the same here. In 40 s Rockitten and Conileaf were seen on 13 and 21 tiles, all inside
upstream's box (3,21) to (9,25).

Walkability with `ocaptain:yes` was not run for the Scoop: only the scene that is left out reads it.

One run of all tests had a failure whose name was not kept, on a very busy machine. The three runs after it passed.

### For whoever merges

- `wip/route4` has a new entry `spyder_route4` right before `spyder_flower_city` in `left-out-events.yaml`: keep both.

## 2026-12-31: reviewed: PASS

- A pressed toward every wall, counter and thing from the tiles that can be reached, in the city, the clinic, the Scoop and both houses: only what the baselines
  name answers. That covers center B4, scoop B5, house1 B4 and house2 B6.
- Center B6: after a loss on Route 4 the player wakes at (6,7) with fainted monsters and can walk.
- City B14, played: from Route 5 only Route 5 and Nimrod's gate lead on. Behind the gate a guard stands in the way until Tru is beaten.
- The ten open doors from each side one can come from, tapped and held, and back with the key held.
- Old saves on 13 tiles of the city and 25 in the other maps: each can walk out. `captainreturns` in the north west stays there, as it should. On the
  tile of the monk or the guard the player can walk away. A saved YES opens the party once, and NO comes first in the question.
- The captain asks once in each state, and all five journeys arrive.
- The failed run of all tests: `trainer-battle.test.ts`, "counts turns fought". Rockitten had random stats and fainted in one turn in about 1 run of 90. Fixed.
  On a very busy machine seven more tests took longer than 5 s. They have 20 s now.

### Known

- A save in Timber Town, on Route 5 or in Nimrod from the old maps is not moved. From there one gets only to the north west. A load in the north west leads
  out of it, or a win against Tru. For 0294, 0296 and 0297.
- Nobody says where the captain is without the flashback, and nobody sends the player to the mansion early in the story. In the mansion two people still speak of their
  "drinking buddy", which belongs to the same decision of the user.
- The two events of the flashback now wait for STORY-0289, the mansion, because this story is done.
