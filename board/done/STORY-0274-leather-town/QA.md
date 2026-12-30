# QA: Leather Town, 2026-12-30: PASS

Real browser. "Before" is the code before the rebase on STORY-0264 (on `main` cb57ba69), "after" the code on 32e9b79c.

| Checked | Result | Code |
|---|---|---|
| Whole pictures by pixels: town by day, at night, with the captain; Scoop, both houses, clinic | only the player, Roger, who wanders, and one flower differ | before |
| A from every tile in reach, four directions: town (851 tiles), Scoop, both houses | what the baselines name answers, and nothing else. Exceptions: the sign (5,1) also answers from the door tile (5,0), and characters answer over one tile (journal, STORY-0262) | before |
| Town B6 | 39 steps to the clinic's door, 53 to Eula. B7: no text in town names the clinic | before |
| Sarah, YES from three sides, one of them at 21:00 | eight texts, places, Zoolander and brown light as B3 to B5 | before |
| Sarah, mashed and held keys | the scene ends, she is back on (10,2), the player walks on | before |
| Stepping onto (10,2) before she is back | she stops short, at (8,3), and still talks. Upstream does the same, she stops at (9,2) | before, once more on eaaae020 |
| Captain in the four states of `seentimber` and `seencandy` | asks once, B closes, five journeys arrive as in B18 | before |
| Eula with mashed keys, also at 21:00 | heals, the player walks on | before |
| Beaten after coming from the park | table below | before |
| Saves from `main`, made with keys, loaded with the Load screen | table below | before |
| `closed-tiles.yaml` | the 47 decided tiles. `qa/walkability.ts` fails if another tile is closed (3 differences) and if a named one is open (1) | before |
| `qa/walkability.ts --live`: town, town with `captainreturns`, clinic, houses, Scoop | no key disagrees. See "Found beside" for exit code 2 in the town | before, Scoop also after |
| Scoop: BUY and SELL, number, from both sides | five goods in upstream's order. Three kinds bought, three sold, more than one at a time, B in the number buys nothing. The money is right to the coin | after |

## Beaten

| Healed at | Result |
|---|---|
| nowhere, no place stored | bedroom, healed |
| nowhere, Cotton Town stored | clinic there, at 0 HP, as upstream (21:00) |
| Eula | (4,14), healed, twice in a row, saved and loaded between (21:00) |
| clinic, only entered | (6,7), at 0 HP, saved and loaded; leaving brings the player back; the nurse heals and the door opens |
| Eula, then the clinic | clinic. After Eula again: (4,14), also after a save (21:00) |

## Saves from `main` (cb57ba69)

| Save | Result |
|---|---|
| after NO, before the old late reply: before Sarah, one tile further, in the street | the reply comes by itself, or when the player next stands before her. Once. Then she asks again |
| never asked | she asks |
| on the closed tiles (0,0), (10,3), (0,6), (1,5), (12,2) | the player stands on the nearest open tile and leaves by the door |

## Found beside, not of this story

- `qa/walkability.ts --live` on the town exits 2 in some runs, on `main` too. It takes the museum's door, and there upstream's event names
  `spyder_leathermuseum_miner`, who does not exist (museum baseline). Our game logs that as an error. STORY-0276.
- `spyder_healing_center`: the 2 differences are the nurse, ours at (6,4) by another name, upstream's `spyder_cathedral_nurse` at (5,4).
  STORY-0262 brings her.

## Not checked

- Radio in house 1 and `Seen Leather` (STORY-0265), the clinic's own rules (STORY-0262), Route D (STORY-0307).
- Three things of the builder were not repeated: status healed by Eula, the words of the notebooks past the first page, the loss to Novak on
  Route 3. The defeats here came from a trainer battle started by script in the town.
