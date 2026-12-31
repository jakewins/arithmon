# STORY-0300: scoop-upper-floors

## Description

Three trainers, a security tape of Arachne's theft, then the laboratory: six runaway animals, a landrace that blocks the way, Weaver and Arachne.

Covers: map:spyder_scoop3, map:spyder_scoop4
Depends on: STORY-0244, STORY-0247, STORY-0273, STORY-0277, STORY-0298, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_scoop3`

- We do not have this map. Upstream's is 12x12 with 15 events.
- Doors to: scoop2, scoop4.
- Trainers: `spyder_scoop_alyssa` (possessun:40); `spyder_scoop_taggart` (elofly:30 elowind:35 lapinou:30); `spyder_scoop_donald` (birdling:35 pigabyte:35 zunna:35); `spyder_scoop_arachne` (cardiwing:35 spighter:35 abesnaki:35); `spyder_scoop_reese` (rockat:35).
- Sets: `cctv_scoop`.
- Cutscenes: Watch.

`spyder_scoop4`

- We do not have this map. Upstream's is 12x22 with 31 events.
- Doors to: scoop3, timber_town.
- Trainers: `spyder_scoop_orba` (abesnaki:30 spighter:30); `spyder_scoop_arachne` (cardiwing:35 spighter:35 abesnaki:35); `spyder_scoop_weaver` (cardiling:30 spighter:30).
- Sets: `scoopcochinia`, `scoopcochinib`, `scoopcochinic`, `scooplandrace`, `scooplapinoua`, `scooplapinoub`, `scooplapinouc`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_scoop3.tmx
- maps/spyder_scoop4.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_scoop3.json`, `public/assets/events/spyder_scoop3.yaml` (after STORY-0238)
- `public/assets/maps/spyder_scoop4.json`, `public/assets/events/spyder_scoop4.yaml` (after STORY-0238)

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_scoop3`: `cctv_scoop:yes`
- `spyder_scoop4`: `scoopcochinia:yes`, `scoopcochinib:yes`, `scoopcochinic:yes`, `scooplandrace:yes`, `scooplapinoua:yes`, `scooplapinoub:yes`, `scooplapinouc:yes`
- `spyder_scoop4`, before and after beating: `spyder_scoop_orba`

## Found in STORY-0273

- `Create LapinouB` makes the second Lapinou at (2,4), on the tile of the first, though its event lies at (10,16). Both then wander.
  If the player talks to them while they share a tile, one battle sometimes takes both away and sometimes one. Upstream was not played
  there. Decide if ours starts at (10,16).
- The battles with the six animals and Landrace are built and were played to each end: won, caught, ran, lost.

## Baselines to capture

- `baseline/map/spyder_scoop3`
- `baseline/map/spyder_scoop4`
- `baseline/event/scoop-security-tape`
- `baseline/battle/spyder_scoop_arachne`
- `baseline/event/runaway-animals`

## Out of scope

- The surfboard (0307).

## Decided

- **Arachne and Weaver stay until Arachne is beaten**, and the scene of them leaving comes only then (`baseline/event/runaway-animals` B7 to B9). Upstream ends with an error if the landrace is fought first, and the surfboard would be lost. No fight is added or dropped. This differs from upstream on purpose.
- **Donald** stops beside the player, as `scripts/campaign/left-out-events.yaml` has it (`baseline/map/spyder_scoop3` B9).

## Also decided by the coordinator: 1 to 6 as recommended

From the baselines.

1. **The landrace first, and what then?** With the decision above the landrace is gone, and Weaver and Arachne still stand there. Their scene must come at some time. Recommendation: right after Arachne's battle if the landrace is gone already, and else after the landrace, with the same words. "Thanks for getting rid of that brute" fits both.
2. **An animal is gone after a loss or a flight** (B3, B4), so it can't be caught any more. Recommendation: keep, as upstream; none is needed for the story, and a Lapinou or Cochini can be had elsewhere if the story of the wild monsters says so (not checked).
3. **LapinouB** starts on LapinouA's tile (B6). Recommendation: start it at (10,16), where its event lies.
4. **The top floor has no music** (`baseline/map/spyder_scoop4` B1), so the battle music stays on after a fight. Recommendation: `music_omnichannel`, as on the floors below.
5. **The tape** takes about a minute, with a battle in which nothing can be done (`baseline/event/scoop-security-tape` B4), and can't be stopped. It is free to watch. Recommendation: build it as it is; if `start_battle` between two characters is much work, leave the battle out and show the pages, and say so here.
6. **For the user, words**: sick and "infected" monsters in quarantine, "manacles", "keep the tuxemon locked up tight", "I don't really care about your little tuxemon problem", "coughing tuxemon", "villainous scheme", "crime doesn't pay". No death, no drink, no swearing. Milder, if wanted: "manacles" becomes "a cage" as in STORY-0298. Recommendation: keep.

What a builder should know, and what follows from the place to wake: a weak party that loses on floor 3 or above wakes in the office with full HP, because the office isn't a clinic, and the side door leads to Timber Town without a fight (`baseline/event/leaving-scoop` B6, played with real keys). Beyond Donald's belt there is no way down on foot, only on or by a loss. Alyssa, Taggart, Donald, Weaver and Arachne can't be avoided; Orba, the six animals and the landrace can.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] On the tape Arachne fights Reese, and the player is hidden during it and visible after.
- [x] Each animal can be fought once, whether caught, beaten or fled from.
- [x] Beating Arachne opens Mom's surfboard scene.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [x] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
