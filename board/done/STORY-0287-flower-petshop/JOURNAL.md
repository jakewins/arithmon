# Journal: STORY-0287

## 2026-12-31: built

The map, its events and the shop came with STORY-0238 and STORY-0264, and all 16 events match upstream's. Played through, nothing had to change in the
game. New is `src/__tests__/petshop.test.ts`: one Vivipere, a second only for a Vivicinder, and the shelter for a full party.

### Can a child get a Vivicinder?

**No, not in the part that is there today, and not later in the campaign.** A Vivipere becomes one if a monster of the party knows the technique
Salamander when the Vivipere wins a level. Searched in all of upstream's maps, encounters, shops, machines and evolutions of the campaign:

- Eight kinds learn Salamander: Agnsher, Criniotherme, Pantherafira, Mingdyn, Foxko, Abesnaki, Medushock and Vivicinder. The first seven belong only to
  trainers. Nobody sells, gives, trades or leaves one in the grass, and nothing that the player can get evolves into one.
- No machine teaches it. `add_tech` gives it once, to a monster of Yangchen in the dojo.

What a Vivipere becomes instead, at the first level it wins where the cause holds:

| Form       | Today                                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------ |
| Vivitrans  | Yes, at any level, after a battle inside a building: the mansion, or a trainer inside whom the child has not beaten yet. |
| Vivisource | Yes, a male at level 24.                                                                                                 |
| Viviteel   | Yes, a female at level 24.                                                                                               |
| Vivitron   | Yes, a male from level 26 that refused at 24 and 25. A female becomes Viviteel first.                                    |
| Vividactil | With petrified dung from the Cotton Tunnel (STORY-0310), or a fossil.                                                    |
| Viviphyta  | Never: it would have to be of the type wood.                                                                             |

**With any of these six, Denzel only asks "Did you get Vivipere to morph yet?", each time and for good.** He does not notice the form that the child
brings. That is upstream's fault, kept as decided.

### Result for each fact

`baseline/map/spyder_flower_petshop`

| Fact | Result                                                                                         |
| ---- | ---------------------------------------------------------------------------------------------- |
| B1   | Same: picture, music, and `qa/walkability.ts` finds no difference, also with keys on 24 tiles. |
| B2   | Same, all five ways, with a tap and with a key held for three seconds.                         |
| B3   | Same from both sides.                                                                          |
| B4   | Same: 21 tiles in a minute, also in front of the back door.                                    |
| B5   | Tried on four tiles: silent.                                                                   |

`baseline/event/vivipere-gift`

| Fact | Result                                                                                                                                       |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| B1   | Same.                                                                                                                                        |
| B2   | Same. It is in the PC under SHELTER. With six ill monsters too: it is healthy there, and the PC offers only RELEASE while the party is full. |
| B3   | Same.                                                                                                                                        |
| B4   | Same, also with a full party: the second one goes to the shelter.                                                                            |
| B5   | Same: the six forms, each alone.                                                                                                             |
| B6   | Same.                                                                                                                                        |
| B7   | Same, both doors.                                                                                                                            |
| B8   | By the data and the tests of STORY-0258, not played.                                                                                         |

`baseline/ui/monster-shop`

| Fact   | Result                                                                                                        |
| ------ | ------------------------------------------------------------------------------------------------------------- |
| B1, B2 | Same.                                                                                                         |
| B3, B4 | Same. There is no question before the money is gone: confirm on the monster, confirm on the number.           |
| B5     | Same. A shelter with 30 gets the name `Kennel_1`, and the monster is in a new one. A save keeps both.         |
| B6, B7 | Same. The stock is kept by a save.                                                                            |
| B8, B9 | Same.                                                                                                         |
| Faults | Not copied (STORY-0264): a bought monster counts as caught, and the picture is of the monster that is chosen. |

### Keys

- Gift: Space held for 12 seconds gives one text and nothing more. Space and Enter mashed for 12 seconds give one Vivipere, and one more with a
  Vivicinder. No menu opens while Denzel talks, so nobody can save in the middle. Closing the tab there loses nothing: the gift comes again.
- Shop: Space held buys nothing. **Mashed keys buy monsters, $500 each, while the money lasts**, as upstream.

### Not checked

- The gift on `wip/keys`. By reading, that branch changes neither the events nor the shop, only which presses count while a window opens.
- The inventory: run again, no difference on this map. Not committed, as agreed.

## 2026-12-31: Review passed

All facts are in [QA.md](QA.md). Nothing was changed.
