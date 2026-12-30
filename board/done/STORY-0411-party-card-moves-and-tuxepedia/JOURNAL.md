# STORY-0411 journal

## 2026-12-30: built

TUXEMON, PLAYER and TUXEPEDIA open screens laid out as upstream. The colours of the pages are drawn in code, because
`ATTRIBUTIONS.md` does not name upstream's backgrounds. No picture or sound was added.

`src/game/ui/partyView.ts` draws the six slots for the party and for the bag. The page of a monster and the page of its
techniques take a list of monsters, so that the storage can open them too.

### baseline/ui/party

| Fact             | Result                                                                          |
| ---------------- | ------------------------------------------------------------------------------- |
| B1 slots         | As upstream. The slot is 4 pixels taller, so the name does not touch the level. |
| B2 a slot        | Name, level, bar and small moving picture. No gender yet (0246).                |
| B3 left side     | As upstream, with the picture going up and down.                                |
| B4 numbers       | Three digits fit, seen at level 100.                                            |
| B5 keys          | As upstream. The cursor sound is called in the code, not heard.                 |
| B6 cancel        | As upstream.                                                                    |
| B7 menu          | As upstream.                                                                    |
| B8 INFO, TECH    | As upstream.                                                                    |
| B9 MOVE          | As upstream. Cancel puts the monster back.                                      |
| B10 order        | Kept over a save.                                                               |
| B11 SORT         | As upstream, all four.                                                          |
| B12 question     | As upstream, but cancel is NO.                                                  |
| B13 message      | As upstream.                                                                    |
| B14 the only one | As upstream, and also for the last one that can fight.                          |
| B15 to B18 items | Left out: our monsters hold nothing yet (0282).                                 |

### baseline/ui/monster-info, a monster of the party

| Fact                             | Result                                                                      |
| -------------------------------- | --------------------------------------------------------------------------- |
| B8 card                          | Name, level, picture, height, weight, types, experience and the six values. |
| B9 own size                      | We show the species' height and weight: ours have none of their own (0246). |
| B10 experience                   | As upstream: 0 of 91 at level 5, 29,700 of 29,701 at level 99.              |
| B11 tastes, B13 bond, B16 gender | STORY-0246.                                                                 |
| B12 ball and origin              | Left out: our saves do not record them (0412).                              |
| B14 keys                         | As upstream.                                                                |
| B15 units                        | As upstream. Height and weight use the small font, so that the longest fit. |

B1 to B7 are the tuxepedia's page, below.

### baseline/ui/monster-moves

| Fact                  | Result                                                                                                                |
| --------------------- | --------------------------------------------------------------------------------------------------------------------- |
| B1 list               | As upstream. The Dark Power cost of each technique is on the right.                                                   |
| B2 facts              | As upstream.                                                                                                          |
| B3 types, speed, text | Types and text. Our techniques have no speed yet (0267). Every text was measured: all fit, the longest in five lines. |
| B4 to B6 keys         | As upstream.                                                                                                          |
| B7                    | As upstream.                                                                                                          |

20 techniques with names from before upstream's data have no text (0267).

### baseline/ui/player-card

| Fact              | Result                                                                                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| B1 card           | The same lines in a larger font, without playtime (0412) and distance (0246): we count neither. The map figure stands for the battle picture, which has no named artist. |
| B2 seen           | As upstream.                                                                                                                                                             |
| B3 empty          | As upstream.                                                                                                                                                             |
| B4 battles        | As upstream.                                                                                                                                                             |
| B5 distance       | Left out, see B1.                                                                                                                                                        |
| B6 highest values | 15 wide letters, $999999999 and 100 battles fit.                                                                                                                         |
| B7, B8 keys       | As upstream.                                                                                                                                                             |
| B9 party page     | Levels and alignment. No distance for each monster.                                                                                                                      |
| B10 bond          | STORY-0246.                                                                                                                                                              |
| B11 six monsters  | Fits.                                                                                                                                                                    |
| B12 silent        | From the code, not heard.                                                                                                                                                |

### baseline/ui/journal

| Fact               | Result                                                                                    |
| ------------------ | ----------------------------------------------------------------------------------------- |
| B1 ranges          | As upstream, but up to 361-378: our highest number is 378.                                |
| B2 counts          | As upstream, of the 248 numbered monsters that we have.                                   |
| B3, B4 keys        | As upstream.                                                                              |
| B5 rows            | As upstream. Every name fits.                                                             |
| B6, B7 keys        | As upstream.                                                                              |
| B8, B9 page        | As upstream.                                                                              |
| B10, B11 keys      | As upstream.                                                                              |
| B12 `open_journal` | As upstream.                                                                              |
| B13, B14 actions   | As upstream, in unit tests. `has_tuxepedia` took its arguments in the wrong order before. |
| B15 other labels   | A warning in the log. The event goes on, so a typo cannot stop the game.                  |

### Deliberate differences

- Cancel during MOVE puts the monster back. Upstream mixes up the party the next time.
- The last monster that can fight has no RELEASE.
- Cancel on the question is NO. Upstream does nothing.
- No name in the tuxepedia is cut off or runs under the health bar.
- The letters of the card are readable.
- "Tuxepedia: 0.3%" has no "!" after it.
- The page of the techniques shows Dark Power.
- UNIT in the options is kept in the browser, not in the save, like the volumes.

### Checked

In Chromium at 1280x720, with one and with six monsters, levels 3 to 100, the longest names of monsters and techniques,
and an empty and a full tuxepedia. RELEASE was tried with 25 fast SPACE and with keys during hangs of 150, 300 and
500 ms: nobody was released.

### Not checked

Sound by ear, other browsers and touch. The pictures were compared by eye by the one who built it.

## 2026-12-30: reviewed, needs fix

By an agent that did not write it. `QA.md` has the facts, `todos/open/` four small todos: letters that touch in the party slots, a
trainer's later monsters that are not seen, the cursor in the tuxepedia, and left-out things that no story names. Two criteria are
open again. No monster was lost under random and mashed keys. TECH in the storage still waits for STORY-0248.

## 2026-12-30: the four todos

Rebased on `main` with STORY-0250.

- 01: the slots are 20 high at a pitch of 21 (upstream 16 at 20), in `partyView.ts`. The ink of all 261 names was measured, with
  every level from 1 to 100: at least one free pixel between the lines, and nothing reaches the health bar or the edge. In the party
  at 1920x1080, 1280x720, 844x390 and 390x844, in the bag at 1280x720 and 390x844, and with the storage of STORY-0248 merged in, at
  1280x720 and 844x390.
- 02: a trainer's monster counts as seen when it is sent out. Played with three: one, then two, then three seen. A species reached by
  evolution counts as caught.
- 03: cancel on a page goes to the range that was opened, also after turning pages.
- 04: the left-out things are in 0246, 0267 and 0282. Playtime and a monster's origin are the new STORY-0412.

TECH and INFO in the storage still wait for STORY-0248. INFO there should open `PartyMonsterScene`, TECH `TechniquesScene`.

## 2026-12-30: second look, passed

The four todos are done, see "Second look" in `QA.md`. Rebased on `main` with the storage of STORY-0248. INFO and TECH for a stored
monster are the new STORY-0413.
