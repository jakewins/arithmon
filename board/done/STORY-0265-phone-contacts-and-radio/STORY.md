# STORY-0265: phone-contacts-and-radio

## Description

Mom's phone has apps for the map, banking, contacts and the Tuxepedia. Towns are marked as seen with `add_tracker`. Two radios play stations. None of this exists.

Covers: screen:phone, action:add_tracker, condition:tracker, action:tune_radio
Depends on: STORY-0243, STORY-0250, STORY-0257
Touches: src/game/scenes/PauseMenuScene.ts, src/game/scenes/PhoneScene.ts, src/game/session.ts, src/game/event/actions/stubs.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- tuxemon/states/phone.py and phone\_\*.py
- mods/tuxemon/db
- mods/nu_phone_map.yaml
- mods/phone_calls.yaml
- mods/radio_data.yaml
- tuxemon/event/actions/add_tracker.py

## Our files

- `src/game/scenes/PauseMenuScene.ts`
- `src/game/scenes/PhoneScene.ts` (new)
- `src/game/session.ts`
- `src/game/event/actions/stubs.ts`

## What to build

- The phone appears in the pause menu with `nu_phone`, and each app with its item.
- The map app shows the places seen.
- Mom's scene in Cotton Town (`Nu Phone Mom`) has no `add_tracker` yet. Upstream marks Cotton Town and Paper Town there. Add both, and for a
  save that met Mom before this story, mark them when `nu_phone` is in the bag. Do not go by `spokenmomcotton`: it stays unset for a player
  who walks off while Mom leaves (`baseline/event/mom-and-the-phone` B9).
- Radio stations by frequency, as text and sound.
- The radio in `spyder_leather_house1` plays `spyder_leatherhouse1_radio` in the afternoon, where upstream has only static (decided in STORY-0274; `baseline/map/spyder_leather_house1` B7).
- `Seen Leather` in `spyder_leather_town` comes back (left-out-events.yaml; `baseline/map/spyder_leather_town` B4). A save made in the town before must get the mark too: the event runs only at (38,32) and (38,33).
- Upstream has no sounds for the stations, so they are only text.
- The bank app. The contacts are in STORY-0415.

## Baselines to capture

- `baseline/ui/phone`
- `baseline/ui/phone-map`
- `baseline/ui/phone-banking`
- `baseline/ui/radio`

## Out of scope

- Calls and money transfers which no campaign event uses.

## Acceptance Criteria

- [x] With only the phone, no app shows. Bank and map show with their items.
- [x] The town map marks Cotton Town after the visit, also after a reload.
- [x] A save that got the phone before this story shows Cotton Town and Paper Town too.
- [x] The bedroom radio in the rival's house plays 94.7 as upstream does.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
