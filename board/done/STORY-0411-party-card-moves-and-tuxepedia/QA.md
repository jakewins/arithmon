# QA: Party, player's card, techniques, monster page and tuxepedia

**Verdict: PASS** (second look; the first found four small todos)

- Baseline: baseline/ui/party, player-card, monster-moves, monster-info, journal
- Our commit: STORY-0411 with its four todos done, rebased on `main` d4fd3883, which has the storage
- QA by: the reviewer agent, who did not write the change

Headless Chromium at 1280x720, 844x390 and 390x844; the slots also at 1920x1080. The ink of every text was measured on the pages of
all 261 monsters, all 247 techniques and all pages of the tuxepedia, in both units.

| Fact                                | Result      | Evidence                                                                                                                                     |
| ----------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| party B1 to B4 slots, numbers       | pass        | Second look: all 261 names with levels 1 to 100 leave a free pixel between the lines: qa/slots-fixed.png. Before: qa/slots-letters-touch.png |
| party B5 to B8 keys, menu           | pass        | random keys, pictures                                                                                                                        |
| party B9 to B11 MOVE, SORT, order   | pass        | the same party, field for field, after move, release, sort, save, reload and load                                                            |
| party B12 to B14 RELEASE            | pass        | see "No monster lost"                                                                                                                        |
| party B15 to B18 items              | not checked | STORY-0282                                                                                                                                   |
| party, status pictures              | not checked | ours has none; STORY-0268 names them                                                                                                         |
| monster-info B1 to B7               | pass        | nothing overlaps or is cut off, seen and caught                                                                                              |
| monster-info B8, B10, B14, B15      | pass        | qa/monster.png, metric and imperial                                                                                                          |
| monster-info B9 own size            | not checked | STORY-0246                                                                                                                                   |
| monster-info B11, B13, B16          | not checked | STORY-0246                                                                                                                                   |
| monster-info B12 ball and origin    | not checked | STORY-0412                                                                                                                                   |
| monster-moves B1 to B7              | pass        | the longest text has five lines and fits: qa/techniques.png. Speed is STORY-0267                                                             |
| player-card B1 to B4, B6 to B8, B11 | pass        | 15 wide letters, $999999999, 100 battles: qa/card.png. Playtime is STORY-0412                                                                |
| player-card B5, B9, B10             | not checked | distance and bond: STORY-0246                                                                                                                |
| journal B1 to B6, B8 to B12         | pass        | qa/tuxepedia.png. B2: seen and caught also in a loaded save, by a wild fight and a throw                                                     |
| journal B7                          | pass        | Second look: open 1-20, turn two pages, cancel: the cursor is on 1-20                                                                        |
| journal B13 to B15                  | pass        | played in a scratch event: seen, then caught, a caught one stays caught and is not `seen`                                                    |
| a trainer's later monsters          | pass        | Second look: a fight with three, won: one, two, then three seen                                                                              |

## No monster lost

Six runs of random keys over MOVE, SORT, RELEASE and cancel, three of them with hangs of up to 500 ms, about 1,400 presses and 12
releases. At each step the monsters left and those released made six, no field had changed, and one could fight. One run went down to
a single monster and stayed there.

The confirm key pressed 14 times or held, with hangs of 0, 150, 300 and 500 ms: RELEASE let nobody go, and EXIT stayed in the game.

## Other checks

- The bag: a potion skips healthy and fainted monsters, a revive goes only to fainted ones. In battle the potion works too.
- The list of 248 is right: each number is upstream's, none is double, and 13 more have no number upstream either. Every monster that
  the campaign's maps, encounters and evolutions name is among ours. Upstream counts 393, with the other campaigns.
- `has_tuxepedia` now reads its arguments as upstream. No event of ours uses it yet, so nothing changes in play.
- `qa/monster-info-viewer-test`, `text-fidelity`, `text-crispness` and `pixel-font-readability`: OK.

## Second look

- The slots are 20 high at a pitch of 21, upstream 16 at 20. Six fit, the last ends 10 pixels above the edge. Nothing reaches the bar, the
  edge or the texts beside it: the party at 1280x720, 390x844 and 1920x1080, the bag at 1280x720. The drop-off list of the storage draws the
  same view and was looked at.
- Again on the final code: move, release, sort, save, reload and load give the same party; each screen returns to its line; a potion and
  a revive from the bag; `qa/pc-storage-test`.
- Also on the final code: the trainer's fight, RELEASE and EXIT mashed with hangs of 300 ms, and one more random run with a release.
- Before the last rebase, which did not touch these screens: the text of all pages measured, and the slots at all sizes.
- An evolution counts as caught: by its unit test and the code, not played.

## Not checked

Sound by ear, touch, other browsers, and INFO and TECH in the storage (STORY-0413).
