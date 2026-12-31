# QA: the mansion's three floors, 2026-12-31

**Verdict: PASS, after one fix in the review. Flagged: `spyder_mansion` B1 at night, the end of `spyder_top_jackson` B5**

By a reviewer who did not write the change. Real browser unless it says otherwise. On `main` 5e5c489d, and parts of it again on 355e9839, see the end.

## Fixed in the review: thrown out of the mansion at every load

A save in the mansion without a win over Koan went to Route 3. But a save from the old Route A goes on at the nearest tile of today's, and that can be behind Koan.
Worked out by a script: 120 of its tiles lead to the roof terrace, 54 to a place with no fight before the front door, 162 to one with only Rosy before it.
Such a player walked into the mansion, won there, saved, and stood on Route 3 after each load. Seen from the terrace and from the front door.
Now any win over a trainer of Route A or of the mansion keeps the save where it is. The old maps had no trainers (`leaveOldMansion`, with a test).

## Facts

| Baseline | Fact | Result |
|---|---|---|
| map/spyder_mansion | B1 | same people and picture at 12 and at 23 o'clock. Upstream's night is from source: flagged |
| | B2, B3 | `qa/walkability.ts --live 24` exits 0 in all three states |
| | B4 | same, all doors, with those of Route A |
| | B5 | same, heals all |
| | B6, B7 | same texts |
| | B8 | same tune and environment |
| map/spyder_mansion_basement | B1, B2, B3 | same; exits 0 in both states |
| | B4 | same: Catholi can't be avoided |
| | B5, B6 | same. Josephine: no, no, yes, then never again |
| | B7 | each parcel once |
| | B8 | same |
| | B9, B10 | wild monsters met on steps, doors and lines of sight. Shares and levels not observed again: the builder's 40,000 rolls stand |
| map/spyder_mansion_top | B1 to B4 | same; exits 0 in both states |
| | B5 | the Dojo Pass once, also with mashed and held keys and after a load |
| | B6, B7 | same |
| | B8 | on purpose not the same: Mickey stands on (3,9) after the fight |
| | B9, B10 | as in the cellar |
| event/lost-captain | B1 to B6 | same, the whole way with real keys, with a loss to Catholi in it |
| battle/spyder_top_jackson | B1 to B4, B6, B7, B9 | same for all eleven: party, words, prize, sight, a win and a loss |
| | B5 | same. The last line is from source upstream: flagged |
| | B8 | as B8 above |

A script of my own compared all 102 events of the three maps with upstream's `.tmx`: only Mickey's two differ, and one is new.
The trainers' monsters were made in upstream's own code too: the same four techniques each, and health in the same range.

## Also checked

| What | Result |
|---|---|
| Old saves, written by the version before 9704b4e7 in ten places of the three old maps, and one changed by hand to the format of May | Route 3 (22,11), team, bag and money kept, free to walk |
| Koan won; lost, then won; a draw; on each floor | stays; stays; Route 3 |
| From Route 3 (22,11) | the way to Leather Town is open (script) |
| One monster with 1 health and no potion: saved, then lost below the hole, at Catholi, at Jackson, on the stairs, at the terrace door | wakes healed in the café, or in the bedroom if no centre was visited, and that save loads |
| Losses to Catholi, twice, Jackson, Ricardo, Gillette, Mickey | same, and the captain stays found |
| A wild monster on the same step as a trainer's look (nine places), or as a door (three) | one after the other, then free |
| The captain walks up while the player speaks to a friend, stands in the way, holds or mashes keys, takes the stairs, opens the menu, saves | all three leave, the player is free |
| Mickey after a win, keys held in five ways | on (3,9), the way to TM: Ubuntu is open |
| `qa/draw-order.ts` on the three maps | no faults |
| `qa/lost-battles-test.ts`, `qa/smoke.ts` | exit 0 |

## Is it too hard?

As hard as upstream: teams, levels, techniques and health. Won in a simulation of 200 or 300 battles, always the strongest technique that can be paid, no potions.
"Three at" is the first monster at that level with a Cardiling and an Aardorn two below. "Alone at" has the two at level 12.

| Trainer | three at 18 | at 21 | at 24 | at 28 | alone at 30 | alone at 41 |
|---|---|---|---|---|---|---|
| Lucy | 100% | 100% | 100% | 100% | 100% | 100% |
| Catholi | 55% | 88% | 99% | 100% | 87% | 100% |
| Jackson | 13% | 70% | 90% | 99% | 72% | 100% |
| Ricardo | 20% | 52% | 75% | 92% | 66% | 98% |
| Gillette | 10% | 37% | 50% | 93% | 50% | 86% |

- **A sensible level is 24 to 28 for the team.** Who beat every trainer up to here once has three at about 28, or one at about 41. That is worked out from the
  experience, not played.
- Healing: the nurse in the hall is free, and nobody has to be fought before her. Josephine heals once, right behind Catholi. From the west side the nurse can't
  be reached without the fight with Gillette.
- It need not be done in one go: a loss heals, and who was beaten stays beaten. So there is always a way on.

## The dojo with the pass

First floor: everybody was spoken to twice with $1000. Nothing was taken and nothing given: what costs money is left out until STORY-0291.
Up to the second floor, back down and out works. Losses on floors 2, 3 and 4 wake the player elsewhere, with nothing lost and no prize given.
Each fight starts only when the player speaks to somebody (from the events). They are at level 20, 30 and 35.

## Not checked

- Wins on the dojo's upper floors, and a talk there with an evolved monster: STORY-0291, STORY-0292.
- Moves that `walkability.ts --live` lists as not tried with keys, 3 to 9 for each state. The computed check covers them.
- Real saves of May: that version did not start in the test.
- The levels of a real child.

## Again on 355e9839, with the changes to held keys and turns

`qa/walkability.ts --live 24` for four of the seven states, all doors, the captain with held keys, Mickey, wild monsters on the same step, the saves with 1 health,
the saves from Route A, wins over the five, and the whole way with real keys: the same results.
