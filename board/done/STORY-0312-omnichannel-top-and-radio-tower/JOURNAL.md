# STORY-0312: journal

## 2026-12-31: built

The three maps came with STORY-0238 and match upstream. The lift works again: both doors and both plates are upstream's, and our own sentence is gone. The two decided points held already, by reading and
by play, and now have tests with the real events (`omnichannel.test.ts`): a loss to Beaverbrook sets nothing, and the announcement runs to its end without him.

**Not to land before Kernel's quest (STORY-0313)**, see "After the win".

### Result for each fact

| Baseline                              | Same                 | Differs on purpose                                                | Not checked                                                                     |
| ------------------------------------- | -------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| map/spyder_omnichannel3               | B1 to B8             |                                                                   |                                                                                 |
| map/spyder_omnichannel4               | B1 to B9             |                                                                   |                                                                                 |
| map/spyder_radiotower                 | B1 to B7             |                                                                   |                                                                                 |
| battle/spyder_omnichannel_beaverbrook | B1, B2, B4 to B6, B8 | B4: grass behind the battle, as indoors everywhere. B7: see below | B3: 11.6 s with very quick taps (upstream 11). The other two times not measured |
| event/radio-announcement              | B1 to B4             | B5: runs to its end                                               |                                                                                 |

- **B7, lost**: nothing after the battle comes, `kernelquest` is not set, the money stays. The player wakes at the place stored last, healed in a café, without health in a clinic, as everywhere. Everything is there again, and the
  second try was played and won, with a save and a load before it.
- **Walkability**, `qa/walkability.ts --live 4`: no differences on all three maps, eight doors walked. The states "trainers beaten" and "announcement heard" have no baseline of their own; only characters differ there.
- **`qa/interactables.ts`**: floor 3 2 work, floor 4 10, the tower 6, none fails. Not checked by it: the plates from inside the lift, and Zoolander and Donald from (7,15) and (11,15).
- **Trainers of floor 3**: each fought to a win and once lost. Silent and gone afterwards.
- **The new battle screen**: Beaverbrook, Strauss, Carnegie and Byrne have a picture or character and throw their balls. The islands are grass.
- **Fought to the end** by keys: Beaverbrook won twice and lost three times, the three trainers won once. The other battles began for real and were ended by the test.
- **Films** on both PCs: YES twice, NO and back.

### Keys, saves, old saves

- Quick confirm, ten random keys, and a held Up with Space, through the whole scene: one battle, all three texts, the player free at (9,13). No menu opens while it runs, so nobody can save in it. A save can be made before the line, after
  the scene and after the announcement; after a load of each the player can walk on.
- A save between the battle and the announcement, and leaving the tower there: Beaverbrook, Zoolander and Donald are gone, the announcement comes in full.
- Whoever comes in with a fainted party is taken to the stored place, without the scene.
- **Old saves** (`leaveOmnichannel`): the first tower came on 2026-12-30, on the same day as the surfboard, and could be entered from floor 4. Whoever saved on row 16 or above without a win over Beaverbrook goes on in front of the lift, without
  the cure outside the front door, also with the board. Seven such saves were loaded.

### Two events on one step

A wild machine on the lift's tiles, on the stairs and on the sight of all three trainers: first the machine, then the lift, the stairs or the trainer. A loss to the machine in the lift leads to the stored place. The tower has no wild monsters.

### Without the pass

The nurse gives it once. DISBAND is only in the PC's item storage, so the pass must first be put there. Then the lift stays shut for good: no last battle, no announcement, no later words of Mom and Dante, no Kernel's quest. Everything else stays
open, the PCs too.

### After the win

| Set by                         | What changes                                                                                           | Waits for |
| ------------------------------ | ------------------------------------------------------------------------------------------------------ | --------- |
| the win                        | Beaverbrook, Zoolander and Donald are gone on the next visit; the scene never comes again              |           |
| `kernelquest:yes`              | the PCs at home, in the cafés of Timber and Candy Town and in the five clinics only say "Kernel panic" | 0313      |
| `kernelquest:yes`              | five people stand in Cotton Town's clinic. Spoken to, they set `bumpintomom`                           | 0313      |
| `bumpintomom`                  | in front of that clinic Mom and the hacker send the player to the data centre, `kernelquestbegin`      | 0313      |
| `kernelquestbegin`             | Calliope on Route E fights instead of sending the player back                                          | 0313      |
| `omnichannelradioannounce:yes` | Mom's and Dante's last words                                                                           |           |
| nothing                        | the Walled Garden (0314) asks for none of this                                                         |           |

**What a child loses until the quest is done**: monsters and items in the shelter, and with them any change of the team by PC; a seventh monster goes there and can't be fetched. One PC still works, as upstream: Billie's, upstairs in Paper Town. Nobody
says so. Not touched: healing, shops, the daycare, saving, the skill tree and all of the menu.

**The quest can't be done today**: Route E is reached only over the water and is shut there until STORY-0313. So the win would lead into a story that sends the player to a place nobody can get to.

Proposal: land this together with 0313. If it must go live before, the smallest way is to leave out one line, `set_variable kernelquest:yes` in "Stop!" of the tower. Then all of the ending plays and the PCs stay open, but 0313 must
set the variable for those who have won by then.

### Simulated

As in STORY-0311: one of the five first monsters at the level, helpers two levels lower, evolved, no items, 500 runs each, in percent (strongest technique / any one):

| Level | Helpers | Strauss   | Carnegie  | Byrne     | Beaverbrook |
| ----- | ------- | --------- | --------- | --------- | ----------- |
| 40    | 2       | 100 / 94  | 100 / 99  | 99 / 98   | 53 / 34     |
|       | 5       | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 99    |
| 45    | 2       | 100 / 98  | 100 / 100 | 100 / 100 | 87 / 68     |
|       | 5       | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100   |
| 50    | 2       | 100 / 100 | 100 / 100 | 100 / 100 | 95 / 92     |
|       | 5       | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100   |
| 55    | 2       | 100 / 100 | 100 / 100 | 100 / 100 | 99 / 96     |
|       | 5       | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100   |

Without healing on the way (strongest / any / strongest, but runs from each machine). "The way" is the 57 steps from the nurse to the lift; from the street it is 29. "All" is the three trainers with 78 steps between
them, then Beaverbrook.

| Level | Helpers | The way, then Beaverbrook | All in one go   |
| ----- | ------- | ------------------------- | --------------- |
| 40    | 2       | 24 / 18 / 55              | 4 / 0 / 4       |
|       | 5       | 100 / 83 / 100            | 93 / 18 / 98    |
| 45    | 2       | 52 / 35 / 87              | 12 / 1 / 24     |
|       | 5       | 100 / 100 / 100           | 100 / 84 / 100  |
| 50    | 2       | 82 / 52 / 96              | 40 / 5 / 53     |
|       | 5       | 100 / 100 / 100           | 100 / 98 / 100  |
| 55    | 2       | 92 / 75 / 99              | 49 / 9 / 76     |
|       | 5       | 100 / 100 / 100           | 100 / 100 / 100 |

Nobody has to fight the three trainers.

## 2026-12-31: review passed

See `QA.md`. No faults found. Lands together with STORY-0313 and STORY-0314.
