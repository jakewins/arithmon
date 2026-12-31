---
feature: The bee sting in the inn
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_inn2.yaml
setup:
  map: spyder_candy_inn2
  tile: [5, 3]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 30]], six of them for `full`
---

# The bee sting

## Summary

A monk asks whether the player is allergic to bee stings. Whatever the answer, a bee comes, the player is stung, and gets something as an apology: medicine, a Tumbleworm or a Tumblebee.

"Output `no`" is what `capture.py no` prints, and so on.

## Behavior

- **B1** The monk at (1,4), only from (1,5): "Are you allergic to bee stings?", YES and NO, YES under the cursor (ask-1.png).
- **B2** NO: "No? Good, because I lost my Tumblebee." YES: "Yes? Wait, how is the reaction?", MILD ALLERGIC REACTION and SEVERE ALLERGIC REACTION, then "Then it's better if you..."
- **B3** Back at the first question ends the talk, and the monk asks again when spoken to. Back at the second goes on without an answer: "Then it's better if you...", the sting, both apologies, and then **no present, ever**. `beeevent` stays `done`, and the monk says nothing any more (output `back`).
- **B4** Then "B-z-z-z", with a sign over the player, "B-z-z-z", with a sign over the monk, "B-z-z-z", "Keep calm and don't move a muscle..." The screen goes black, and the player stands at (5,6), facing down, the monk before them at (5,7). The sting itself isn't shown and costs no HP.
- **B5** "Please take this as apology." comes twice, one behind the other (output `no`). Then:

  | Answer      | Present                         |
  | ----------- | ------------------------------- |
  | no          | one Cureall and one Restoration |
  | yes, mild   | Tumbleworm, level 15            |
  | yes, severe | Tumblebee, level 20             |

- **B6** With six monsters in the party the present goes to the shelter (output `full`).
- **B7** The monk stays at (5,7), also on the next visit, and says "It was very unfortunate what happened." It comes once (outputs `no`, `mild`, `severe`).

## Every event

Create Monk Before, Talk Monk Question B1; Talk Monk Allergic No and Yes B2; Bee Event Buzzing B4; Bee Event Stung, Stung Item, Stung Monster Mild, Stung Monster Severe B5; Create Monk After, Talk Monk After B7.

## Looks like a fault upstream

- B5: the text comes twice.
- B3: Back at the second question loses the present.

## Notes

- The truth costs a child without an allergy the monster; the other two presents can't be had here any more.

## Assets

- the sprites of the monk

## Reproduce

```bash
R="baseline/tools/run baseline/event/bee-sting/capture.py"
for a in no mild severe back full; do $R $a; done
```
