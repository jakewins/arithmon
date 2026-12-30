# QA: the five clinics, 2026-12-30: PASS

Real browser, by a reviewer who did not write the change, on `main` c99ce788 with this story on top. After the rebase
on f4c2be05 (bank app) the Cotton Town run at 21:00 was done again: the same. The money of `baseline/event/heal-at-the-cathedral`,
`hospital-bill` and `sell-a-monster` was not checked: healing is free by the user's decision.

| Checked | Result |
|---|---|
| Cotton Town, one run at 12:00 with $500 and one at 21:00 with $0: go in and out without the nurse, lose a real battle in town, wake up at (6,7) with 0 HP, leave, be brought back, NO, B, save and load, YES, leave. Lose again, press A 60 times fast before the nurse, leave | all as `baseline/event/whiteout` B17 and B18. The money is the same after every step |
| The same run in Leather Town (21:00, $7), Flower City, Timber Town and Candy Town ($0) | the same |
| `qa/clinic-whiteout-test.ts` | OK in all five |
| A save made by `main` after two losses in Cotton Town, team at 0, player put on (6,6), (6,7), (7,6), (6,9), and with a bill of $400 on (5,6), (4,6) | loads, no page opens by itself, healed for free, gets out, bill unchanged |
| A save from before the slots, put on (6,6), and with `kernelquest:yes` on the tiles of Davis (8,8) and, with a bill, of Ada (10,7) | the same. The player can walk off the tile |
| A from every tile in reach, four directions: healing center with `kernelquest:yes`, Candy Town | nurse only from (5,6) up; five residents with upstream's lines; the broken computer. In Candy Town also the doors of the hospital |
| The same on half of the tiles, Flower City and Timber Town | only the nurse |
| The computer in all five | opens. Only LOG OFF closes it, as `baseline/ui/pc` |
| `qa/walkability.ts --live`: healing center, also with `kernelquest:yes`, and Leather Town | no differences. The two differences of our old nurse are gone |
| Flower City, Timber Town, Candy Town | no walkability baseline exists. The inventory finds no tile that differs |

## Where the nurse answers

Upstream's event is one tile, (5,5), so she answers only from (5,6) facing up. Our old nurse answered from (6,6). A child who
stands there and presses A gets nothing now, and has to take one step to the left. She is in full view there.

## Code

- The money forms of `copy_variable`, `format_variable -int`, `modify_money` and `money_is` are asked for by STORY-0260. In the
  campaign only the left-out money events of the cathedral use them. The Leather Gym needs `variable_math`, `format_variable int`
  and the named monster.
- No version on `main` ever added to a bill: `modify_bill` was in none of its event files.

- The bank app of the phone, by its code (`PhoneScene.openBank`): it lists bills above 0 and offers to pay them. The game only makes
  a bill of 0, which it hides. So no real save shows one; a save made with commit 3c168378 or by hand would.

## Not checked

- The bank app with a bill, in the browser.

- Old saves with the location edited, not walked there by keys on `main`.
- Mom outside after a resident was spoken to: read, and in the builder's evidence.
- Sound by ear.
