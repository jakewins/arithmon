# STORY-0294: nimrod-upper-floors

## Description

Seven trainers and robots on the middle floor, where Argon and Zircon meet and fight each other, then four more at the top.

Covers: map:spyder_nimrod_middle, map:spyder_nimrod_top
Depends on: STORY-0277, STORY-0293, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_nimrod_middle`

- Our map is a placeholder: 484 tiles differ from upstream's 18x20 map, and 0 of 38 events match. STORY-0238 replaces it.
- Doors to: nimrod_bottom, nimrod_room, nimrod_top.
- Trainers: `spyder_nimrod_thatcher` (squabbit:20 viviteel:25); `spyder_nimrod_honour` (embazook:20 sharpfin:20 embazook:20 sharpfin:20); `spyder_nimrod_antimony` (komodraw:30 komodraw:30); `spyder_nimrod_chromerobo` (chrome_robo:20 chrome_robo:20); `spyder_nimrod_argon` (chrome_robo:25 chrome_robo:25 or chrome_robo:25); `spyder_nimrod_archer` (sharpfin:20 av8r:20 grimachin:20 sharpfin:20 av8r:20 grimachin:20); `spyder_nimrod_xeon` (xeon:20); `spyder_nimrod_zircon` (dark_robo:25).
- Sets: `zircon_argon`, `zircon_vs_argon`.
- Reads from elsewhere: `battle_last_result`, `battle_last_winner`.

`spyder_nimrod_top`

- Our map is a placeholder: 506 tiles differ from upstream's 18x20 map, and 0 of 23 events match. STORY-0238 replaces it.
- Doors to: nimrod_middle.
- Trainers: `spyder_nimrod_maverick` (av8r:25 av8r:25); `spyder_nimrod_justice` (ghosteeth:16 ghosteeth:16 ghosteeth:16 ghosteeth:16); `spyder_nimrod_zircon` (dark_robo:25 dark_robo:25); `spyder_nimrod_mace` (embazook:20 av8r:20 komodraw:25 embazook:20 av8r:20 komodraw:25).

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_nimrod_middle.tmx
- maps/spyder_nimrod_top.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_nimrod_middle.json`, `public/assets/events/spyder_nimrod_middle.yaml`
- `public/assets/maps/spyder_nimrod_top.json`, `public/assets/events/spyder_nimrod_top.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_nimrod_middle`: `zircon_argon`, `zircon_argon:done`, `zircon_argon:yes`
- `spyder_nimrod_middle`, before and after beating: `spyder_nimrod_chromerobo`, `spyder_nimrod_xeon`

## Baselines to capture

- `baseline/map/spyder_nimrod_middle`
- `baseline/map/spyder_nimrod_top`
- `baseline/event/argon-versus-zircon`
- `baseline/battle/spyder_nimrod_xeon`

## Out of scope

- Anything outside the building.

## Decided by the coordinator

2026-12-31: as recommended. The scene after Argon starts when the battle has closed and the last text is read. B at the question is NO. The words after the watched battle go by the winner alone, and by nobody's win in a draw. Xeon fights from every side. No word is changed; a table with milder proposals for the user is in JOURNAL.md. The questions were:

1. **Upstream's game stops with an error after the win over Argon**, every time, and Argon can't be avoided (`baseline/event/argon-versus-zircon`, faults). Recommendation: the scene starts when the battle has closed and Argon's last text was read, then as B2 to B8 of that baseline.
2. **B at Zircon's question** starts the scene again (same place). Recommendation: B counts as NO.
3. **The question has no words**: "NO" and "YES" after "And to remind you of our conversation a while back..." (B2). Recommendation: keep upstream's texts; both answers let the story go on.
4. **Xeon, spoken to from the side, doesn't fight** (`baseline/battle/spyder_nimrod_xeon`, faults). Recommendation: the same fight as by sight.
5. **Nimrod is one long way without healing**: Rebel, Justice, Mace, Zircon, Argon, Xeon, Chrome Robo, Tru, in all 15 monsters of level 16 to 25. From the hole of the top floor on there is no way back, only forward to Tru, or a loss. A loss leads to the last place where the player healed, and those beaten stay beaten, so it is no trap. Recommendation: keep it.
6. **For the user, the theme**: a weapons firm. "We fight wars with humans and tuxemon. Many dead, many more injured." (Argon, can't be avoided), "Those protesters won't know what hit them." (Thatcher, can be avoided), "Machine Gun Fellows" (Mace, can't be avoided). The flashback is 23 pages about war and machines, too long and hard for a first grader; NO skips it. Recommendation: keep upstream's words unless the user objects.

`before and after beating` in the list of states above can't be exported: the Chrome Robo's (9,11) and Xeon's (10,15) become free (`baseline/map/spyder_nimrod_middle` B3). `zircon_argon` changes no tile; `zircon_argon:yes` leaves the map at once.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Argon winning, Zircon winning and a draw each show their lines once.
- [x] Watching the flashback, or refusing it, both let the story go on.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [x] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side. (Run in the review of STORY-0402.)
