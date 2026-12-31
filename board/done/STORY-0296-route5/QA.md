# STORY-0296 QA

**Verdict: PASS** (2026-12-31, by a reviewer who did not build it), with one fault in our walking mended.

Real browser and real keys unless it says otherwise.

## Goliath and the held arrow

It was a fault, not the tempo. Goliath waits on (35,7) while the player crosses. Upstream keeps the path for that time. Ours dropped it and looked for a new one each frame. The player
stood on the goal (36,9) then, so there was none, and the walk ended: Goliath spoke from (35,7). `walker.ts` keeps the path now, with a test that fails without the change.
Goliath comes to (36,9) as upstream. The player is on (34,9) then, upstream's on (30,9): in ours Goliath starts between two steps of the player, upstream's waits until the player is two tiles
away. That is the order within a frame, and it changes nothing: the fight comes, and the way is free after it.

## Past Goliath without the fight

| Try | Result |
| --- | --- |
| Arrow held, single steps | The fight |
| Turned back on (38,9) into the city | No fight, and nothing gained: the player is in the city |
| Menu and save on (38,9), load | The fight |
| **Menu and save on (37,9) or (36,9) while Goliath walks, load** | **Goliath is back at (35,5) and lets the player go west.** Upstream's menu opens there too, with SAVE (played); the load was not played there |
| From Timber Town eastwards with the arrow held | The player walks through (38,9) into the city before Goliath is there |

Nobody can get stuck by it, and Goliath stays for a later visit.

Lost, then tried again and won; a save on (39,9) loads and the fight comes. After a win over Tru the signs in Flower City are gone and the way from (6,18) to (1,9) and to Goliath can be walked.

## The rest

| What | Result |
| --- | --- |
| Sara, Edith, Cleo, Tryphaena, Hunter | Party and words as the baseline, and beaten once. Hunter lost to and beaten |
| Nurse, Lexia | From each side; full health, no money |
| Doors | All four, tile and facing |
| Wild monsters | Day: 5 Foofle, 7 Vamporm, 3 Dracune. Night: 8 Anoleaf, 3 Gectile. Levels as the table |
| Dracune's Lifeleech, nothing set by hand | Three wins with a team of level 26. In two of them it was still on when Dracune fell: no status after it, the game goes on. Simulated 2000 fights: on at 184 of 892 wins, none hangs |
| Walkability, drawing order | No differences, no faults |

## Own simulation

Another script, 1000 to 1500 battles, two helpers. Goliath at 25: 69 % strong, 59 % any (journal 72 / 61); at 30: 95 / 79 (97 / 84). Tryphaena at 25: 88 / 78 (87 / 76). The same within chance.
Below level 25 Goliath is hard: 49 % at 22, 5 % at 20, strong.

## Not checked

- Losses to Sara, Edith, Cleo and Tryphaena.
- The night picture of the map.
