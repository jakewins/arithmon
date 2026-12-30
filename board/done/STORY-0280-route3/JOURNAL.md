# Journal: STORY-0280

## 2026-12-30: built

The map was here already. New are the boulder, Shaft's plan, and the two prizes once. All of it is in `left-out-events.yaml`, where these entries stay as
deliberate differences.

- **The boulder** stands at (32,7). Who is north of it, west of the inn, or on its tile has passed it: `Behind Boulder` sets
  `spyder_boulder:remove_entity` as the hammer does. This is for old saves. `route3.test.ts` checks that these boxes hold each tile behind the
  boulder and none in front.
- **The hammer and the rod** come after the first fight, won or lost, and once. After a loss the box with the item's name still shows, just before
  the player wakes. A save that lost in an older version gets the prize on its next visit; one that has the item gets no second.

### Deliberate differences

- Upstream gives the prize again after each fight (decided).
- Weaver and Twig look at the player who comes into their sight. Upstream's turn down, which the baseline calls a fault.

### Result for each fact

| Baseline                       | Same                      | Differs                                     | Not checked                                    |
| ------------------------------ | ------------------------- | ------------------------------------------- | ---------------------------------------------- |
| map/spyder_route3              | B2 to B4, B6 to B9        |                                             | B1 side by side; B5; B10 and B11 by rolls      |
| event/route3-boulder           | B1 to B6                  |                                             | B2 and B3 from other sides than below          |
| battle/spyder_route3_zoolander | B1, B4, B7 to B9          | B5 and B6 (once); B2: HP is lower, up to 15 | B2's XP; B3 from each side; B8 for all but two |
| event/shaft-plan               | B1 (from above), B3 to B6 |                                             | B1 on (5,6) and from below; B2 to the frame    |

### Evidence

- `qa/walkability.ts --from 7,37`: no differences. From its default start, the inn's door, it reports the missing boulder, as intended. With
  `shaftscheme:yes` and with `spyder_boulder:remove_entity`, exported anew: no moves differ, and the live keys agree. The rookie takes no part in it,
  because the check ignores characters.
- All ten trainers were fought and won with real keys: party, words, money, the way they come, and what they say when met again. The rookie is gone.
- Zoolander and Wanda: lost twice, then won, then loaded: one hammer, one rod. Zoolander won at once: one hammer.
- Old saves loaded on 18 tiles, on both sides and on the boulder's tile, with Shaft's plan seen or not: nobody was stuck.
- Six battles in the sand: Tumblequill, Seirein and Pawsand. Mom's line, before and after a win over Zoolander.
- Each door both ways, the sign from four sides, the miners from each side.

### Known

- The inventory shows 17 events that are only ours and three that differ. These are the ones above. Not each event was triggered in the game.
- A child who loaded behind the boulder without having met Zoolander sees Shaft's plan, and then Zoolander is gone, with no hammer. It is not needed any more.
- The boulder says "if only I had the right item" also when the hammer is in the bag, as upstream.

## 2026-12-30: review

PASS, see QA.md. One fix: a save that beat the old Zoolander, who gave no hammer, gets it on loading (`giveMissingSledgehammer` in `save.ts`).
