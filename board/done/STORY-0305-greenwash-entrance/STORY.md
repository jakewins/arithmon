# STORY-0305: greenwash-entrance

## Description

Enter by the greenhouse, past six trainers and thin hedges, then five more on the first floor and Looten, who holds the aardant.

Covers: map:spyder_greenwash_greenhouse, map:spyder_greenwash
Depends on: STORY-0238, STORY-0240, STORY-0241, STORY-0242, STORY-0245, STORY-0249, STORY-0257, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_greenwash_greenhouse`

- Our map is a placeholder: 936 tiles differ from upstream's 32x16 map, and 0 of 41 events match. STORY-0238 replaces it.
- Doors to: candy_town, greenwash.
- Trainers: `spyder_greenwash_gregor` (sclairus:22 cateye:22); `spyder_greenwash_alex` (shybulb:25); `spyder_greenwash_hunt` (cateye:25 propellercat:25 cateye:25 propellercat:25); `spyder_greenwash_lewis` (pharfan:24 pharfan:24); `spyder_greenwash_louis` (cateye:24); `spyder_greenwash_gluck` (narcileaf:25 narcileaf:25).
- Wild monsters from: `db/encounter/spyder_greenwash.yaml`.

`spyder_greenwash`

- Our map is a placeholder: 687 tiles differ from upstream's 16x32 map, and 0 of 24 events match. STORY-0238 replaces it.
- Doors to: candy_town, greenwash_greenhouse, greenwash_level2.
- Trainers: `spyder_greenwash_looten` (bearloch:30 rocktot:30 foxko:30 agnsher:30); `spyder_greenwash_chip` (av8r:22 criniotherme:22 tikorch:22); `spyder_greenwash_clarence` (pigabyte:25 cochini:23); `spyder_greenwash_broer` (coleorus:26); `spyder_greenwash_lewie` (agnite:26); `spyder_greenwash_morehouse` (eyenemy:20 eyesore:20).

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_greenwash_greenhouse.tmx
- maps/spyder_greenwash.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_greenwash_greenhouse.json`, `public/assets/events/spyder_greenwash_greenhouse.yaml`
- `public/assets/maps/spyder_greenwash.json`, `public/assets/events/spyder_greenwash.yaml`

## Variable states to check for walkability

No variable opens or closes a path here. The default state is enough.

## Baselines to capture

- `baseline/map/spyder_greenwash_greenhouse`
- `baseline/map/spyder_greenwash`
- `baseline/battle/spyder_greenwash_looten`

## Out of scope

- The floors above.

## Decided

By the coordinator, from the baselines.

1. **The front door** (`baseline/map/spyder_greenwash` B5) opens from inside with the win over Looten: `is battle_outcome player,won,spyder_greenwash_looten` in place of upstream's `not`.
2. **The aardant** (`baseline/battle/spyder_greenwash_looten` B5) comes only with the win. Our engine ends an event at a lost battle (`board/campaign/after-a-loss.md`).
3. **No battle without a background** (B6): can't happen in ours, `session.environment` always has a value.
4. **Music**: upstream's maps ask for none, so the battle's goes on after a battle. Ours play Candy Town's tune, `music_town_theme`, as the tunnel and Scoop's roof do with theirs.

Open, for the user. Upstream's words stay until then:

| Key                        | Speaker | Avoidable | Now                                                                         | Milder proposal                                                              |
| -------------------------- | ------- | --------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `spyder_greenwash_looten3` | Looten  | no        | "Not exactly the ultimate killing machine Omnichannel wanted us to create." | "Not exactly the ultimate fighting machine Omnichannel wanted us to create." |

What a builder should know:

- **Fights that can't be avoided**: Louis (Cateye 24) and Hunt (Cateye 25, Propellercat 25), or in place of Hunt both Gluck (Narcileaf 25) and Lewis (Pharfan 24) in the greenhouse; Lewie (Agnite 26) and Broer (Coleorus 26) on the ground floor; on the floor above Dippel, Dempsey and Heidenstam (STORY-0306); then Looten, four of 30, who is needed for the hospital.
- **The way to Looten** is up the stairs, through the second floor and down a hole. So this story alone can't be played to its end without 0306.
- **One way**: (9,29) moves the player right, out of the hall. Who leaves the hall without a win has to go up and fall again. The trainers stay beaten.
- **A loss** wakes the player at the place stored last, in Candy Town the clinic (6,7).
- **Nothing can be missed for good.** Broer's potion comes with the win.
- **Backgrounds**: neither map sets one, so battles have grass, or what the map before had.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above. (The hall differs at the front door, (5..7,31), as decided, so the check exits 1 there.)
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] The front door is shut until Looten is beaten, then opens both ways and its guard is gone.
- [x] Looten gives the aardant once, with the win, not after a loss. After the win the player can leave by the front door.
- [x] The thin walls in the greenhouse hold.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [x] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
