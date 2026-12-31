# STORY-0299: daycare

## Description

Paper Town's daycare opens after Timber Town was seen. It keeps monsters while the player walks. Ours only logs a warning.

Covers: screen:daycare, action:daycare
Depends on: STORY-0248, STORY-0255, STORY-0297
Touches: src/game/scenes/DaycareScene.ts, src/game/session.ts, src/game/save.ts, src/game/event/actions/stubs.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_paper_daycare.tmx
- tuxemon/event/actions/daycare.py
- tuxemon/states/daycare.py

## Our files

- `src/game/scenes/DaycareScene.ts` (new)
- `src/game/session.ts`
- `src/game/save.ts`
- `src/game/event/actions/stubs.ts`

## What to build

- Leave and collect monsters, with growth, price and eggs if upstream has them.

## Baselines to capture

- `baseline/ui/daycare`

## Out of scope

- Breeding beyond what upstream does.

## Decisions needed from the coordinator

From the baseline.

1. **"Collect Newborn" takes both parents away for good**, without a warning (B16). A child would lose two evolved monsters. Recommendation: differ from upstream on purpose: the parents come back with the child, into the party or the box.
2. **Whoever leaves all but one can't get them back** (B8, B9). Recommendation: Granny opens the screen whenever somebody is in her care, and the last monster that can fight can't be left; she then says her own line about the "only tuxemon".
3. **The training never happens** (B11), though three texts promise it. Upstream's code states the rule: 0.25 EXP a step, 1 money for each EXP, two steps to a tile, for each of the two only if there is money. Recommendation: build that rule so that it works, counting the parts of an EXP together. A Rockat of level 20 then needs about 2,500 tiles for one level, for 1,261 money. The other way is to keep upstream's result, a place that only stores monsters; then the texts are untrue.
4. **When the fee is paid**: the texts say on return, the code takes it while walking. Recommendation: while walking, as the code does, because then no one can owe more than they have, and nobody's monster is held back.
5. **Basic monsters are refused without a word, and the list has no way back** (B5, B6). Recommendation: Back works, and a basic monster gets a short line that it is still too young. That line would be our own text.
6. **The newborn** (B12 to B17) is a real feature of upstream, but takes about 5,000 tiles, and nothing tells when it is ready. Recommendation: build it after the rest, or leave it out of the first version; then the screen doesn't mention it.
7. **For the user, words**: the screen says "Parents", "Breeding", "No breeding possible" and "Training (Incompatible Pair)". Harmless, but odd for a first grader. Milder: "Tuxemon in Daycare", "Family", "No newborn possible", "Training".

What a builder should know: the screen has some twenty lines of numbers in small type; the buttons are at the bottom. `introducedaycare:yes` must be set first, by one talk. The monsters inside, the progress and the parts of an EXP go into the save. An older save has none of it.

## Acceptance Criteria

- [ ] Leave a monster, walk, collect it: level and price match upstream's rule.
- [ ] Monsters in the daycare are kept in the save.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] `npx tsx qa/screens.ts <screen>` reports no fault on the screens of this story, and someone looked at its pictures. A new screen is added to it.
