# QA: random part, tastes, gender, bond and steps, 2026-12-30

**Verdict: PASS, with monster-info B16 flagged**

By a reviewer who did not write the change. Real browser, on `main` 28a543b3. The long walk, the loss, the pictures of six
monsters and the battle simulation ran on the same code before the last rebases; the old saves ran again after them.

| Checked | Result |
|---|---|
| Saves made by five older versions (7ced48b3 of May, ad884c7a, 5da5dc6d, 8f5455aa, `main`): six in the party, one fainted, one with 1 health, two of a kind twice, two stored | no value lower, health in the same share, none faints or wakes, level, experience and techniques as before |
| The same saves loaded four times, by keys and by code; then saved and loaded | the same monsters each time; loading writes nothing |
| Loaded, two pairs changed places, one more Nut, saved in slot 2; slots 1 and 2 loaded in turn three times | each slot keeps its own; the two Nuts keep their draw |
| An old tab and the new one by turns on one save, three rounds, with a level gained in the old tab | nothing lower than in the old tab, none faints or wakes, the counter comes back |
| 21,924 derived monsters, all 261 kinds, levels 1 to 100 | no value lower |
| 9,396 values of new monsters against upstream's formula, written again in Python | all equal (taste B1, B2) |
| Random part 0 to 15, tastes, size 0.9 to 1.1, genders of all 261 kinds against upstream's files | as upstream (taste B3, B4, B7) |
| Experience and its factors, prize money, catching, read against upstream | the rules are upstream's. For unknown and caught monsters the amount is as before. Catching has no change (bond B1, B2, B15) |
| Battles simulated, `main` against this: Frances, Bobette, Edith | 97 to 95%, 80 to 88%, 22 to 24% won |
| 1000 steps held with the keys, saved and loaded at 420 | +1 for both monsters, once, at 1000; the counter began again (bond B5, B7, B8, B10) |
| A door, and the journey after a loss | only tiles walked count |
| A loss with the scroll | bond 40 to 30, kept in a save (bond B4) |
| First fight with Billie, four times | male each time (taste B9) |
| A Fuzzlet bought through the shop's code | purchased, bond 20 |
| Monster's page, party, card at 256x144, 512x288, 768x432, 1000x600; battle at the first and the last; the six longest names, level 100 | all fits; "Dune Pincher♂ Lv100" ends at the frame of the battle label (monster-info B8 to B11, B13; party B2; card B5, B9, B10; taste B6, B8) |
| Page of Nut; feet and pounds; experience within a level | no sign; "2ft", "20lb"; "150/ 469" (monster-info B10, B15, B16) |
| Signs without colour | plus, minus, ♂ and ♀ differ in shape. The red of the heart is much darker than its grey (computed, not looked at) |
| `qa/`: smoke, monster-info-viewer, pc-storage, levelup-popup, route2-billie, shop-purchase, route2-encounters, combat-recharge-math | pass |

By tests alone, read: bond B3, B6, B9, B11's limits; taste B11, B12.

## Fixed in the review

- Route 3 brought 14 kinds of monster without a gender: `monsters.ts` generated again.
- Three comments were longer than 200 characters.

## Known

- A monster of an old save can be up to 6% below its old value at later levels, because the cold taste grows with the level.
- If an old tab changes the order of two monsters of one kind before the new version has saved, they change their draws.
- An old tab drops traits, bond and steps when it saves. They are derived again, or start again.

## Not checked

- Bond B13, B14 and taste B10 (evolutions, STORY-0258), taste B5 (dojo, STORY-0291), monster-info B12 (origin, STORY-0412).
- Tonnes on the page (the code was read), the purchase of a monster by keys, a trade: none exists yet.
- `qa/paper-rival-test.ts` does not pass here. The coordinator says that it is repaired on `wip/paper`.
