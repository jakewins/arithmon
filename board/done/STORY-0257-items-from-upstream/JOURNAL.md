# Journal

## 2026-12-30: built, ready for review

`npx tsx scripts/generate-items.ts` writes `items.json` and `catching.json` and copies 66 pictures. Two
runs in a row gave the same files (`cmp`).

### Evidence for each criterion

- **Inventory**: not met, so not ticked. 31 of 73 items are `matches`. The other 42 differ only by "effect not
  ported": morphs (0258), technique machines (0259), boosts, berries and teas (0282), tools and fishing (0279).
  `judgeItem` now also compares name, description, sort, category, picture, use, conditions and behaviors.
- **Tests**: `items.test.ts` has the seven healing items with the HP and prices of the baselines.
  `capture.test.ts` throws each of the eight balls 20,000 times (seed 1) and compares with upstream's share of
  4,000 throws. All 23 rows are within four standard errors.
- **Refused and not used up**: holds with one exception, so not ticked. Upstream allows Restoration on a hurt
  monster without a status, does nothing and uses it up (baseline/item/potion B6). We follow upstream.
- **qa skill**: for the reviewer.
- **Inventory output**: run, but not committed, as TEAM.md says. `engine-audit.yaml` is updated.
- **Checks**: format, lint, tsc and 553 tests pass, and the production build works.

### Seen in the running game (port 8090, keyboard, scripts in qa/local)

- World: pages, wrap, refusal texts, USE and CANCEL, the monster screen skips a healthy monster, Potion
  5 to 55 HP, "It worked!", then the player walks.
- Battle: list by situation (healthy, hurt, fainted, threat, trainer), cancel goes to the battle menu, Potion
  on the bench 1 to 51, Revive to 20, a throw that fails, a catch to the party, a Candy catch at level 6 to
  the kennel.

### Where we differ from upstream

- A catch still gives XP. Upstream gives none (baseline/item/tuxeball B4). Commit 8bf06e0 added it on purpose.
- A Candy Tuxeball stops upstream's game. Ours gives the level that its description promises.
- An item without a built effect says "X has no effect yet." and is kept.
- BAG is in the menu also with no items (baseline/ui/bag B8). `PauseMenuScene.ts` belongs to 0243 now.
- The dialog box and the font are ours, as on all other screens. No gender sign on the monster screen.

### Not checked

- (Checked below.) A real save from an older version. A test loads one with an unknown item and without the new field.
- Upstream's texts for 3 and 4 shakes come from its source, not from play.

## 2026-12-30: rebased on 0241, 0242 and 0243

### What changed in the rebase

- `catching.json` has no monsters any more. `generate-monsters.ts` writes `catchResistance` next to `catchRate`,
  and a threat is known by its `species`. `inventory.ts` compares both numbers: 261 of 261 monsters match.
- The hotfix's `shakeCheck` and `attemptCapture` are gone. Its three rows for Cataspike are in `capture.test.ts`
  with new numbers. The hotfix left out the resistance (0.95 to 1.25), so its 33% and 67% were too low.
  Upstream's own code catches 50.7%, 86.7% and 98.3% at full, half and almost no health (4,000 throws each).
- Sounds: a monster that breaks out calls, and the cursor and choices of the bag sound as upstream. All 224
  item records upstream have `sfx: null`, so items and balls are silent. Turning a page is silent too.

### Buying and selling Revive

Played in upstream, `baseline/item/revive` B7 and B8, and in ours, with the same money:

| Cotton Town's scoop     | Upstream | Ours before | Ours now |
| ----------------------- | -------- | ----------- | -------- |
| Buy from the shopkeeper | 100      | 100         | 100      |
| Sell to the shopkeeper  | 20       | 750         | 20       |
| Sell to the other one   | 750      | 750         | 750      |

So the endless money is real upstream, but only at a merchant who does not stock Revive. A shop pays its own
`cost` for what it stocks. Ours paid half the item's price everywhere. `resalePrice` in `shops.ts` fixes that,
and the sell list leaves out what upstream marks as not for resale. The rest of the shops is for STORY-0264.

### Seen in the running game after the rebase (port 8090)

- A save made by the code of `main` (0ad9a5c) loads: party, health, seven kinds of items and money. Then Revive
  took its fainted Budaye from 0 to 20.
- Catching with real chances: Rockat at full health broke out twice, with its call, and was caught by the third
  ball. Budaye was caught at full health and at 1 HP by the first ball.
- Potion and Revive in and out of battle, a forced failed throw, the threat, the trainer, the kennel, and the
  shop table above.

### Not checked

- How the sounds sound. The scripts read which sounds the game asks for.
- `qa/combat-recharge-math.ts` was not run again. It timed out before the rebase.

## 2026-12-30: review, changes requested

One todo: in a slow moment, fast presses use up several items or pick the wrong row. The rest passes, see QA.md.
The faults of the shop screen that `main` has too are now a criterion of STORY-0264.

## 2026-12-30: each key press counts once

`src/game/ui/keys.ts` has the guard of STORY-0544, now one for all scenes. `onKeyPress` counts each press once,
`onMenuKey` also names the menu keys and ignores a held key. Both return a function that stops them, for a screen
that closes. The bag (list, choice, target, battle) and the shop use `onMenuKey`, the math screen `onKeyPress`.

`qa/local/hang-all.ts` sends real keys while the page hangs, then looks at items, health, money and turns:

| Cases that go wrong, by hang | none   | 150 ms | 300 ms | 500 ms | Now     |
| ---------------------------- | ------ | ------ | ------ | ------ | ------- |
| Bag in the world             | 0 of 8 | 8 of 8 | 8 of 8 | 8 of 8 | 0 of 32 |
| Bag in a battle              | 0 of 6 | 6 of 6 | 6 of 6 | 6 of 6 | 0 of 24 |
| Buying and selling           | 0 of 7 | 7 of 7 | 7 of 7 | 7 of 7 | 0 of 28 |

- SPACE twice on a potion used four and now uses one. In a battle it also took four turns, now one.
- SPACE twice on a ball threw four and now throws one. DOWN, SPACE chose the wrong monster or ball.
- The shop had another fault, also on `main`: it looked once per frame and lost every press of a hang.
  Now two presses buy two.
- `keys.test.ts` replays events as Phaser does. Without the guard, 6 of its 8 tests fail.

Rebased on 0237, 0247, 0502 and 0545, then all runs above again: 84 of 84 cases right. The text after using an
item is an event of its own in the new event loop, and holds the player as before. The turn count test of 0237
used a potion at full health, which this story refuses, so its monster is hurt first.

## 2026-12-30: second review, changes requested

The key presses are right now, in every case tried. One new todo: "It worked!" shows once for every map visited, because
each map adds a "resume" listener to `OverworldScene`. It was there in the first review too, which only tried it
before any map change. See QA.md.

## 2026-12-30: one text for each item used

Rebased on 0400, 0504 and 0505. In `MathProblemScene.ts`, `onKeyPress` stays, with the Tab and hint keys of `main`.

`src/game/sceneEvents.ts` has `onSceneEvent`: it listens until the scene stops. `OverworldScene` uses it for
"resume". The lint rule in `eslint.config.mjs` refuses a plain `events.on` anywhere else in `src/game`, and
`scene-events.test.ts` restarts a scene 0, 1, 2 and 6 times. Its 4 restart tests fail without the clean-up.

### Listeners looked at, in all of `src/game`

| Where                                                                         | Listener                                                  | Result                                                                                                              |
| ----------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `OverworldScene`                                                              | `events.on("resume")`                                     | The fault. One more for each map. Fixed.                                                                            |
| `setBubble`                                                                   | `events.on("postupdate")`                                 | Was right: it stops when the character is destroyed, also on a new map. Uses `onSceneEvent` now, for the lint rule. |
| All scenes                                                                    | `events.once("shutdown")` in `create`                     | Right: used up by the same stop.                                                                                    |
| `OverworldScene`, `CombatScene`, `startBattle`, `randomEncounter`, `openShop` | `once("shutdown")` on the scene that they open            | Right: added for each opening, used up as it closes.                                                                |
| All scenes, `renamePlayer`, math widgets                                      | `input.on`, `input.keyboard.on`, `pointerdown` on objects | Right: Phaser clears them as the scene stops.                                                                       |
| `characterArt`                                                                | `load.once`                                               | Right: Phaser clears the loader as the scene stops.                                                                 |
| `main.ts`, `audio.ts`                                                         | `window`, `document`, `game.events.once`                  | Right: added once, as the game starts.                                                                              |
| `debug.ts`                                                                    | `waitForEvent` keeps its callback                         | Only for QA scripts. It does nothing after the first event. Left as it is.                                          |

Nothing listens to `scale`, `registry.events` or `game.events.on`.

### Real keys, `qa/local/doors.ts`

Texts opened, and presses until the player walks. The same script on the code with and without the fix:

| Potion used                           | Before | Now |
| ------------------------------------- | ------ | --- |
| after 0 doors                         | 1      | 1   |
| after 1 door                          | 2      | 1   |
| after 2 doors                         | 3      | 1   |
| after 6 doors                         | 7      | 1   |
| then after a battle                   | 7      | 1   |
| after saving, reloading and loading   | 1      | 1   |
| after the nurse in Cotton Town's cafe | 2      | 1   |

## 2026-12-30: third review passed

"It worked!" shows once in every case tried. Rebased on STORY-0506, 0507 and 0508 without conflicts, and the inventory
is regenerated. See QA.md.
