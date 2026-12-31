# STORY-0421 Journal

## 2026-12-31: Built

`evolutionQuestion` in `event/actions/evolution.ts` makes the text, and the scene only shows it. The rule for "There is only one." is
the item's category `fossil`, which only the two fossils have.

Played with real keys at 1024x576 and 256x144: the bag, a fossil on a Vivipere, eight quick ENTERs (nothing changes), then YES with
the other fossil, and a Lucky Bamboo on a Budaye. All 20 texts take two lines, at most 148 of 191 pixels wide in the first. The widest line above,
"PANTHERAFIRA is trying to evolve into CRINIOTHERME.", takes 225 of 256.

## The items that evolve a monster

| Items                                                                                                                         | How many in our game                                          | Who else needs them                                                                                                        |
| ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Rhincus Fossil, Shammer Fossil                                                                                                | One each, in the cave below the tunnel                        | The scientist in Greenwash makes a Rhincus and a Shammer of them. The Maniac's mission counts "both fossils" and "Shammer" |
| Miaow Milk, Pyramidion                                                                                                        | The Cotton Town shop never runs out                           | Nobody                                                                                                                     |
| Lucky Bamboo, Peace Lily                                                                                                      | The Candy Town shop never runs out                            | Nobody                                                                                                                     |
| Petrified Dung                                                                                                                | None yet. Upstream has one, in the Cotton Tunnel (STORY-0310) | Nobody                                                                                                                     |
| Earth, Fire, Metal, Water, Wood and Tech Booster, Flintstone, Thunderstone, Sweet Sand, Sea Girdle, Tectonic Drill, Stovepipe | None, upstream neither                                        | Nobody                                                                                                                     |
| Ox Stick                                                                                                                      | A shop sells it, without end                                  | Nobody. No kind of monster evolves with it either                                                                          |

## Other ways to lose something for good by an own choice

Only a list. Nothing here was changed. "Read" means that it was not played.

| What                                                                                                                                                             | Does the game ask?                                                              | Upstream                                      |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------- |
| **DISBAND in the item storage of the PC** throws away any item that the bag shows. Played with the Rhincus Fossil and the Sledgehammer, which nobody gives twice | It asks TAKE or DISBAND and the number, and then it is gone. No "are you sure"  | The same (`baseline/ui/item-storage`, B8)     |
| Selling. Fossils, tools, passes and paintings cannot be sold. Technical manuals can, and those from the dojo and the mansion are found once (read)               | Only the number                                                                 | The same (`baseline/ui/shop`)                 |
| Using a technical manual on a monster that knows fewer techniques than it can (read)                                                                             | No, "It worked!"                                                                | Not compared                                  |
| RELEASE in the box of the PC (read)                                                                                                                              | NO and YES, NO first, without the monster's name                                | The same (`baseline/ui/monster-storage`, B10) |
| RELEASE in the party (read)                                                                                                                                      | By name, NO first                                                               | The same (`baseline/ui/party`, B12)           |
| Trades in Flower City and the Timber house (read)                                                                                                                | The person asks, then we ask with name and level, NO first                      | Not compared                                  |
| Forgetting a technique (read)                                                                                                                                    | By name, NO first                                                               | Not compared                                  |
| The paintings for the muse in Candy Town (read)                                                                                                                  | She asks. YES sells one for $2000, and after that she buys no other             | The same events                               |
| Reviving the Rhincus fossil alone in Greenwash (read)                                                                                                            | YES or NO. Nothing says that "both fossils" of the mission is then out of reach | The same events                               |
| Deleting a mission (read)                                                                                                                                        | "Do you want to delete this mission?", NO first                                 | The same (`baseline/ui/missions`, B6)         |

**Found on the way, for STORY-0306 and 0303 (read):**

- Our `spyder_greenwash_level2.yaml` has only the events for the Rhincus fossil. Those for the Shammer fossil and for both are missing, so nothing
  sets `got_shammer` or `got_both_fossils`.
- Also with upstream's events the mission cannot be finished: `got_both_fossils` needs both fossils at once and uses them up, `got_shammer` needs the Shammer
  fossil alone, and there is only one.

## Review

PASS. The coordinator read the code and the test, and looked at the picture of the Rhincus Fossil. The keys were not played again.
