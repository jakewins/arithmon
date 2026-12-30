# QA: monster storage and the PC

**Verdict: PASS, with full-party B13 and parts of ui/pc B1 and monster-storage B12 as noted**

- Baselines: baseline/ui/pc, baseline/ui/monster-storage, baseline/ui/item-storage, baseline/mechanic/full-party (upstream c6b44db11). They were read and compared, not captured again.
- Our commit: 75f073c1, on `main` 3f9a6956. The long checks ran on the same storage code on `main` 9cf01ec, the pictures and window sizes on 141b73a and 8d8db2c. A catch, the PC, a save and a load also ran on 75f073c1; three old saves ran again one rebase earlier, on ca214927.
- QA by: the reviewer of STORY-0405, who did not write the change

## Saves

Loaded from the title, saved to a second slot, page loaded again, saved to a third, then the first overwritten. Every field of every monster was compared, with the order.

| Saves | Result |
|---|---|
| Six by `main` with 0, 1, 30, 31, 103 and 246 stored, a full party, hidden boxes with 4 and 2 | Same. No box over 30. The hidden boxes stay hidden |
| 731c885, 8bf06e0, c874b0f, ec18a5b, ef53ba0, 0cd1b1a, b87423b, with 11 to 261 stored | Same, but for the 15 removed species and HP cut to today's maximum, as in STORY-0405 |
| Ours, loaded and saved by the game of `main`, which then stores 2 more, and loaded by ours | Nothing lost, the 2 are there, the locker too |
| A load | Writes nothing |

## Facts

| Baseline | Result | Evidence |
|---|---|---|
| ui/pc B1 | pass, cathedral not checked | Both bedrooms here. The cafes of Candy and Timber Town open it in a trial merge with wip/maps. The cathedral has no PC event yet |
| ui/pc B2 to B9 | pass | Lines with one or no monster or item, texts, cancel, LOG OFF |
| ui/monster-storage B1 to B11, B13 to B18 | pass | Side by side; keys. Held items do not exist in our game |
| ui/monster-storage B12 | pass for INFO | TECH is deferred by the coordinator to STORY-0411, which has it as a criterion |
| ui/item-storage B1 to B8, B10 | pass | Side by side; 51 random visits. B9 does not occur |
| mechanic/full-party B1 to B8 | pass | Real catches: the sixth joins, the seventh goes to the shelter, a full shelter becomes KENNEL_1 with 30 and the caught one is alone in SHELTER |
| mechanic/full-party B9, B10 | pass | STORY-0239 loads the events now: the box is made hidden, shown with `hospitalcure:yes`, hidden again, and still hidden with its monster after a load |
| mechanic/full-party B11, B12 | pass | Show and hide by the campaign's events. That the shelter cannot be hidden: unit test only |
| mechanic/full-party B13 | not checked in the game | Unit test only |

## Keys

About 300 random key plans with hangs of 0 to 500 ms and held keys. A monster was released only after YES was chosen with a key pressed when the question was on the screen. After each plan all monsters were there once, the party had 1 to 6 with one that can fight, hidden boxes were the same, and the items added up.

## Pictures

In `qa/`, upstream left and ours right. Also with the longest names, 17 boxes, 73 kinds of item: 320x568, 390x844, 844x390 and 1920x1080 stay inside the window. Looked at: 320x568 and 1920x1080, no overlap.

## Deliberate differences

Those in the journal, all accepted. SHELTER is first in the list, because ours is there from the start of the game.

## Changed by the reviewer

- The first hold of Left or Right in each visit counted as one step only; upstream repeats a held key. One line in `ArrowRepeat`.
- `monsterVariable.ts` (STORY-0239) looks in the boxes, with a unit test.
- `qa/pc-storage-test.ts` passes the intro and finds SAVE by name (STORY-0250).

## Not checked

- The cathedral's PC. Browsers other than Chromium, a real phone.
- DISBAND can throw away story items without a question, as upstream. No story was played after that.
