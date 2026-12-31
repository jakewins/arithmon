# STORY-0306: greenwash-laboratory

## Description

Five trainers, a scientist who revives fossils, holes in the floor, and three flashbacks played on the top floor.

Covers: map:spyder_greenwash_level2, map:spyder_greenwash_level3
Depends on: STORY-0244, STORY-0247, STORY-0257, STORY-0275, STORY-0305, STORY-0400
Touches: none

## Known differences

Our `spyder_greenwash_level2.yaml` lacks Talk Fossilisator Shammer, Talk Fossilisator Both, Talk Got Shammer and Talk Got Both.

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_greenwash_level2`

- Our map is a placeholder: 768 tiles differ from upstream's 16x32 map, and 0 of 39 events match. STORY-0238 replaces it.
- Doors to: greenwash, greenwash_level3.
- Trainers: `spyder_greenwash_aissa` (cateye:22); `spyder_greenwash_dippel` (criniotherme:22 tikorch:22); `spyder_greenwash_moreau` (sclairus:26); `spyder_greenwash_dempsey` (masknake:25); `spyder_greenwash_heidenstam` (foofle:10).
- Sets: `both_fossils`, `dempsey_flashback`, `got_both_fossils`, `got_rhincus`, `got_shammer`, `intro_fossilisator`, `rhincus_choice`, `shammer_choice`, `unveildefossilator`.

`spyder_greenwash_level3`

- Our map is a placeholder: 337 tiles differ from upstream's 16x14 map, and 0 of 9 events match. STORY-0238 replaces it.
- Doors to: candy_cafe, greenwash_level2.
- Sets: `dempsey_flashback`, `flashback`, `incident_greenwash`, `unveildefossilator`.
- Cutscenes: FlashBack Incident, Flashback Dempsey, Flashback Fossilator.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_greenwash_level2.tmx
- maps/spyder_greenwash_level3.yaml
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_greenwash_level2.json`, `public/assets/events/spyder_greenwash_level2.yaml`
- `public/assets/maps/spyder_greenwash_level3.json`, `public/assets/events/spyder_greenwash_level3.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_greenwash_level2`: `unveildefossilator:yes`
- `spyder_greenwash_level3`: `incident_greenwash:yes`, `unveildefossilator:yes`

## Baselines to capture

- `baseline/map/spyder_greenwash_level2`
- `baseline/map/spyder_greenwash_level3`
- `baseline/event/revive-fossils`
- `baseline/event/greenwash-flashbacks`

## Out of scope

- The mission's screen (0275).

## Decided

- **The Achievement Maniac's mission can't be finished** (`baseline/event/revive-fossils` B5 to B7; asked for by the coordinator). It wants `got_both_fossils` and `got_shammer`, there is one Shammer Fossil, and each of the two uses it up. Played in every order. The change, in `spyder_greenwash_level2.yaml` only:
  - "Talk Got Both" also sets `got_rhincus:yes` and `got_shammer:yes`, next to `got_both_fossils:yes`.
  - One new event without a tile, "Both Fossils Revived": `is variable_set got_rhincus:yes`, `is variable_set got_shammer:yes`, `not variable_set got_both_fossils:yes` → `set_variable got_both_fossils:yes`, `set_mission player`.

  Then all three orders end with the same three marks, each monster comes once, no text changes, and a save in which the Rhincus was revived alone is repaired by reviving the Shammer. `src/game/mission.ts` stays as it is.

**For STORY-0303, Candy Town** (the mission's third wish, `catgirl_candy_hastraded:yes`, is Joanie's trade): a player who brings both monsters must be able to trade as well. Upstream's Joanie does nothing after YES then (`baseline/event/candy-trades` B8), and Back at the party counts as a trade (B10); both are decided there already. To prove by play: with a Rhincus, with a Shammer, and with both, before and after Selby's other fossil, a trade sets `catgirl_candy_hastraded:yes`, and the mission reaches 100% once all three marks are there.

By the coordinator, from the baselines:

- **Selby's flashback** (`baseline/event/greenwash-flashbacks` B4): `camera_position 10,10` at its start and `camera_position` without a value before the way back, as Dempsey's.
- **The soldier in Candy Town's cafe asks again after a NO** (B6). That is in `spyder_candy_cafe.yaml`, so STORY-0303 does it.
- **Music**: Candy Town's tune, as in STORY-0305.

Open, for the user, the most serious words in Greenwash. All of the flashbacks and the note can be avoided. Upstream's words stay until then:

| Key                            | Speaker        | Avoidable | Now                                                                                                                                  | Milder proposal                                                                                                             |
| ------------------------------ | -------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `spyder_greenwash_aissa2`      | Aissa          | yes       | "We're all going to die!"                                                                                                            | "We're all in big trouble!"                                                                                                 |
| `spyder_dempsey_flashback4`    | Looten         | yes       | "Ethics? In the grand scheme of things, a few casualties are a small price to pay for scientific advancement."                       | "Ethics? In the grand scheme of things, a little trouble is a small price to pay for scientific advancement."               |
| `spyder_dempsey_flashback5`    | Dempsey        | yes       | "I don't agree. We're playing God here. We're meddling with nature in ways we don't fully understand."                               | "I don't agree. We're meddling with nature in ways we don't fully understand."                                              |
| `spyder_experiment_flashback7` | Looten         | yes       | "Oh God... what have we done? This is... this is not what we intended."                                                              | "Oh no... what have we done? This is... this is not what we intended."                                                      |
| `spyder_greenwash_note1`       | Dempsey's note | yes       | "Fusion experiment risks: unstable creatures, environmental damage, human casualties. Must convince Looten to shut down experiment." | "Fusion experiment risks: unstable creatures, damage to nature, people hurt. Must convince Looten to shut down experiment." |

What a builder should know:

- **Fights that can't be avoided** on the way to the hole, and so to Looten: Dippel (Criniotherme 22, Tikorch 22), Dempsey (Masknake 25), Heidenstam (Foofle 10). To Selby only Dippel.
- **One way**: the hole. Whoever falls lands in the hall and gets out over (9,29) (`baseline/map/spyder_greenwash` B4). Row 27 has to trigger, the rows below it must not be walked on.
- **The flashbacks** have to bring back a player who is visible, unlocked, and on the tile where it started. Test a scene twice in a row. Heidenstam, Dempsey, Moreau and Looten are made for the scene on the top floor, while their namesakes stand on the floors below.
- **A loss** wakes the player at the place stored last.
- **Missable for good**: the soldier's tale (point 2), nothing else.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Revive one fossil, the other, and both at once. Items and monsters add up each time. After both, in any order, `got_rhincus`, `got_shammer` and `got_both_fossils` are `yes`, and with Joanie's trade the Achievement Maniac's mission is done.
- [x] All three flashbacks return the player to where they started, visible, the one from Candy Cafe too.
- [x] Falling through each hole lands on upstream's tile.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [x] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
