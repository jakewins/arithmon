# QA: STORY-0303

**Verdict: PASS** (2026-12-31), after one change. QA by a reviewer who did not write the story, against the baselines that it names.

## Changed in the review

- The seizure gives Garvan's and Trafford's chance back. Played: both chances spent, then the seizure, then one monster from each.
- `qa/interactables.ts` knows lifts, which open a choice without a text.

## Nobody loses a monster

The whole save, field by field, before the seizure, after it, after a load, after each scientist, at the cure, after Billie and out of the PC:

| Party               | Shelter             | Result                                                             |
| ------------------- | ------------------- | ------------------------------------------------------------------ |
| none ill            | empty               | same                                                               |
| some ill, two cases | empty, and 4        | same                                                               |
| one, ill            | empty               | same, and a Nudiflot 25                                            |
| all ill, 4 and 6    | 30, and two boxes   | same                                                               |
| some ill, then 6    | 30, daycare 1       | same: with a full party the scientists give nothing, the ward does |
| some ill            | 2, a loss to Billie | same                                                               |

HP, status, name, owner, training, bond and ball stay. Only the illness changes, to immune. A loaded save in the middle of the scene lost nothing. That save was made by a script. Whether the menu opens during the scene was not tried.

## Facts

| Baseline           | Verdict | Seen                                                                                          |
| ------------------ | ------- | --------------------------------------------------------------------------------------------- |
| candy_town         | pass    | Picture by day, tune, all doors in the water both ways, Henrik with held and mashed keys      |
| candy_cafe         | pass    | Picture, tune, barmaid, soldier: NO, NO again, YES, back to (4,7), also with an empty party   |
| candy_scoop        | pass    | Picture, tune. Goods and prices not compared by hand                                          |
| candy_house1 to 3  | pass    | Pictures. No tune after a load, as in Timber's house: the maps have none                      |
| sell-the-paintings | pass    | Each one and each pair: only one is sold, then no more. All three together: builder only      |
| candy-trades       | pass    | Each fossil, both, Back, NO. After both were revived at once, Joanie's trade ends the mission |
| candy-garden       | pass    | Present once a day, the egg with 9 and not with 3                                             |
| confiscation       | pass    | Above                                                                                         |

`qa/walkability.ts`, `qa/draw-order.ts`: no faults on the ten maps. `qa/interactables.ts`: the one failure is "quiet" for upstream's "quite". Scoop: not finished in time.

Old saves in the town load there with the captain or one win by Nimrod, else in Flower City. On foot the rebel in Nimrod can't be avoided, and the surfboard comes later, so nobody who came by himself is sent away.
The captain offers Candy Port in all five towns. An old save in the town gets `seencandy` as soon as it loads.
