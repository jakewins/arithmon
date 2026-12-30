# STORY-0263: journal

## 2026-12-30: built

### Baselines

Two things were missing and are recorded now: the player walks off or opens the menu while Mom goes away (B9 of
`event/mom-and-the-phone`), and the player comes from Route 2 without the talk in the cafe (B7 of
`event/road-block-at-cotton`).

### Variables and old saves

| Variable | Set by | Read by |
|---|---|---|
| `spokencottonhacker` | the hacker at the south gate | the same scene |
| `visitedcottoncafe` | the talk in the cafe | the road block before Route 2 |
| `spokenmomcotton` | the end of Mom's scene | the same scene, which also asks for the three items |
| `confusedchoice` | the question of Confused Guy | his battle |
| `bumpintomom` | the cathedral (not in our game yet) | the kernel scene |
| `kernelquestbegin` | the kernel scene | the same scene |
| `dragonscavedrokoro` | the Dragon's Cave | the brute, Confused Guy |

Only the road block shuts the way to Route 2, and only the talk in the cafe opens it. The cafe is always open.

These saves were made with `main` (3f9a6956) through its Save screen, and loaded through the Load screen of this
version. The variables and items were set by script; the lost battle and the unfinished scene were played. Each save was
then played on: road block, scoop, Mom, cafe, Route 2, Confused Guy or the kernel scene.

| Save | Result |
|---|---|
| on Route 1, before the hacker | each scene and gift comes once, Route 2 opens after the cafe |
| after the hacker | the same |
| after the scoop's gift, in the scoop | the same, no second gift |
| after the scoop's gift, in town | the same, no second gift |
| Mom met, in the cafe before the talk | Mom does not come again |
| all done | Route 2 is open, nothing comes twice |
| cafe done, no gift yet | Route 2 is open, the gift still comes |
| left Mom's scene before its end | the three items are there, Mom does not come again |
| lost to Confused Guy | on `main` the battle starts by itself in town. Now it does not; he asks again |
| beat Confused Guy | no second battle |
| in house 1 | the door works |
| on Route 2, without the talk in the cafe | the road block, then the cafe opens the way |
| late: tunnel open, kernel scene due | the kernel scene comes once |

### Changed

- The doors of house 1 and 2 land on (6,7).
- Confused Guy's answer is forgotten when the battle starts. "Forget Old Answer" does so for old saves, before he
  appears. A test is in `whiteout.test.ts`.
- Characters and their talks have upstream's places in the file. This changes nothing in the game.
- Day and night backgrounds came with STORY-0240.

### Evidence

Real browser, `qa/local/cotton/town.ts` and `load.ts`.

| Fact | Result |
|---|---|
| Map B2 walkability | no differences, also with `dragonscavedrokoro`. The baseline says that no variable changes a tile |
| Map B3 backdrop | same at noon and at 23:00 |
| Map B4 doors | same tile and facing, in and out, one tile of the seven to Route 1. Dryad's Grove: only with STORY-0238, see below |
| Map B5, B7 characters | same tiles; monk and brute say the same. Late in the story nobody is there |
| Map B6 Omnichannel | same, before and after `hospitalcure` |
| Map B9 signs | same texts; the fountain from four of its ten tiles, the town sign from above only |
| Hacker B1 to B4, B6 | same from all three tiles |
| Road block B1 to B7 | same from all four starts |
| Mom B1 to B5, B7, B9 | same, but for `add_tracker` |
| Kernel quest B1 to B4, B6 | same, nine pages |
| Confused Guy B1 to B7 | same party, moves and $40. The HP are 36 and 36, not 47 and 41: individual values are STORY-0409. After a loss he asks again |

In a trial merge with STORY-0238 (36744ca2, no conflicts) both doors to Dryad's Grove work both ways, and the live
walkability check names one difference: the door to the test map.

### Deliberate differences

- The door at 38,19 leads to a map for upstream's developers. It stays shut, so `qa/walkability.ts --live` always names it.
- `add_tracker` in Mom's scene is left out: only the map app reads it (STORY-0265). Saves that have met Mom will not
  have it either, so that story must take it from the phone in the bag.
- `clear_variable confusedchoice`, `char_exists` and "Forget Old Answer": upstream's battle starts again by itself after a
  loss.

### Not checked

- The XP of the battle, and the talk with Confused Guy from the other three sides.
- Sounds, and the whole town next to map.png. The inventory finds no tile that differs.
- The inventory was run but its output is not committed; that is the coordinator's step.

## 2026-12-30: review passed

See QA.md. Rebased on STORY-0238, so both doors to Dryad's Grove work. `qa/walkability.ts --live` now accepts the shut door to the test
map by name and exits 0.
