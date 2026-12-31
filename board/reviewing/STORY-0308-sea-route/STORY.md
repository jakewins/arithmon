# STORY-0308: sea-route

## Description

Open water between Paper Town and Candy Town, with twelve trainers and the island of the dragon's cave.

Covers: map:spyder_routec
Depends on: STORY-0238, STORY-0240, STORY-0241, STORY-0242, STORY-0243, STORY-0249, STORY-0307, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_routec`

- The map came in with STORY-0238. Upstream's is 40x40 with 58 events.
- Doors to: candy_port, candy_town, dragonscave, dryadsgrove, paper_town, route1.
- Trainers: `spyder_searoutec_river` (manosting:24); `spyder_searoutec_wade` (picc:20 picc:20 picc:20 picc:20 picc:20 picc:20); `spyder_searoutec_gil` (nudiflot_female:22 nudiflot_female:22 nudimind:24 nudiflot_female:22 nudiflot_female:22 nudimind:24); `spyder_searoutec_leek` (nudikill:27); `spyder_searoutec_beech` (nostray:26); `spyder_searoutec_rutherford` (incandesfin:26 incandesfin:26); `spyder_searoutec_carstair` (axolightl:24); `spyder_searoutec_sandy` (sharpfin:22 sharpfin:22 bigfin:22 sharpfin:22 sharpfin:22 bigfin:22); `spyder_searoutec_more` (picc:26 incandesfin:25 nudimind:24 nudikill:23 bigfin:19 picc:26 incandesfin:25 nudimind:24 nudikill:23 bigfin:19); `spyder_searoutec_nigel` (agnigon:36); `spyder_searoutec_stafford` (medushock:22); `spyder_searoutec_maurice` (brewdin:22 fancair:22).
- Reads from elsewhere: `hospitalcure`.

## Doors

The doors to Paper Town, Route 1 and Dryad's Grove are open. Those to Candy Town (STORY-0303) and Candy Port (STORY-0304) stay shut, from both sides, and so does the Dragon's Cave (STORY-0310). Each says "This way is not open yet." and the player goes one step back.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_routec.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_routec.json`, `public/assets/events/spyder_routec.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_routec`: `hospitalcure:yes`

## Baselines to capture

- `baseline/map/spyder_routec`
- `baseline/battle/spyder_searoutec_more`
- `baseline/npc/spyder_searoutec_nigel`

## Out of scope

- The cave.

## Decisions

By the coordinator.

1. More stays in the way between Paper Town and the rest of the sea, as upstream.
2. The route gets a tune, as the tunnel does: `music_mystic_island` (Yubatake, CC BY 4.0), that of the grove next door.
3. Nigel lets everybody pass after the cure. The cave's door stays shut, with words, until STORY-0310.
4. The words stay as they are.

What a builder should know: nobody is shut in, before the cure or after it (`baseline/map/spyder_routec` B4). Who swims from Candy Town or Candy Port to Route 1 or Dryad's Grove needs no fight. All doors but the cave's lie in water and need STORY-0307. A loss leads to the last place stored, in the player's own look (`baseline/mechanic/surfing` B15). The wild monsters, level 22 to 26 by day and 25 to 29 at night, are in `baseline/mechanic/surfing`.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Nigel refuses entry before `hospitalcure:yes` and fights after it.
- [x] All edges to six maps line up, so nobody lands on a rock.
- [x] Wild sea monsters appear at upstream's rate.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [x] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
