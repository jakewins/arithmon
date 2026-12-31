---
name: qa
description: Compare a feature of our game with its recorded upstream baseline and decide PASS or NEEDS FIX. Use before merging any ported map, NPC, event, battle, monster, item or UI, and when the user asks if something matches upstream. Pass a baseline directory or a story reference.
user-invocable: true
allowed-tools: Bash Read Write Edit
---

# QA against the upstream baseline

Check each fact of a baseline in our running game, record the evidence, and give a verdict. Merges are gated on this, so a false PASS is the worst result. When in doubt, the verdict is NEEDS FIX.

## Rules

1. **The person or agent who wrote the change does not QA it.** If that is you, stop and say so.
2. **NEEDS FIX** if there is any trap, any unreachable door or NPC, any blocked story path, or any wrong dialog, trigger or battle outcome. One is enough.
3. Every fact ends as `pass`, `fail` or `not checked`. A `not checked` fact is listed with its reason and never counts as passing. PASS needs every fact checked, or `flagged` as in rule 4; otherwise the verdict is NEEDS FIX, and the todo says what to check and how.
4. A baseline fact marked "not observed" is `flagged`: upstream was read there, not played. Try it in our game all the same. If we differ from what the source says, it is a `fail`. If we agree, it stays `flagged` and is not a `pass`. A PASS must name the flagged facts on the verdict line: "PASS, with B8 and B11 flagged".
5. Dark Power and math problems are different from upstream on purpose. Name each such difference under "Deliberate differences". Anything else that differs is a `fail`, also if it looks better than upstream.
6. Evidence is something you saw in the running game: a tool result, an event from `getEvents`, a state value or a screenshot. Reading the code is not evidence.
7. Only the `spyder` campaign counts. If the baseline is for another campaign, stop.
8. Do not fix the game and do not edit the baseline. If the baseline is wrong, say so in `QA.md` with the upstream source.

## Args

- A baseline: `baseline/<kind>/<slug>`, or
- a story: `STORY-0193`, `0193` or a slug. Use the baselines that the story names. If it names none, find them by feature in `baseline/`. If there are none, the verdict is NEEDS FIX with one todo: make the baseline with the `baseline` skill.

## Steps

1. **Read `BASELINE.md`**: front matter, facts B1, B2, ..., and `## Reproduce`. Look at every PNG. Compare `upstream_commit` with `scripts/upstream.commit`; if they differ, the baseline is stale, so say so.

2. **Start one dev server** on your own port, and stop only that one when done:
   ```bash
   ss -ltn | grep 8082                # must be empty
   ARITHMON_PORT=8082 npm run dev -- --strictPort
   ```
   Prefix every command below with `HEADLESS=1 ARITHMON_PORT=8082`. Start-up takes about 12 seconds, so do many checks in one browser. Run at most 4 games at once.

3. **Maps: check where the player can walk.** Do this for the feature's map also when the feature is an NPC or an event.
   ```bash
   npx tsx qa/walkability.ts baseline/map/<slug> --live 24
   ```
   It tries every direction from every tile with the real movement code, also with a key that goes down in the middle of a step, and compares with `walkability.json`. `--live` then walks through every door and tries a sample of moves with real key presses. Exit codes:
   - 0: no differences.
   - 1: differences.
   - 2: **not checked**. The map has no upstream export, or the export was not verified with real key presses upstream (`walkability.py --verify` in the `baseline` skill). This is never a PASS.

   Then:
   - Look at `overlay.png`. Each difference in the output is a `fail`, unless you show in `QA.md` why no player can meet it.
   - `disagrees` on a move means that the computed result is wrong. Then no part of the walkability result counts.
   - `disagrees` on a door means that it did not open, went to the wrong tile, or opened though it is closed upstream.
   - `not checked` moves: try them in a script, or list them.
   - Pass `--from x,y` for an area that has no door or NPC. Without it, "tiles no player gets to" can hide that area.

4. **Compare the screenshots.** For a map and tile:
   ```bash
   npx tsx qa/side-by-side.ts baseline/map/<slug>/<shot>.png --map <map> --tile x,y --facing up --var name=value
   ```
   For a battle, menu or dialog, drive the game in a script and call `nativeScreenshot` and `writeSideBySide` from `qa/harness.ts`. Read the image. Use the tile and facing from `capture.py`. A line `DIFFERENCE: our picture is x,y px away` is a `fail` for the camera or the layout, unless the two pictures are from different tiles. The percentage is a hint only: judge missing or wrong art, position, layer order, text and facing.

   **Always check draw order when a character or a map is involved.** This fault keeps coming back: walking up to someone from below puts the player's head under their feet. For each NPC and large object, stand directly above, below, left and right of it, and pass it while moving. Take a screenshot at each spot and zoom in on where the two overlap:
   - Whoever is further down the screen is in front. Below an NPC, the player's head covers their feet. Above an NPC, their head covers the player's feet.
   - Tree tops, roofs and door frames cover the player where the baseline shows it, and nowhere else.
   - Repeat for one NPC after leaving and entering the map again, since the order can depend on who was created first.

   Anything on the wrong side is a `fail`. Spots you did not try are `not checked`.

   **Always try every interactive object on a map.** Same data as upstream does not mean that it works.
   ```bash
   npx tsx qa/interactables.ts <map>        # --part 1/2 and 2/2 if it takes more than a minute, --only <name> for one
   ```
   It finds each sign, object, item and NPC in upstream's events, walks up with real keys from every side that upstream allows, presses the button and compares the text. It reads the texts up to the first question, shop, battle or change of map. What comes after is yours to play.
   - Each `FAILS` is a `fail`. Its picture is in `qa/screenshots/interactables/`.
   - Try each `not checked` by hand, or list it with its reason. "On purpose" names the entry in `left-out-events.yaml`.
   - `only at the second try` means that a key was lost or the browser was slow. Try it by hand.
   - `no event` is a thing that has an event on other maps and none here, upstream too. That is a pass.

   **Always check a screen with its worst real data**: the longest name and text, two types, the fullest list.
   ```bash
   npx tsx qa/screens.ts <screen> [...]     # or all
   ```
   It opens the screen with real keys, reads all texts from the pixels, and fails if one overlaps another, goes over an edge, is partly hidden or leaves the screen. Then look at every picture in `qa/screenshots/screens/`: the check does not see pictures that cover pictures, or a wrong layout without a collision. `-upstream.png` has upstream's beside ours. If the change adds a screen or a state, add it to the script first.

5. **Check every B-numbered fact** in a throwaway script in `qa/local/`. See the `puppeteer` skill.
   - Set the same state as the `setup` line of the baseline. `setupGame` skips the intro and sets story variables. Give it `map`, `tileX` and `tileY`. Its default is (20,13) in paper town, just south of the mart. Unset with `null` those that the baseline does not have.
   - Compare dialog word for word, in order, and check every branch of a choice.
   - A trigger has two sides: it fires when it should, and does not fire when it should not (before the condition, or a second time).
   - Check that the player can move and leave after the event ends.
   - **Do not use `walkTo` or `teleport` as proof that the player can get somewhere.** `walkTo` follows the same rule as the keys, but it does not test the keys, and `teleport` tests nothing. Hold the arrow keys: `page.keyboard.down("ArrowUp")`.

6. **Write `QA.md`** in the story directory. Without a story, give the same text in your report and write no file. Copy the images you cite next to it, in `qa/`; `qa/screenshots/` is not in git.

7. **Give the verdict.**
   - **PASS**: commit `QA.md`.
   - **NEEDS FIX**: also add one file per problem under `<story>/todos/open/`, numbered and in kebab case, like `03-fence-trap-at-12-14.md`, with a `# Todo: <title>` heading, the fact (B-number), the map and tile, what upstream does, what we do, and the command that shows it. Then commit. As in the `review` skill, the implementor fixes, and QA runs again from step 1. Check all facts again, not only the failed ones.

## QA.md

```markdown
# QA: <feature>

**Verdict: NEEDS FIX**

- Baseline: baseline/map/spyder_paper_town (upstream <commit>)
- Our commit: <sha>
- QA by: <agent or person>, who did not write the change

| Fact | Result | Evidence |
|------|--------|----------|
| B1 The door at (10,6) goes to spyder_downstairs (4,6) | pass | live: from (10,7) u the player is at spyder_downstairs (4,6) |
| B2 The fence at (12,15) blocks from the north | fail | walkability: (12,14) d after 5 frames left; live: player moved |
| B3 The sign at (12,6) says "..." | not checked | <reason> |
| B4 ... | flagged | baseline: from source, not observed. Ours: <what happens> |

## Walkability
<command, counts by class, and what each difference means; "no map" if none applies>

## Side by side
<images and what differs>

## Deliberate differences
<Dark Power, math problems; or "none seen">

## Not checked
<each fact, live move or image not checked, with the reason; or "nothing">
```

## What the walkability check does not see

Cover these by hand when they apply:

- It runs for the one set of story variables in `walkability.json`. For a state that opens or closes a path, export that state upstream with `--var` and `--out`, and run the check on that directory.
- It tries one step, and pairs of steps with two key timings. It does not try longer walks or three keys at once.
- It ignores NPCs as obstacles. An NPC that stands in the only path shows up only as an NPC difference.
- It does not run events. A trigger that locks or moves the player is a B-numbered fact.
- It does not check which way the player must face to use a door, or faces on arrival.
- It does not see draw order. `npx tsx qa/draw-order.ts [map ...]` checks that. Look at the pictures of step 4 too.
