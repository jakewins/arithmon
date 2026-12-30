# Todo: No check notices an unpaid prize or a missing whiteout

With `session.player.money += prize` in `CombatScene.showEndMessage` changed to `+= 0`, all unit tests and the three QA scripts pass.
`qa/route2-trainers-test.ts` reads only the text "has won and received $  80!".

With `if (allFainted && !ctx.controls.locked)` in `startBattle.ts` changed to `if (false)`, `qa/route2-billie-test.ts` passes too. Its part
"loss whiteout" checks only that `route2billie` is not set.

**Do:** compare the money before and after in `winTrainerBattle`. In the Billie script set a place for the whiteout, and check the
map and the health after the loss.
