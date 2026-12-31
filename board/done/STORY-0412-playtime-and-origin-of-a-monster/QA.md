# STORY-0412 QA

**Verdict: PASS** (2026-12-31, by a reviewer who did not build it). Nothing in the game was changed.

| Fact | Result | Evidence |
| --- | --- | --- |
| Old saves | PASS | Written by four older versions (missions, cottonhouses, inn, evolve), with monsters in the party, the shelter and a box of their own: all load, 0h 0m, no day, also after a second save and load. On the page of 14 old monsters: no line and no ball |
| Old monster, evolution today | PASS | Three played: still no line |
| New save in an older version and back | PASS | Loads in two versions. Days, balls and playtime are then gone, and nothing is guessed. "Captured" stays only if that version knew it |
| Ways to get a monster | PASS | Played: Denzel "Acquired", pet shop "Purchased", Mieke and Ruff "Traded", Botbot "Gifted", the first one "Acquired" (by `setupGame`) |
| Balls | PASS | Thrown with keys: Tuxeball, Noble, Lavish, Grand, Candy. Each is on the page. The four that are sold up to Flower City are among them |
| Storage, evolution, save and load | PASS | Word, day and ball stay |
| Another time zone | PASS | Caught on December 31 in Kiritimati, opened in Los Angeles, where it was December 30: the day stays |
| Playtime | PASS | See below |
| ui/monster-info B12, B14 and ui/player-card B1, B6 | PASS | Beside upstream's pictures. "Purchased September 30", "Captured December 28", "999h 59m", 15 wide letters, $999999999 at 256x144 and 1024x576 |
| Code | PASS | Small and clear |

| Playtime in seconds | Played | Clock |
| --- | --- | --- |
| Standing, pause menu | 5.0 each | 5.0 |
| Battle | 6.0 | 6.0 |
| 20 pictures of 300 ms | 5.9 | 6.2 |
| The page stands still | 0 to 1 | 6.0 |
| Clock 3 days ahead, then 6 days back | 4.0 | 4.0 |

Slots 1, 2 and 1 again give 5000, 90000 and 5000. A slot that cannot be read changes nothing. A new game begins with `resetGame`, which sets 0 (test).

## Not checked

- A truly hidden tab. This browser has no window: with a second tab in front or minimized it says that it is visible, and counts.
- A trade of an old monster, a scene (cutscene) and the first monster by its event: not played. A trade makes a new monster, so it has today's day.
- A save that was damaged by hand in the new fields.
