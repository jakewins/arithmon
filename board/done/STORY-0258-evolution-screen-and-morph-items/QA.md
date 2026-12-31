# QA: STORY-0258 Evolution and its items

**Verdict: PASS**

By a reviewer who did not write the change, on 2026-12-31, in headless Chromium with real keys. Parties, places and most new levels were set by
hand. The crowd, the mashed keys and the battles ran before the last rebase; items, closed tabs, saves and the trade on `main` d08eb897.

| Check                                                                                               | Result                                                                                                                     |
| --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Saves of 84f13e42 and 2ef1c7cb with five monsters past or near their level                          | nothing at the load. At the next level each is asked, one after the other, by its name: five questions if five win a level |
| NO                                                                                                  | asked again at the next level, not before                                                                                  |
| Real battles with two or more foes: won against Thri, Morningstar and Wan, lost against Morningstar | after the battle, before the rest of the trainer's event. The player walks                                                 |
| A and back mashed 70 times, A held with repeats, down held while A is tapped                        | no evolution                                                                                                               |
| Lucky Bamboo mashed from the bag                                                                    | still there, still Budaye                                                                                                  |
| Tab closed at the question, in the change, at the last text                                         | back to the save, nothing lost                                                                                             |
| Bamboo NO and YES, Pyramidion, Miaow Milk without a monster for it                                  | kept, used, used, "cannot be used"                                                                                         |
| Poisoned and ill, fainted, 1 HP and immune                                                          | all kept, with name, bond, steps, tastes and share of health. Seen and caught in the Tuxepedia                             |
| Party page, info page, storage, save and load                                                       | right                                                                                                                      |
| The saves in both older versions, and back                                                          | load. What those versions do not know (bond, illness) is lost, as before                                                   |
| Tweesher traded for Pharfan, then a level                                                           | asked, evolves into Pharavion                                                                                              |
| 256x144, a name of 15 W, Criniotherme                                                               | fits                                                                                                                       |

Added tests: the technique and the element (Vivipere), dodge against speed (Katacoon). Wild Katapill live on Routes 4 and A. Only a trainer has
a monster with a cause by variables (Chromeye).

## For the user

- The items of $2,000 do not say whom they help, in the shop or in the bag: "Technically, it's not bamboo at all. [...]", "A golden triangle that
  hums with celestial power." As upstream. The bag says so only after USE, and keeps the item.
- An evolved monster cannot be traded for what its first kind would give: Sandy wants a Tweesher, not a Heronquak. As upstream.

## Not checked

The sound. A real save of the player. The second counter of Cotton Town with keys.
