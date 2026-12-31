# QA: STORY-0259 A fifth technique, and technique machines

**Verdict: PASS**, after one fix.

By a reviewer who did not write the change, on 2026-12-31, in headless Chromium with real keys.

## Fixed

A technique learned in the middle of a trainer's battle: the question started below the battle's next menu, where no key reached it. It never came,
and no evolution was asked either, until the next map. Now it waits for the map (`campaignEvents.ts`, with a test).

| Check                                                               | Result                                                           |
| ------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Learned at the first of two or more foes, won and lost              | asked after the battle, then the evolution                       |
| Old one, new one, NO                                                | the texts name both techniques, the page shows whose they are    |
| A mashed 90 times, A and back mashed 120 times, A held with repeats | nothing forgotten. The page stays until the player says YES      |
| 60 random keys with arrows, 8 times                                 | twice an old technique was forgotten: only down, then A, does it |
| Tab closed at each of four steps                                    | back to the save                                                 |
| Avalanche: not kept, kept                                           | still in the bag, used                                           |
| A save with five, in two older versions and back                    | all five stay. The question comes after the load                 |
| 256x144, "Ten Thousand Feathers" and "Battery Discharge"            | fits                                                             |

"Tuxemon has too many techniques." does not say which monster. The next page does. As upstream.

The text of the machine is wrong upstream: "teaches a Water or Earth Tuxemon", but it goes by other words (calamity, ice, rock). $2,500.

## Not checked

The machines besides Avalanche in the running game (the rule by a test).
