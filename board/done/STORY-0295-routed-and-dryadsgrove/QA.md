# STORY-0295 QA

**Verdict: PASS** (2026-12-31, by a reviewer who did not build it). Nothing in the game was changed.

Real browser and real keys unless it says otherwise.

## Ruff

| Case | Result |
| --- | --- |
| NO, YES, return NO, list closed, return YES, once more | As the baseline; Ruff goes once, then only "how's RUFF going?" |
| Two own Wolffsky, both called RUFF | They cannot be chosen, also with the arrow keys. Only the boy's goes |
| Party full; party and box full | Ruff is in the box, with the mark, also after a load. The boy does not ask. Taken out into a full party: goes back |
| Another name, saved, loaded | Goes back |
| Released by the party's menu | The boy does not ask, nothing else goes |
| Traded | No trade of the campaign takes a Wolffsky. Made a Budaye by script and traded to Mieke: the new Conileaf has no mark, the boy does not ask |
| The only monster | The boy does not ask |
| All others fainted | Ruff goes, the player wakes at home and can walk |
| Keys mashed for 15 s | Takes Ruff **and gives him back**, because YES is marked both times. No other monster goes |
| A key held for 12 s, with repeats | One text, nothing more |

`Monster.owner` is read only by the boy's events. Trades, the shelter, the Tuxepedia and a monster's pages do not use or show it.

An older version that loads and saves the game: the one before this story drops the mark, in the party and in the box, and nothing else of the monsters.
So Ruff stays for good and can be used, renamed and released like any other. Much older ones also drop fields that came after them, as for every monster.

## Facts

| Baseline | Result | Evidence |
| --- | --- | --- |
| Both maps, look | PASS | The whole maps beside upstream's pictures, pixel by pixel: only the player and the characters differ (3 and 8 tiles) |
| Walkability on foot | PASS | `qa/walkability.ts --live 24`: no differences, the grove from (36,30) and from (33,14), before and after Volcoli |
| Walkability with the board | PASS | By script, the water opened: 1583 and 1448 tiles as upstream's |
| Drawing order | PASS | `qa/draw-order.ts`: no faults |
| The five nymphs | PASS | Team, words, $1,500, a loss and a win of each, played to the end. Each tile of sight starts the fight |
| After a win | PASS | Silent, and gone on the next visit (not tried with Sylvia) |
| Petra's Lifeleech | PASS | The test, and two wins over Petra without a stop |
| Volcoli | PASS | Won, lost, run from, and caught: gone each time, also after a save, a load and another visit. The tiles are free |
| Route D's tune | PASS | Plays. As long and as loud as upstream's file. Artist, licence and link as in upstream's `ATTRIBUTIONS.md` |
| Events | PASS | `scripts/import-maps.ts` writes the same files again |

## Old saves

Five saves on both maps, and each one made after Volcoli, went to Leather Town's gate and kept their monsters. That is right today: a script walked all maps from the bedroom, tile by tile.
The only way on foot is the Cotton Tunnel, and the brute at (3,36) shuts it until somebody has been in the Dragon's Cave, which begins at sea.
**With surfing the rule would send rightful players back at each load.** STORY-0307 empties `CUT_OFF_MAPS`; it now has a criterion for that.

## The nymphs, simulated again

My own script, 300 battles each, smart / any:

| Fight | Mine | The builder's |
| --- | --- | --- |
| Petra, level 50, 2 helpers | 79% / 49% | 83% / 51% |
| Aquemini, level 45, 2 helpers | 64% / 38% | 67% / 34% |
| Ferris, level 40, 2 helpers | 30% / 14% | 27% / 16% |
| Sylvia, level 45, 5 helpers | 98% / 47% | 93% / 37% |

## Remark

A save inside the Cotton Tunnel, which no version seems to have let a player make, would be shut in by the brute at (3,36). Losing to a wild monster leads out. Older than this story.

## Not checked

- Real swimming, and battles in the water: STORY-0307.
- The tune by ear.
- The wild monsters in the grass. The builder's count stands.
