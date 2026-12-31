# QA: Route A, 2026-12-31

**Verdict: PASS, after one fix in the review**

By a reviewer who did not write the change, on `main` 5e5c489d (evolution, four techniques). Real browser and keys that repeat, unless it says otherwise.

## Fixed in the review: a list on top of a battle

An old save can wake in front of a trainer (Gillette in the mansion) with a monster that knows more than four techniques.
Then the trainer's battle and "Which technique do you want to delete?" started together. The list lay on the battle, but the keys went to the battle below it.
Now the question waits until the trainer has fought (`src/game/event/engine.ts`, with a test that failed before).

## Facts

| Baseline | Fact | Result |
|---|---|---|
| map/spyder_routea | B1 | same twelve people and three parcels, at 12 and 22 o'clock |
| | B2 | `qa/walkability.ts` exits 0, with 24 live moves. Also against the builder's verified exports with `routeabillie` and with all four variables. The other three: the builder's result |
| | B3 | same, all doors both ways, and the player walks on |
| | B4, B5 | from the walkability check. In play the ledge led back to Flower City past Koan |
| | B6 | same: a walk to the mansion met Koan, Joe, Billie, Rosy |
| | B7, B8 | same, the nurse from three sides, John and Jarod from four. The place to wake up does not change |
| | B9 | same, each parcel once, also after another map |
| | B10 | not observed again; the builder pressed A on 256 tiles |
| | B11, B12 | a battle in each zone by day and at night. 40,000 rolls give the baseline's shares and levels |
| | B13 | same backdrops. Differs on purpose after a won battle, see below |
| spyder_routea_doris | B1, B3, B4 | same, all eight |
| | B2 | a battle from 26 approaches. The builder compared each step |
| | B5 | same for Rosy, Connie, Doris, Lotu, Joe |
| | B6 | two losses each to Koan and Rosy. The other six: once each, ended by the script |
| spyder_billie-routea | B1 to B5 | same, with Budaye and Memnomnom, two losses. The win counts at once |
| npc/spyder_routea_vince | B1 to B5 | same |

## Also checked

| What | Result |
|---|---|
| Mashed keys and A on arrival, at 31 approaches to all nine who fight by sight | one battle each, no freeze, and the player walks on |
| A monster evolves or learns a fifth technique in the battle with Billie or Rosy | the questions come one after the other, Billie still leaves, the win counts, the tune is right |
| Tune | after a win the route's, also for who came from the café. After a run or a catch, the one from before the battle |
| The way back | from the mansion's door and from below Billie to Flower City, on foot. No mix of moved trainers shuts it (20,000 tried by a script) |
| 17 old saves of the placeholder maps | 16 put the player on a free tile, after the question about techniques |
| The one in front of Gillette, with Nut 14 or Nut 3, with and without a stored place | loses, wakes healed in the bedroom or the café, walks on, and a save made there loads |

## Is Billie too hard?

No harder than upstream: team, levels, techniques, values, a technique chosen at random, no items. Nothing to change.
Won in a simulation of 1000 battles. The first monster at the level shown, a Cardiling and an Aardorn two below, all grown from level 5 with their evolutions.
The builder's numbers used monsters for Billie that Billie never has, and no evolutions.

| Level | 16 | 18 | 20 | 22 | 24 | 26 |
|---|---|---|---|---|---|---|
| strongest technique | 5% | 16% | 29% | 43% | 72% | 87% |
| and three Super Potions | 13% | 28% | 49% | 68% | 88% | 96% |
| looks at the elements | 6% | 13% | 31% | 61% | 87% | 95% |
| any technique | 0% | 2% | 6% | 29% | 52% | 76% |

**Half of the fights are won at about 22, or 20 with potions.** With one monster alone it is about 27.

Worked out from the experience of the trainers, not played, without wild battles:

| Beat | three monsters | two | one |
|---|---|---|---|
| everybody once from Route 2 on, with the inn | 27 | 32 | 39 |
| the same without the inn | 25 to 26 | 29 | 37 |
| only those who can't be avoided | about 17 | 19 | 24 |

So who fights everybody wins about nine times in ten with the strongest technique. Who avoids all they can meets a wall, but the six others before Billie are worth about three levels for each of three monsters.
The nurse is on the way.

## Lexi and Lambert

- With Blossom alone the battle has no end: Lambert and Vamporm heal faster than they hurt.
- **The same upstream**: played there with Lambert 16 and 18, Blossom whenever it was ready, else Splinter. Not over after 120 turns.
- A child is not caught. After 60 turns of Blossom, a change to Splinter ended each battle within 59 turns, won 53% at level 16 and 96% at 22.
  Any technique at random ended all but 1 in 100 within 902 turns. A change of monster helps often, not always.
- A lost battle costs nothing. Lexi can be passed and guards only the Cureall.

## Not checked

- The mansion beyond its doors.
- Speaking to Koan, Dagger and Lexi from beside. No event of theirs answers it.
- The levels of a real child.
