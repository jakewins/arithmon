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

## Doors in the water

STORY-0307 shut the doors in the water that lead here. When this story is built, take `spyder_routec` out of `SHUT_BY_WATER` in `src/game/world/water.ts`, and swim through each of them both ways.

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

## Decisions needed from the coordinator

From the baselines.

1. **More can't be avoided between Paper Town and the rest of the sea** (`baseline/map/spyder_routec` B5): five monsters, level 19 to 26. The surfboard comes after Arachne's level 35, so that is easier than what the child has beaten. Recommendation: keep.
2. **No music of its own** (B1 there), so the battle music stays after a fight. Recommendation: the same answer as for the tunnel and Route 6.
3. **Nigel after the cure lets everybody pass**, and the cave's wild monsters come at once (`baseline/npc/spyder_searoutec_nigel` B4). Recommendation: keep; the cave belongs to STORY-0310, and its door stays shut until that is built.
4. **For the user, words**: River's "Manosting was wrapped around me ... I couldn't swim ... My last hope" (can be avoided) is the most serious, and it ends well. "Hey, did you do something in the water?" (Beech) is a joke about peeing. Recommendation: keep all.

What a builder should know: nobody is shut in, before the cure or after it (`baseline/map/spyder_routec` B4). Who swims from Candy Town or Candy Port to Route 1 or Dryad's Grove needs no fight. All doors but the cave's lie in water and need STORY-0307. A loss leads to the last place stored, in the player's own look (`baseline/mechanic/surfing` B15). The wild monsters, level 22 to 26 by day and 25 to 29 at night, are in `baseline/mechanic/surfing`.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Nigel refuses entry before `hospitalcure:yes` and fights after it.
- [ ] All edges to six maps line up, so nobody lands on a rock.
- [ ] Wild sea monsters appear at upstream's rate.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
