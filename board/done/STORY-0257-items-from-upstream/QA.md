# QA: Items, the bag, shops and catching

**Verdict: PASS**

- Baselines: baseline/item/{potion,revive,tuxeball}, baseline/ui/bag (upstream c6b44db1)
- Our commit: ba51639, on main 0ad9a5c
- QA by: the reviewer agent, who did not write the change

Third review: 5be5a1f, then rebased on main 2638ab1. Todos 01 and 02 are fixed.

## Third review

| Checked, with real keys                                                                  | Result                                                                            |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| "It worked!" after 0 to 7 map changes in Paper Town, after two on Route 1                | pass: one text, one press, then the player walks                                  |
| After a battle won and one lost on Route 1, a reload and load, the nurse, in the bedroom | pass: the same                                                                    |
| Bag opened 30 to 260 ms into a step, potion used                                         | pass: the step ends on its tile, the player walks on                              |
| Shop, catching, recharge with the hint open (right and wrong answer)                     | pass. ENTER closes the hint and does not answer                                   |
| Bubble after 6 doors                                                                     | pass: one listener, follows the player over a map change, gone when cleared       |
| Music after doors, battle and load                                                       | pass: the tune of the map plays                                                   |
| 31 curated scripts                                                                       | 29 pass. route2-billie-test and route2-trainers-test fail in the same way on main |

After the last rebase: format, lint, tsc, 768 tests, math-keys (93 cases), shop-purchase-test and the recharge again.

The lint rule catches `scene.events.on`, not `const { events } = scene` or `addListener`. It also refuses `game.events.on`,
where its advice is wrong; nothing uses that today.

Not checked: the pictures of STORY-0247 beyond the intro playthrough, sound by ear, touch.

## Second review

| Checked                                                                  | Result                                                                                                                                                    |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hangs of 0 to 500 ms, real keys                                          | pass: v_hang 6 of 6, v_keys all, hang-all 84 of 84. Its expected values are right                                                                         |
| Held SPACE at the target, held DOWN in the list, with and without a hang | pass: one potion, one row                                                                                                                                 |
| A second SPACE 0 to 350 ms after the one that uses the potion            | pass: one potion each time                                                                                                                                |
| DOWN 20 to 250 ms after opening the bag                                  | pass: moves one row                                                                                                                                       |
| C, P and DOWN in the bag, world and pause menu paused below              | pass: only the bag reacts                                                                                                                                 |
| Shop, SPACE mashed                                                       | pass: eight presses, eight bought, money and text right after each. Four in a hang of 600 ms: four bought, shown together afterwards. Held SPACE buys one |
| Shop from its shopkeeper, ESC, walk away                                 | pass                                                                                                                                                      |
| math-keys, combat-recharge-math                                          | pass: 27 of 27 answers, and the recharge                                                                                                                  |
| Healing, reviving and catching in a battle, real keys                    | pass                                                                                                                                                      |
| Saves of c874b0f, 0ad9a5c and 1fa42ce                                    | pass: items, money and party the same                                                                                                                     |
| Turn-count test of STORY-0237                                            | pass: still refuses two actions, then counts a potion and an attack                                                                                       |
| Item in the world, then walk                                             | failed after the first map change, todo 02. Fixed since                                                                                                   |

Format, lint, tsc and 713 tests pass. Not checked again: the catch shares, the look of the bag and the inventory.
Not checked: the code merged with main after 1fa42ce.

## First review

Blocking then: todo 01, fast presses in a slow moment use up several items.

| Fact              | Result             | Evidence                                                                                                                                                    |
| ----------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| potion B1-B8, B11 | pass               | own script over the seven healing items: at 1 HP, near full, full, fainted, with and without poison. B7 (festering) not checked, we do not have that status |
| potion B9, B10    | pass               | real keys in battle; bench 1 to 51 HP                                                                                                                       |
| revive B1-B6      | pass               | real keys, 0 to 20 HP, only the fainted one can be chosen                                                                                                   |
| revive B7, B8     | pass               | upstream run again: buy 100, sell 20 to that shop, 750 to the other. Ours the same                                                                          |
| tuxeball B1-B3    | pass               | real keys: broke out at each of the shakes 1 to 4, right text, one ball used, the enemy attacks                                                             |
| tuxeball B4       | pass               | joins the team; XP is given on purpose                                                                                                                      |
| tuxeball B5-B8    | pass               | joins last with its HP; full party to the kennel; no balls listed against a trainer or a threat                                                             |
| tuxeball B9, B10  | pass               | tests, and the table below                                                                                                                                  |
| tuxeball B11      | differs on purpose | the Candy Tuxeball gives its level, upstream stops                                                                                                          |
| bag B1-B7, B9-B16 | pass               | qa/against-upstream.png, own run and the builder's scripts again                                                                                            |
| bag B8            | differs            | BAG is also there without items. STORY-0250 has the menu                                                                                                    |

## Share caught

Upstream's own functions, 10,000 throws, against ours, 40,000. Tuxeball, level 4, by day.

| Monster (rate, resistance) | Full HP      | Half         | 1 HP         |
| -------------------------- | ------------ | ------------ | ------------ |
| Cataspike (100, 0.95-1.25) | 50.3 / 50.7% | 87.5 / 87.5% | 98.5 / 98.3% |
| Agnite (100, 0.95-1.25)    | 49.7 / 50.2% | 87.7 / 87.4% | 98.3 / 98.4% |
| Allagon (70, 0.8-1.05)     | 18.2 / 17.7% | 35.7 / 34.9% | 51.6 / 52.8% |
| Eaglace (35, 0.85-1.1)     | 10.1 / 11.1% | 22.5 / 21.8% | 32.6 / 32.3% |
| Volcoli (5, 0.9-1.15)      | 1.7 / 1.9%   | 3.7 / 3.6%   | 5.6 / 5.7%   |
| Drokoro (5, 0.8-1.05)      | 1.3 / 1.3%   | 2.4 / 2.6%   | 3.8 / 3.7%   |

The shake at which it breaks out agrees too. The largest gap, Eaglace at full HP, is 2.8 standard errors; by the
formula the share is 10.9%. The hotfix is gone and there is one copy of the formula.

## Shops

Too little money is refused and takes nothing. Selling the last one empties the row. Items not for resale are not
listed. There is no quantity picker (STORY-0264). A full bag cannot happen: upstream's limit is 99 kinds, the
campaign has 73. As on main, long messages run into "ESC: Close" and the sell list runs off the screen after ten
kinds (qa/shop.png). Now in STORY-0264.

## The bag

- All 67 items that show, 99 of each, on seven pages: no row or description leaves its panel. The tails of y and p
  meet the row below at one or two pixels in places. The rows are as close upstream.
- The longest monster names fit. 360x640 and 667x375 looked at: the same picture, smaller.
- Every item chosen in the world with a healthy party: none used up. 39 say "X has no effect yet.", and in
  a battle Boost Ranged says it too. The berries, for battles only, say "cannot be used here!" in the world.
- Aardant and Ancient Egg can be used on a monster, say "It failed!" and stay. The same upstream.

The 42 unbuilt effects each have a story: evolving 0258, technique machines 0259, fishing rod and sledgehammer
0279, the rest 0282.

## Old saves

Written by the running code of c874b0f and of main, with all 14 items of the time and one unknown: items, money and
party load unchanged. Revive then works. The unknown item is still there after saving again.

## Scripts

Pass: combat-recharge-math, shop-purchase-test, cotton-scoop-align, combat-layout-vs-upstream, levelup-popup, smoke,
pixel-font-readability, math-keys, text-fidelity. Format, lint, tsc and 651 tests pass. Both generators change nothing.
Inventory: 31 items match, 42 differ only by an effect not ported.

## Not checked

- Sounds by ear. Real phones and touch.
- Dusk and night catching in the browser. The tests cover the time of day.
- The merged code with the other branches. Only the conflicts were looked at.
