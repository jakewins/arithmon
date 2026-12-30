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

- A real save from an older version. A test loads one with an unknown item and without the new field.
- Upstream's texts for 3 and 4 shakes come from its source, not from play.
