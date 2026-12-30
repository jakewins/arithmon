# Todo: One damaged skill record in a save stops the game from starting

`SkillTree.restore()` trusts each record in the save. With `skillStates["K.OA.A.2"] = null` it throws, and `main.ts` calls `loadGame()` before Phaser starts. The page stays empty, on every visit, and the player cannot get to the save. On `main` the same save loads and the player can walk around; only Recharge fails.

A record that is there but wrong is worse than a missing one, on `main` too. With `box` missing, 9 or -1, or `lastSeen` missing, or `skillEncounter` missing, the priority is not a number and the game asks one skill for ever (300 of 300 problems).

## Wanted

- `restore()` parses each record: `box` a whole number from 0 to 4 and `lastSeen` a number of 0 or more. A record that fails counts as missing, so the rule for missing skills applies to it. The same for `skillEncounter`.
- It never throws, whatever `skillStates` holds.
- A table test in `save.test.ts` with these cases: name, money and stored monsters load, all other skills keep their progress, and the next problems come from more than one skill.

Show it: `npx tsx qa/local/math-review/saves.ts` (last block), and `boot.ts` in the same place for the empty page.
