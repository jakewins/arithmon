# STORY-0304: journal

## 2026-12-31: built

The maps came with STORY-0238. New here:

- **The bee** (`spyder_candy_inn2` in `scripts/campaign/left-out-events.yaml`): the apology comes once, and going back does not close the second question. In our engine it did close it, and the scene then ended without a present, as upstream (corrected in the review: the first baseline pressed B while the menu was still opening). The cause of the second apology: `Bee Event Stung` began in the fade before the map change and again after it. It now waits until the player is no longer in the monk's corner. `src/__tests__/candy-port.test.ts` plays the three answers over the map change.
- **The captain** in Candy Port shows the same lists as on the other landings: three towns, four with `seentimber`, five with `seencandy`.
- **Water doors**: `spyder_candy_port` and `spyder_diamond_hill` are no longer in `SHUT_BY_WATER`. The sea doors to Route C wait for STORY-0308.
- **Old saves**: the port, the inn and the hill are in `BEHIND_NIMROD`. Who cannot be there yet goes on in front of Flower City's clinic.

### Result per baseline fact

"Played" is with real keys in the running game.

| Fact                       | Result                                                                                                                                                                              |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bee B1, B2                 | Played, the three ways and all words. NO, mild, severe                                                                                                                              |
| Bee B3                     | Corrected in the review, see `QA.md`                                                                                                                                                |
| Bee B4                     | Played: the texts, player on (5,6) down, monk on (5,7) up. The signs over the heads were not looked at                                                                              |
| Bee B5                     | Presents as upstream: Cureall and Restoration, Tumbleworm 15, Tumblebee 20. The apology once, **not as upstream**                                                                   |
| Bee B6                     | Played with six monsters: Tumblebee 20 in the shelter. With a full shelter too: it moves to `Kennel_1`, the Tumblebee is first in a new one                                         |
| Bee B7                     | Played: the last text, no second present, monk on (5,7) on the next visit and after a load                                                                                          |
| Port B1                    | Tune played. The look was not compared                                                                                                                                              |
| Port B2                    | Walkability: no differences on foot, 53 live keys agree, 13 not checked; swimming 65 agree, 1 not checked. With `captainreturns:yes` no differences                                 |
| Port B3                    | Played both ways: inn, both doors to the town, both land doors of the hill, the hill's water doors. Sea doors: shut here, see below                                                 |
| Port B4                    | No traps, from the walkability check                                                                                                                                                |
| Port B5                    | Played: both answers, again, after a load, and Back                                                                                                                                 |
| Port B6                    | Played: each entry of each of the four lists, from Candy Port. All land on upstream's tile, and the player walks on                                                                 |
| Port B7                    | Changed as decided: three or four towns without `seencandy`                                                                                                                         |
| Inn, ground floor B1 to B4 | Doors, five people twice, tune. Look not compared. Walkability: 46 agree, 6 not checked                                                                                             |
| Inn, upper floor B1 to B4  | Door, tune, Jess and James with both answers, Back and the next talk. James gives no answer at once, as upstream. Walkability: 45 agree, 4 not checked, also with the monk on (5,7) |
| Hill B1 to B4              | Tune, doors, no people. Look not compared. Walkability: no differences on foot and swimming                                                                                         |

`qa/interactables.ts`: port 11, inn 8 and 14 work, 0 fail. Not checked: "Talk Monk After", which was played. `qa/draw-order.ts`: no faults.

### The bee under stress

- **Mashed confirm** picks YES and MILD ALLERGIC REACTION: a Tumbleworm, once. The other two presents are gone then, as upstream. Mashed confirm and Escape in turn: the same, and the player walks on.
- **Saved and loaded** with the variables of each step written by script: after the answer NO, after YES (asks for the reaction), while it buzzes, before the present. One present each time. With `beeevent:stung` on (1,5) nothing happens until the player takes a step; that save cannot be made in play, as the controls are locked then.
- **From the corner behind the monk**, where an old save can be: the talk works from (1,3), apology once, and the player is out.

### Nobody stranded

- **Saved and loaded** on the pier, on the doors, in both floors and on the hill, no money, one HP: the player walks on, and the captain's boat costs nothing.
- **Too early and weak** (level 5, no money, last healed in Flower City), in a trial merge with wip/candy: by boat to the port, into the town, past Henrik, lost for real to Gunner at Route 6, wakes in Flower City's clinic, walks on.
- **A loss in the port's water** (by script) after a visit to the inn: the player wakes in Candy Town's café, where the last place was. The inn stores none.
- **A swimmer who asks the captain** in Leather Town, Flower City and Timber Town comes to Candy Port on land.
- **Old saves**: from each tile of the old port, inn and hill the rescue finds a tile with a way out. A save on the pier without the captain, a win on the way or the surfboard loads in front of Flower City's clinic (played). On (1,2), (2,2) and (1,3) of the upper floor the way out is the talk with the monk.

### Trial merge with wip/candy and wip/routec

With both, all sea doors between the port, the town and Route C lead both ways to upstream's tiles.

### With the user

The words of Lyle and Bob and the bee's question are upstream's until there is an answer.

## 2026-12-31: review passed

See `QA.md`. One fix: Back at the bee's first question ends the talk, as upstream. The baseline was wrong there. It may land before STORY-0303.
