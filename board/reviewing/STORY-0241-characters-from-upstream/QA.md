# QA: characters-from-upstream

**Verdict: NEEDS FIX** (todos 01 to 04)

- Baselines: `baseline/npc/spyder_route2_roddick`, `spyder_flower_rockitten`, `spyder_drokoro` (upstream c6b44db, same as
  `scripts/upstream.commit`). I ran `capture.py` of all three again (Roddick: only the talk mode). The output agrees and the images did not change.
- Our commit: 549b70d, rebased on main 8c3d5ea
- QA by: reviewer agent, who did not write the change

| Fact | Result | Evidence |
|------|--------|----------|
| Roddick B1 (5,3) facing down | pass | `getState`: 5,3 down |
| Roddick B2 picture | pass | `qa/roddick-standing.png`: only the player's facing differs |
| Roddick B3 turns right, line | pass | live keys from (6,3): word for word, facing right |
| Roddick B4 one Spighter, level 8 | pass, level not seen | battle opens with one `spighter`. The level comes from the event (`add_monster spighter,8`), I did not read it on screen |
| Roddick B5 sight | pass | from (5,9) up: he is at (5,7) facing down, player (5,8) facing up, same line, walk animation plays |
| Roddick B6 after a win | pass | "Hey, you didn't seem creeped out at all!", player on the same tile |
| Roddick B7 again | pass | same line, no battle, player walks away |
| Roddick B8 after a loss | deferred | to STORY-0239. Ours still says his line and stays on Route 2 |
| Rockitten B1, B3, B4, B5 | deferred | to STORY-0286 |
| Rockitten B2 four facings | pass | `qa/rockitten.png`, spawned in Cotton Town |
| Rockitten B6 missing line | pass | `char_talk` by an event: no dialog, one error, controls free |
| Drokoro B1 stands at (12,4) | not checked | our Dragon's Cave does not create it. Not deferred yet: belongs to STORY-0310 |
| Drokoro B2 left edge, 96x64 | pass | spawned: bounds start 0 px from the tile's left edge, 96x64 |
| Drokoro B3 height | pass | spawned: 32 px above the tile, 16 px below it |
| Drokoro B4 same picture in each facing | pass | frame and position the same for all four |
| Criterion: sprites load when needed | **fail** | todos 01 and 02, `qa/misc.png`. main shows all three characters, ours three black boxes |

## Data

- Generator run again: `npcs.json` and all pictures are the same bytes.
- Compared with a separate Python script (PyYAML, file hashes): all 431 characters agree in map picture, battle picture,
  prop flag and lines. Both pictures are the same bytes as upstream's. All 821 texts (lines and names) are the same, with
  the two corrected ones. Every `create_npc` in upstream's `spyder*` maps is in our data.
- Inventory run again: 431 `matches`. Output not committed.
- Only `spyder_shopassistant` and `spyder_shopkeeper` have definitions that differ.

## `spyder_shopassistant`

Five of its six definitions, and the running game here, show `shopkeeper` (`qa/upstream-shopassistant.png`, at (7,7)). We
show `shopassistant`, from the last file by name. The choice always gives the same result, and it is written in the
journal and at `readDb`. Upstream's own result depends on the disk, so neither is wrong. But each QA of a shop against
the pinned upstream will see a difference. The coordinator should choose: take `shopkeeper`, or record this as a known
difference.

## Removed characters

No map, event or QA script creates or names them. One leftover: todo 04. A save with battle results for three of them loads.

## Large objects

Of the objects that our maps create, only one is wider than a tile: `spyder_screen` on `spyder_omnichannel1`. It moved 8 px to
the right and is now where upstream has it (`qa/screen.png`). The five statues in Cotton Town are 16x32, did not move, and
agree (`qa/statues.png`).

## Trainers' lines

- Real fight, before and after: Roddick, Marion.
- Graf: before, live. After: only by an event with `char_talk`, my script did not reach the end of his battle.
- By an event on our maps, both lines: Zoolander, Weaver, Connor (Route 3), Sokka (dojo).
- Only Route 2's events use `char_talk`. Trainers on our other maps still say hand-written `dialog` lines, as before.

## Loading

- 16 teleports in a row, each asked for as soon as the map runs, 400 ms and 40 KB/s, no cache: no missing picture or
  animation in the 8 maps of the second round.
- First load up to the overworld: 13 character sheets (26 KB). main: 167 (426 KB).

## Draw order

Known fault, STORY-0401, and not worse: depth and creation order are the same as on main (`qa/draw-order.png`, main and ours
in pairs: below, above, left, right).

- Below Roddick, his feet cover the player's head. Below the screen, the screen covers the player's head.
- Above, left and right look correct.

## Differences that were there before

- The dialog box has another frame, size and font size. Camera: 16 px sideways in Omnichannel, 8 px down in Cotton Town.

## Not checked

- Drokoro B1. Graf's line after a real fight. The level of Roddick's Spighter on screen.
- Walkability of Route 2: there is no baseline for that map, and this change does not touch collision.
- Draw order while moving, after entering again, and for other characters.
