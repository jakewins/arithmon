# STORY-0415: phone-contacts

## Description

An event in Timber Town gives CONTACTS APP and two contacts, Mom and Dante. We have neither the app nor `add_contacts`, so the event is left
out. Split from STORY-0265, because no one can have the app before Timber Town.

Covers: action:add_contacts
Depends on: STORY-0265
Touches: src/game/scenes/PhoneScene.ts, src/game/session.ts, src/game/save.ts, scripts/campaign/left-out-events.yaml

## Upstream sources

- tuxemon/states/phone_contacts.py
- tuxemon/relationship.py and mods/relationships.yaml
- tuxemon/event/actions/add_contacts.py
- mods/phone_calls.yaml
- mods/tuxemon/maps/spyder_timber_town.yaml, "Stop! - Scoop"

## What to build

- `add_contacts player,<character>,<kind>,<strength>`: the contacts are saved, in their order.
- The app: each contact with "Relationship Type" and "Strength: 100/100". Confirm offers "Call MOM", which says "Phone keeps ringing but no
  answer!". The strength falls with the steps of the player, by the kind of relationship.
- `Stop! - Scoop` in Timber Town comes back, with the controls locked from its first moment to its last page (decided by the coordinator, see STORY-0297). STORY-0297 has the rest of the town.

## Baselines to capture

- `baseline/ui/phone-contacts`

## Out of scope

- RADIO APP: nothing in the campaign gives it (`baseline/ui/radio` B6).

## Acceptance Criteria

- [x] After the event in Timber Town the phone has CONTACTS APP with Mom and Dante, also after a reload.
- [x] A call to each says what upstream says.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against the baseline above.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
