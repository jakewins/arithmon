# STORY-0409: journal

## 2026-12-31: built

A winner gets a point in each stat where the loser's is higher. `pointsAfterWin` and `statsAt` in `src/game/model/traits.ts` have the rules,
`Monster.trainAgainst` gives the points, and `reward` in `src/game/combat/machine.ts` calls it just before the experience.

The page of a new level now also counts Raise Melee. It left the raise out before.

### Result for each fact of `baseline/mechanic/training-points`

"Test" is `training.test.ts` or `xp.test.ts`, with upstream's numbers. "Played" is with key presses in the browser.

| Fact     | Result                                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------------------------- |
| B1       | same (test; three wild fights played, each point as the stats of the two said)                                            |
| B2       | not tested on its own: each fallen foe calls the same code                                                                |
| B3, B4   | same: two hitters, one that watched, one that hit and fell (test)                                                         |
| B5       | same after a catch (test). Running away: nothing gives rewards there (read, not tried)                                    |
| B6       | same: no foe had a point in the simulated fights                                                                          |
| B7       | not checked: the daycare is STORY-0299                                                                                    |
| B8, B9   | same numbers (test), but levels 99 and 149 points were not tried                                                          |
| B10, B11 | same numbers (test)                                                                                                       |
| B12      | same: 165 stays 165 (test)                                                                                                |
| B13      | same for Raise Melee, a taste, a new level and a save (test; the save played)                                             |
| B14      | same for an evolution (test, played). The dojo calls the same function and a trade makes a new monster (read, not played) |
| B15      | a save without points loads with 0 (test, played). More than 300 in a save is made smaller since the review               |
| B16      | same: no page shows them                                                                                                  |

### What it changes in the fights

Simulated: a first monster, a Cardiwing and an Aardart, all at 25, fight the 29 trainers of the mansion, the second floor of the dojo and Nimrod (without Bowie), then
Tru. They take turns at the front, win levels, evolve, are healed after each fight and fight again after a loss. No wild fights, no items.
1200 children for each row, 10 fights against Tru for each. "Without" is the same party with its points taken away before Tru.

| Technique | Level at Tru | Points of a monster | Its six stats together | Beats Tru, with / without | Same party put at 25 | Same party put at 28 |
| --------- | ------------ | ------------------- | ---------------------- | ------------------------- | -------------------- | -------------------- |
| strongest | 37           | 13, at most 41      | 1639 / 1636 (+0.2%)    | 100% / 100%               | 87% / 86%            | 97% / 97%            |
| any       | 37           | 14, at most 42      | 1640 / 1636 (+0.2%)    | 99% / 99%                 | 55% / 55%            | 81% / 82%            |

So the points change nothing that a child could notice up to Tru. With all 300 points, 50 in each stat, the party at 37 would have 7% more. At 25
it would then beat Tru in 94% instead of 86% (strongest), 73% instead of 53% (any); 1000 fights each.

### Saves

- An old save has no `training`: 0 points, no stat and no health is lost.
- `main` at fa3d9671 loads the new save and leaves the points out: health 150 of 150 is 140 of 140 there. After it saves, the points are gone.

### For the user or the coordinator

- **Upstream also draws new individual values at an evolution. Ours keeps them.** `baseline/ui/evolution` B10 said that they stay; that was a fault of
  its capture, and it is put right. The game is not changed.

## 2026-12-31: Review passed

All facts are in [QA.md](QA.md). One fix: points in a damaged save are cleaned when it loads (`pointsFromSave`), as upstream does for too many.
Text there gave a monster a health of NaN.
