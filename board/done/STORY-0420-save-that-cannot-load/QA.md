# STORY-0420 QA

**Verdict: PASS** (2026-12-31, by a reviewer who did not build it), with one small fix in a commit of its own: two tabs.

## No good save is refused

Each save was loaded by `main` and by this branch, and the results were compared: monsters, health, techniques, boxes, number of items, place.

| Saves                                                                                             | Result                                                                                                   |
| ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 2717 different saves left from earlier reviews, of many versions                                  | The same, but for 99 test saves whose whole party is of removed kinds                                    |
| A save in the format of April on each of the 109 maps that any version had, also the renamed ones | All load, on the same place                                                                              |
| Each of the 289 kinds of monster that any version had, alone in the party and in the box          | 275 load. The other 14 are gone from the game: refused alone in the party, left out of the box as before |
| Empty party; unknown items and techniques                                                         | Load as before                                                                                           |

**The 14 removed kinds** (Chenipode, Snock, Pythock, Thumpurn, Chloragon, Helipi, Stonifly, Wrougon, Waysprite, Demosnow, Lucifice, Mk01_proto, Merlicun, Snarlon): in the whole history none was wild,
given or traded, and those that something evolved into came from another of the 14. No player can have one. `main` loaded such a save with an empty party. It is refused also when a box holds a known monster.

Also refused now, and loaded on `main`: a place that is no whole number, and a monster without level or health or with less than 0. By the code no version could write these: the place was always rounded, and health never
went below 0. A `null` health still loads.

## A damaged save is not written over

Real keys, at 256x144 and 1024x576.

| Case                                                                      | Result                                                                                                             |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Save screen: ENTER, ENTER, and 40 quick ENTERs                            | Text, then the question on KEEP. Nothing changes                                                                   |
| OVERWRITE and DELETE on purpose                                           | Work                                                                                                               |
| New Game with only a damaged save                                         | Starts, the save is still there                                                                                    |
| Damaged autosave                                                          | Says the same. No event of the campaign writes one                                                                 |
| **Two tabs: the other tab saves in a slot that this list shows as empty** | **Fixed.** The game there was lost without a question, on `main` too. Now the slot is read again when it is chosen |
| Two tabs: a good slot becomes one that cannot be opened                   | Fixed too: the text comes first, and then KEEP                                                                     |

The words are short, and fit on two lines in both sizes. "grown-up" is the hardest one.

## A failed load leaves the game alone

From the pause menu, with cut text, a newer version, an unknown map and no party: name, money, monsters, bag, variables, fights, skills and music are as before, the player walks, the save is as before. From the title
the menu goes on. The test in `save.test.ts` damages each field of a save in six ways.

(`party_lost_hp` changed once, because the script had lowered the health just before. The next loads changed nothing.)

## Remarks

- One damaged monster in a box refuses the whole save, while a box that is damaged as a whole is left out (STORY-0299). The save is not lost, and no version writes such a monster.
- The list now builds each save: 6 slots with 126 monsters each take 20 to 30 ms.
- Code: small and clear.

## Not checked

- Safari, Firefox, a full or blocked storage. The new fix has no test of its own; it was played.
- Two tabs that save in the same moment, after the question is open.
