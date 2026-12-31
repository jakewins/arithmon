# Journal

## 2026-12-31: built

- `PickMonsterScene` (used by `get_player_monster`) got the party as an option, and a text that refuses the choice. The list in `CombatScene` is gone.
- An item already opened the full party in a battle (`ItemTargetView`), and B closes the bag there, as upstream. Nothing changed; `screens.ts battle` now looks at it.
- The plates are now stretched pictures. They grow by up to 5 pixels at a column where the picture is even: Pantherafira and Criniotherme at level 100 are 92 pixels wide, and the plate has 90. All other names keep upstream's width unless they need more.
- `qa/layout.ts` knows the plates now. Without the fix it reports `goes over the edge of its box at 23,7: "Criniotherme♀ Lv100"`. It also knows that a picture of the whole screen hides what is behind it.
- `qa/battle.ts` chooses the next monster in the new screen.

Played with real keys, with level 100 monsters, one fainted and one poisoned from four monsters on:

| Party | Wild | Trainer |
| --- | --- | --- |
| 1 | TUXEMON is grey | TUXEMON is grey |
| 2 | swap, faint | swap |
| 4, 5 | swap, faint | swap, faint |
| 6 | swap, faint, capture | swap, faint |

In each: back out of the party, the bag and the choice for an item; hold confirm for 1.6 seconds; mash it 14 times a second, also through the texts of a faint; hold and mash back; confirm while grabbed. No turn was lost, and each swap was one action, to the monster under the cursor. After a faint the foe did not attack.

The capture with six put the new monster away: the party still had six.

All 25 tours of `screens.ts` pass with the changed check. The pictures of the battle were looked at.

After the rebase on main (`b12fef96`): the checks pass, `screens.ts battle` has no fault, and the party of six was played again, wild and against a trainer.

## 2026-12-31: review: PASS, with two fixes

Fixed in the review:

- After a swap the cursor stayed on TUXEMON. Upstream, played: each turn starts at FIGHT, and only back from the party leaves it on TUXEMON. Ours does the same now.
- In frames of 450 ms and more, mashing ENTER each 170 to 250 ms picked a monster in 6 of 8 tries, as the rest of 0.4 s was counted from when the key was handled. Now it goes by the time of the press and starts again at the next picture: 0 of 12 tries, with frames of 250, 450 and 700 ms.

Played with real keys:

- Two monsters against a trainer with three: the forced choice picks nobody with ENTER each 60 to 370 ms for 2 s, there is no way back, the foe does not attack after it. With everybody fainted the battle is lost and closes.
- Stuck and grabbed: the text shows, no turn is lost.
- ENTER, Down, ENTER each 200 ms apart swaps. At 120 ms it did in 2 of 3 runs; the third time, the first opening on a busy machine, it did nothing.
- Nut evolves, with NO and with YES, and learns, as first monster and after a swap.
- The health bars are right: they had the length of the fight's numbers after two turns, a potion, a swap out and in, and a faint. In the picture of the builder all monsters had 1 or 7 HP. An empty bar is red all over, as upstream.
- The picker of events: right monster, filter and no way back, at 256x144 and 1024x576.

Mouse clicks do nothing in the party, as in the other menus of a battle. A real touch screen was not tried.
