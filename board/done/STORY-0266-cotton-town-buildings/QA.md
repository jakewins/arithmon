# QA: STORY-0266 Cotton Town's café, Scoop, art shop and two houses

**Verdict: PASS**

By a reviewer who did not write the change, on 2026-12-30, with real keys in headless Chromium. Places and visitors were set by hand.

## The fee: `baseline/event/gallery-fee`

| Check | Result |
|---|---|
| Visitors on (2,8), (2,10), both, the whole row y=8, (1,10) and (2,10), all sides of the player; $0, $49, $50, $99, $500; YES and NO; A tapped, held, mashed 120 times, with hangs: 21 cases | $50 once or nothing, never below $0. The player can walk afterwards, but for the three cases with a visitor held on each side; in the game they wander on |
| The same on `main` before its cure, visitor on (2,8), mashed | $500 became $0 after 11 questions |
| B at the question | the text starts again |
| B6, asked again within a visit | yes after a tap on up. Not if up is held: STORY-0416 |
| Saved with `paygallery:paid` on the line, on `main` (4c8b6a0b) and here, each loaded in both | stay, go in, or go out and in: paid once, and the next visit asks |

## Paintings and Billie

| Check | Result |
|---|---|
| Wall and barmaid with $999, $1000, $1999, $2999, $3000 | wall silent under $1000, no question for the set under $3000 |
| Mashed at one painting and at the set, $3000 | $2000 and $0, each item once |
| Price | shown once |
| Billie with visitors on her way and before the door, mashed, saved in the scene | comes once, the player is free |
| A in four directions, 125 tiles, not sold and sold as the set | only the people, the three paintings and (3,4) answer |

## Café, Scoop, houses

| Check | Result |
|---|---|
| The hacker's talk: mashed with hangs, Cayden in the way, saved at each moment without a text | one app, the barmaid heals afterwards |
| Cayden: won, lost, NO | $80 once. Lost: asked again |
| Lost, never healed in the café | wakes in the bedroom, healed |
| The lesson: YES, NO, B twice, mashed, saved or walked out while the assistant walks | five Tuxeballs, never ten |
| Both counters, the television, the back door | same |
| `qa/walkability.ts`, five maps and three states, and `--live 24` | no differences |
| `qa/cotton-scoop-align.ts` | pass |
| 21:00, and pictures of the five rooms | same people and rooms as at noon and in the baseline |

## Saves played on `main` (0fbce7fa) and loaded here

19 saves: café before, in the middle of and after the talk, healed YES or NO before it, Cayden won, lost and NO, the Scoop before, in the middle and after, the fee row,
Billie's tile, one painting, NO, three paintings, the set. Nothing came twice, nothing was lost, nobody was stuck.

- A save from before the talk with the barmaid already used: she stands at (2,3) and says nothing until the hacker's talk, as upstream. No text says why.
  After the talk she says "Welcome back" and heals.
- Lost in such a save: wakes at (1,10) of the café, healed by the journey.

## Not checked

- Sound and music by ear.
- Saves made while a text is open: the menu does not open then.
