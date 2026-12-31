# STORY-0297 QA

**Verdict: PASS** (2026-12-31). QA by: a reviewer who did not write the change. Real browser and real keys unless it says otherwise. Rebased on `main`
40225fbf (Route 5 and the boat) in the middle: what was played again after it is marked **merged**. In the other runs the player was often put on a tile first.

## Can anybody get stuck in Scoop?

No. Played with one Rockitten of level 5, no money and an empty bag. Fights on the way were ended by the test, not fought.

| Where | Result |
| --- | --- |
| Floor 1 | The front door is shut by Lanth, always. A loss leads to the last clinic. As in every clinic the team arrives with 0 health, and the nurse heals for free |
| Floor 2 | The side door leads out, from (4,4) and past Asta. NO to Asta moves the player to (4,4), and the door is still free |
| Floor 3 | **A loss does not lead to a clinic but to (4,4) on floor 2**, healed, as upstream: the stairs store that place. The side door is beside it |
| Floor 4 | After a loss the player can walk. The upper door leads out after Weaver and Arachne, the stairs lead down without a fight |
| Save and load on each floor | Same tile, and free to walk |
| Trainers in the way | Computed: every mix of trainers at home or beside a player they fought, on all four floors. No tile is closed in. Wandering monsters were left out |

## The rest

| Fact | Result | Evidence |
| --- | --- | --- |
| Mom, by the upper door and by the side door (**merged**) | pass | One surfboard, `qa/mom.png`. A second way out, a save and a load bring no second one |
| Mom after a loss, out of the clinic; with a save inside Scoop; with every item 99 times | pass | One surfboard each time |
| **The surfboard at the water** | flagged | Mom says "Ride it onto the river and see what happens!" Today nothing happens: A at the shore asks nothing. No harm, but it leads nowhere until STORY-0307 |
| Captain and boat from a save that came by Route 5 (**merged**) | pass | One question with four towns. To Paper Town and back to (8,21), then save and load |
| Dante from the same save, home to (24,31) (**merged**) | pass | Two texts, two contacts |
| Zed: NO, step back from the list, the only monster, a team of six | pass | The trade stays open. Level 20 for level 20, in the same place. The trade screen asks again with NO first |
| Zed after the trade | not checked | The step was free and the variable is `yes`; I did not speak again |
| Hillary: NO, cancel, YES, afterwards | pass | Asks again after NO and cancel. `qa/florists.png` |
| The café: heal, wake there after a loss in Scoop, walk out | pass | (1,10), full health |
| Nurse | pass | `qa/clinic-whiteout-test.ts`, Timber Town |
| Shop | pass | `qa/buy.png`: goods and prices. Our list has a small margin, as in the other shops |
| Signs, Dante, doorman, locked door | pass | From every side that can be reached: 11 looks at signs, 4 at Dante. With the gold pass the gap is free |
| Computer | pass | Opens the storage. With `kernelquest` not checked |
| Drawing order | pass | `qa/draw-order.ts`, 5 maps, no faults |

## Old saves

| Save | Goes to |
| --- | --- |
| Town, clinic and shop by boat; town, café and house with a win on Route 6, in Nimrod or in the tunnel | Stays, or one free tile beside. The same after a second load |
| The garden, by boat or with a win | (31,24) in the town, and stays there |
| Town or garden with neither | Flower City (16,16), once |

Can somebody rightly be in the town without a win that counts? No. A walk through all maps with the trainers' tiles shut finds no way, not from Candy Town with the log
of Route 6 gone, and not from Flower City through Nimrod or Route 5. Billie on Route 6 doesn't count for the rule, but behind Billie is Greta, who does.

## Walkability

`qa/walkability.ts --live 24`: no differences in the five maps, and in the town with `captainreturns`. The town again after the rebase, `--live 6`. `swimming` waits for STORY-0307.

## Side by side

Our screen against upstream's pictures of the whole maps, pixel by pixel: the town from 12 places by day and 8 by night (`qa/night.png`), each room from one. The same but for the
player in upstream's picture and tiles that move.

## Deliberate differences

As in the journal and STORY.md.

## Not checked

- The fights in Scoop themselves (STORY-0298 to 0300). If the Landrace on the top floor is met first, Arachne can leave unbeaten, and then Mom never comes: `wip/scoop` mends it.
- The doors over the water, and the garden's rooms.
- `timbermom` and `walledmidas` with the walkability check, and Midas.
