# STORY-0301: tunnel

## Description

A long tunnel with a lower level: six trainers, a nurse and two fossils. Both maps came in with STORY-0238.

Covers: map:spyder_tunnel, map:spyder_tunnel_below
Depends on: STORY-0238, STORY-0240, STORY-0241, STORY-0242, STORY-0243, STORY-0249, STORY-0257, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_tunnel`

- We do not have this map. Upstream's is 20x40 with 26 events.
- Doors to: route6, routee, timber_town, tunnel_below.
- Trainers: `spyder_tunnelb_iris` (tourbidi:18 tourbidi:18 tourbidi:18); `spyder_tunnelb_greta` (foofle:16 foofle:16 foofle:16 foofle:16 foofle:16 foofle:16 foofle:16 foofle:16 foofle:16 foofle:16 foofle:16 foofle:16); `spyder_tunnelb_tommy` (zunna:22).

`spyder_tunnel_below`

- We do not have this map. Upstream's is 20x40 with 18 events.
- Doors to: tunnel.
- Trainers: `spyder_tunnelb_meitner` (masknake:22); `spyder_tunnelb_lute` (noctula:16 noctalo:18 pipis:16 strella:20); `spyder_tunnelb_beryll` (rockat:20 ignibus:20 grintot:20).
- Wild monsters from: `db/encounter/spyder_routeb.yaml`.
- Sets: `tunnelb_rhincus`, `tunnelb_shammer`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_tunnel.tmx
- maps/spyder_tunnel_below.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_tunnel.json`, `public/assets/events/spyder_tunnel.yaml` (after STORY-0238)
- `public/assets/maps/spyder_tunnel_below.json`, `public/assets/events/spyder_tunnel_below.yaml` (after STORY-0238)

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_tunnel_below`: `tunnelb_rhincus:yes`, `tunnelb_shammer:yes`

## Baselines to capture

- `baseline/map/spyder_tunnel`
- `baseline/map/spyder_tunnel_below`
- `baseline/battle/spyder_tunnelb_greta`
- `baseline/event/fossils`

## Out of scope

- Reviving the fossils (0306).

## Decisions

The coordinator, 2026-12-31: all as recommended here.

1. **Day and night are swapped** in the tunnel's battle backgrounds (`baseline/map/spyder_tunnel` B10). Recommendation: put them right, `grass` by day.
2. **No music of its own** in the tunnel and the caves, so the battle music stays on after each fight (`baseline/map/spyder_tunnel_below` B12). Recommendation: give both the town's `music_18_nighttide_waltz`, which upstream plays here for a player who comes from the town.
3. **Wild monsters in the caves come every 9 steps, at level 20 to 30** (B11 there), above the trainers' 16 to 22. The way through is about 70 steps. Recommendation: keep, as upstream; the party has just beaten level 35 in Scoop, or can turn back at any point.
4. **The nurse** heals but is no place to wake (`baseline/map/spyder_tunnel` B7). Recommendation: keep.
5. **For the user, words**: nothing serious. "Just give it a poke" and "I think you poked it too hard" (Meitner, can't be avoided on foot) are the roughest. Recommendation: keep.

What a builder should know: nobody can be shut in here, on foot or swimming (`baseline/map/spyder_tunnel` B6). On foot Meitner and Greta can't be avoided, and each door works. The doors at (19,3), (19,4), (19,29) and (19,30) lie in water and need STORY-0307; Route E is there already, Route 6 comes with STORY-0302. Nothing can be missed for good.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] All three ladders lead to the right place in both directions.
- [x] Both fossils can be picked up once.
- [x] The thin walls in the lower level hold.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [x] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
