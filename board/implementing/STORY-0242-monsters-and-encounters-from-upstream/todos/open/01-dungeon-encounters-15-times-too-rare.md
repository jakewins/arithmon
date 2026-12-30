# Todo: Wild battles in dungeons are about 15 times too rare

Facts: baseline/mechanic/random-encounters (it does not cover this kind of zone yet: extend it).

Maps: spyder_cotton_tunnel, spyder_datacenter, spyder_dragons_cave, spyder_mansion_basement,
spyder_mansion_top. `main` has 8 in 100 per step there; this change made it 0.6.

- Upstream: these zones have `is check_char_parameter player,moving,1`, not `is char_moved player`.
  That holds on every frame of a step, so 0.6 is rolled 16 times per step at 60 frames per second.
  Played: 16 rolls on each of 1,750 steps in all, and 10 to 12.5% of the steps had a hit.
  Formula: 1 - 0.994^16 = 9.2% per step.
- Ours: one roll of 0.6% per step. With real keys: 5 battles in 501 steps in the mansion basement and 2 in
  342 in the dragon's cave. `main`: 14 in 250 in the basement.

Do:

- Give these zones upstream's chance per step, not tied to the browser's frame rate. Rolling 16 times on
  each completed step for `moving,1` would keep upstream's 0.6 and its condition in the YAML.
- `spyder_omnichannel1` already has `moving,1` and 0.6, and also rolls once per step on `main`. Fix it in
  the same way. Its comment "fires once per tile step" and the one in checkCharParameter.ts are wrong.
- Add the zones to the baseline, a test of the chance per step, and correct engine-audit.yaml
  (`random_encounter`: "chance ... follow upstream").

```bash
baseline/tools/run board/implementing/STORY-0242-monsters-and-encounters-from-upstream/qa/dungeon-rolls.py spyder_mansion_top 400
HEADLESS=1 ARITHMON_PORT=8087 npx tsx qa/local/r_walk.ts 100 spyder_mansion_basement,5,5,day
```
