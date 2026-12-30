# Journal: STORY-0279

## 2026-12-30: built

- `src/game/item/tool.ts` says where a tool works and what it does. The bag asks the map what is in front of the player.
- `fish` is an action of ours. It takes the rod's table, which `generate-monsters.ts` makes from upstream's `fishing.yaml`. Its 14 monsters needed
  six new ones, and eight that these grow into, with pictures and sounds.
- `remove_collision` opens tiles by the name of their region. As upstream the map does not keep this: the event runs again on each visit.
  A loaded game may start on such a tile.
- `play_tile_animation` is for the egg on Route 3.
- `Remove Drokoro`, `Remove Volcoli` and the hospital's `Remove Screen` run now. The studio's map is still written by hand, so its event was added there.
- `wildBattle.ts` is the same file as in STORY-0273.

### Deliberate differences

- "You wait for a bite ..." shows during the 4.5 seconds (decided).
- The player gets no hatchet, so the log on Route 6 stays (decided). `Hatchet` is not among our items.

### Result for each fact

| Baseline           | Same                                | Not checked                                                                     |
| ------------------ | ----------------------------------- | ------------------------------------------------------------------------------- |
| item/sledgehammer  | B2 (hammer), B3 (hammer), B4, B5    | the hatchet in B1 to B3; the hammer from other sides than below                 |
| item/fishing_rod   | B1, B3 to B5, B7 to B10; B2 differs | B6 in a real battle; catching a fish or running from it (B5); B7 in other towns |
| mechanic/obstacles | B1 to B5, B7                        | B4's text; B6, that the glass can still be seen                                 |

### Evidence

- `src/__tests__/tools.test.ts`: where each tool works, the shares and levels of the 14 monsters, the four obstacles.
- In the browser with real keys: hammer refused with the boulder behind the player and before the log on Route 6; boulder broken, gone after
  another map and after a loaded save, also on the boulder's own tile. This used the map of STORY-0280.
- Fishing: refused with the water behind; no bite; bite by day (`ocean`) and by night (`night_ocean`); won; lost, which wakes the player at the
  stored place. Space, Escape and an arrow key did nothing during the wait.
- Drokoro and Volcoli, in a trial merge with `wip/wild` (81f3a2d4): win, loss, catch and running away each. The monster was gone, the player
  walked over its tiles at once, and again after another visit. After save and load they stayed gone and open.
- `qa/walkability.ts` against new upstream exports of both caves, open and closed: no differences. Upstream's keys agree with the two open exports.

### Known

- A save in either cave still opens at Leather Town, as `CUT_OFF_MAPS` says, because nobody can get there yet. The load on Drokoro's tile
  was tried with that rule off. Volcoli's shore can't be reached on foot in upstream either, so there a load moves the player inland.
- `generate-monsters.ts --check` needs a new `inventory.json`, which the coordinator commits.

## 2026-12-30: review

PASS, see QA.md. The comment of `CUT_OFF_MAPS` is corrected, and STORY-0307 says what surfing must change there.
