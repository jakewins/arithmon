# QA: STORY-0276 Leather museum and both shafts

**Verdict: PASS**

By a reviewer who did not write the change, on 2026-12-30, with real keys in headless Chromium.

## The ticket line: `baseline/event/museum-ticket`

| Check | Result |
|---|---|
| B1 to B7: $50 and $100, from (0,9), (1,9) and (2,9), with $0, $49, $50, $99, $100 and $500, and YES, NO, or B and then NO: 108 cases | pass |
| 71 visits with 3126 random keys, tapped, held and mashed, hangs of 0 to 500 ms | 18 payments, each the price that was asked and each after its own YES. No visit with two. The player was free at the end and could go out |
| Saved at the first text, with YES or NO open, right after YES, during the thanks, right after NO | pass. A save during the thanks is in without paying, since the money goes after the text, as upstream |
| B2 pictures yes-1, yes-2 | same |
| Picture yes-choice | same choice, but our window of YES and NO is smaller. That window is the same in the whole game, and not part of this story |

## The maps

| Check | Result |
|---|---|
| `qa/walkability.ts --live 24`, each of the three | no differences |
| 13 of the texts: plaques, signs, people | same |
| Who wanders, in 20 seconds | the five, Davie too, none at x below 3. Giles stands |
| Music | same |
| 16 saves made on `main` in all three maps, five of them in the west half of Shaft 1 or on its wall | each gets out of the door with its money |

## Those who wander

Upstream has the fault too: with a person on (1,8), YES took $50 eight times in 60 presses, and the player stayed on (1,9).

## Not as upstream

- Facing down on the line and then holding up asks nothing: STORY-0416.
