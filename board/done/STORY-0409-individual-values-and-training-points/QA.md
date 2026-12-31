# STORY-0409 QA

**Verdict: PASS** (2026-12-31, by a reviewer who did not build it), with one small fix in a commit of its own: points in a damaged save.

## The rule

Upstream's own game was run again for `share`, `limits`, `evolve` and `save`: the numbers are those of the baseline. The cases below ran in our
battle code with no individual values and no tastes.

| Case                                                    | Result                                                                                               |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Three foes in one fight, one of mine watches            | 2 armour, 2 ranged, 2 speed; the weak Cardiling gives none; the one that watched none; the foes none |
| Hit and stands, won, watched, hit and fell              | 4 points, 5 points, none, none: the same stats as upstream                                           |
| Both last ones fall in one turn (draw)                  | None                                                                                                 |
| Caught after a hit; ran away after a hit                | None                                                                                                 |
| At 298 against a foe that is better in all              | Armour and dodge, then no more                                                                       |
| At 149 in one stat                                      | 150                                                                                                  |
| Worth at levels 58 and 99                               | As the table of B9, also 149 points                                                                  |
| New level in the same win, in the browser at 299 points | Only armour rises, to 300 in all; the health stays 174                                               |

## The page of a new level

| Where                               | Result                                                                 |
| ----------------------------------- | ---------------------------------------------------------------------- |
| Browser, points and Raise Melee     | All twelve numbers are the monster's own before and after              |
| Battle code, melee with Raise Melee | Page 257 to 265, really 257 to 265. On `main` the page said 244 to 252 |

The left side has the point that was just won, so it can be 1 higher than before the fight. Upstream does the same (B11).

## Saves

| Case                                                                                        | Result                                                                                                                                                            |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Five old saves, against `main`                                                              | The same stats, health, experience and raised stats for all monsters                                                                                              |
| Negative, text, a list, null, thousands, fractions, unknown names                           | **Fixed.** Text gave a health of NaN and 5000 in each a health of 2790. Now what is no whole number above 0 counts as none; too much is limited as upstream (B15) |
| This version, an older one, and back                                                        | The points are gone, as told in the journal. The versions before this one and before Route D's boy keep Raise Melee and the health                                |
| The kennel, with a load on each side                                                        | Points and raised stats stay                                                                                                                                      |
| Ruff taken, points for Ruff, saved, given back                                              | He goes with his points; the others keep theirs                                                                                                                   |
| Rockitten with 300 points and Raise Melee evolves, saved, undone in the dojo for 500, saved | Points gone at the evolution, raised melee and individual values stay through all, no errors                                                                      |

## No fight changed

1500 fights each with the same random numbers here and on `main`: wild Budaye 20 and Shybulb 27, Goliath, Tru, Mace. Without points every text,
health and stat is the same. With points the wild ones and Goliath are the same too; in the fights with Tru and Mace the points of the same fight
change some stats, but not the shares won (24.7% and 52.5%), the turns or the health left.

## Merges

| Branch               | Result                                                                                                                                                         |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| wip/timber           | Landed on `main` during the review. This branch is rebased on it; only a note in `engine-audit.yaml` met                                                       |
| wip/daycare 855d504e | No conflict. All tests pass. A Rockat in the daycare keeps points, raised stats and its new level through a save                                               |
| wip/surf ef29dda0    | No conflict, all tests pass, but `tsc` fails: `isCutOff` in `OverworldScene.ts`. The branch uses it but defines it nowhere, so it fails without this story too |

To keep in `save.ts`: in `serializeMonster` both `training` and `hasNewLevel`; in `withSavedState` `setTraining(pointsFromSave(…))` before the health,
and `hasNewLevel` after it.

## Remarks

- `raised` in a damaged save has the same weakness, on `main` too: negative numbers give a health below 0. The game never writes that. Not changed.
- Code: small and clear, tables in the tests, numbers from the baseline.

## Not checked

- The builder's table of 1000 fights against Tru with all 300 points.
- Trades, read only: another monster comes, and it starts at none.
- The daycare in upstream's game; only the baseline's numbers were read.
