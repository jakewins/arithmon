# STORY-0277: battles-between-characters

## Description

In the gym, Chad and Brad fight each other, and at Nimrod Argon fights Zircon. The player watches. `start_battle` here is always the player against one character.

Covers: action:start_battle, action:get_party_monster
Depends on: STORY-0237, STORY-0249
Touches: src/game/event/actions/startBattle.ts, src/game/scenes/CombatScene.ts, src/game/event/actions/getPartyMonster.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- tuxemon/event/actions/start_battle.py
- tuxemon/event/actions/get_party_monsters.py
- tuxemon/combat

## Our files

- `src/game/event/actions/startBattle.ts`
- `src/game/scenes/CombatScene.ts`
- `src/game/event/actions/getPartyMonster.ts`

## What to build

- Two characters, both played by the computer, no math problems and no menu.
- `battle_last_winner` is set after a battle between two characters. Upstream does not set `battle_last_result` then
  (`baseline/event/chad-versus-brad`, B8).
- `get_party_monster` stores the party's ids as `iid_slot_0` and up (done), and `add_tech` takes them (done in STORY-0238). `set_monster_health iid_slot_0` in the gym still ignores the name and heals the player's party.

## Baselines to capture

- `baseline/battle/character-versus-character`

## Out of scope

- The gym and Nimrod themselves.

## Acceptance Criteria

- [x] A battle between two characters ends by itself, and the winner's name is in `battle_last_winner`.
- [x] A draw ends the battle without a winner, both fighters are healed, and the event goes on. Upstream stops the whole
      game (`baseline/battle/character-versus-character`, faults).
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.

## Decided by the coordinator

- **After a draw the game goes on**: there is no winner, the event continues, and both fighters are healed as after any such fight.
  (`baseline/battle/character-versus-character`, faults)
- **A missing or fainted fighter still means no battle**, and the event goes on, as upstream.
