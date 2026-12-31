# Journal: STORY-0296

## 2026-12-31: checked, nothing to build

The map came with STORY-0238, tile for tile and with every event, and it plays as the baselines say. The one thing new is a test: Lifeleech ends when its giver faints.

### Dracune's Lifeleech

Upstream's game crashes when Dracune is beaten while its Lifeleech is on the player's monster. Ours goes on. Played in the browser: a wild Dracune 21 put Lifeleech on Rockitten with
Tonguespear and was beaten with it still there. The battle ended with "Red has won!", Rockitten had no status, and the player could walk. For the test, Dracune had only that technique,
and its health was set by hand.

### Goliath and a held key

The baseline says that the player stops on (38,9). That is so when the key is let go. **With the arrow key held, upstream's player walks on past Goliath**, played for this story: to (30,9)
before Goliath speaks. Ours walks on too, but only to (36,9), as Goliath's way is then shut and Goliath speaks from there. The fight comes in either case, and after it Goliath leaves and the way
stays open. `char_stop` stays as it is.

### Can the player get stuck?

No case found. Losses to Goliath, Hunter and on every tile of sight of the other four: the player wakes at the last centre, healed, with the same money. The nurse is behind Goliath, so before the
win the player heals in the city. From Timber Town's side Goliath is met on the way out.

### The six trainers

Simulated, 200 battles each, at full health: one of the five first monsters at the level, with helpers two levels lower (Cardiling and Aardorn; for five also Pigabyte, Polyrock and Cairfrey).
No items, no evolution. "Strong" always takes the strongest technique that can be paid, "any" takes one at random. In percent:

| Trainer     | Helpers | Level 25: strong / any | Level 30  | Level 35  |
| ----------- | ------- | ---------------------- | --------- | --------- |
| **Goliath** | 2       | 72 / 61                | 97 / 84   | 100 / 96  |
|             | 5       | 99 / 96                | 100 / 100 | 100 / 100 |
| Sara        | 2       | 100 / 100              | 100 / 100 | 100 / 100 |
|             | 5       | 100 / 100              | 100 / 100 | 100 / 100 |
| Edith       | 2       | 100 / 99               | 100 / 100 | 100 / 100 |
|             | 5       | 100 / 100              | 100 / 100 | 100 / 100 |
| Cleo        | 2       | 99 / 100               | 100 / 100 | 100 / 100 |
|             | 5       | 100 / 100              | 100 / 100 | 100 / 100 |
| Tryphaena   | 2       | 87 / 76                | 100 / 100 | 100 / 100 |
|             | 5       | 100 / 100              | 100 / 100 | 100 / 100 |
| Hunter      | 2       | 100 / 100              | 100 / 100 | 100 / 100 |
|             | 5       | 100 / 100              | 100 / 100 | 100 / 100 |

Goliath at level 25 with two helpers depends on the first monster (strong): Agnite 100, Rockitten 87, Nut 82, Tweesher 52, Lambert 32.

### Result for each fact

| Baseline                     | Same     | Differs                                                       | Not checked                                                                                              |
| ---------------------------- | -------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| map/spyder_route5            | B1 to B8 | B1: the look by day was compared by eye, whole map            | B7: the shares only from the table in `encounters.ts`, which is upstream's. The night picture of the map |
| battle/spyder_route5_goliath | B1 to B6 | B3: with a held key ours stops at (36,9), upstream's walks on |                                                                                                          |

Walkability: no differences. No faults in the draw order. `qa/interactables.ts` could not be used from trees/everything: it looks for the baseline in its own tree.

## 2026-12-31: review passed

See `QA.md`. The held key at Goliath was a fault in our walking, and it is mended.
