# STORY-0281: plague-and-quarantine

## Description

The campaign's main plot is an illness, spyderbite. Monsters catch it in the Wayfarer Inn, enforcers take them away in Candy Town, and the player finds the cure. Every part of it is a stub or absent.

Covers: mechanic:plague, action:char_plague, action:quarantine, condition:party_infected, condition:char_healed
Depends on: STORY-0239, STORY-0248
Touches: src/game/model/Monster.ts, src/game/session.ts, src/game/save.ts, src/game/event/actions/stubs.ts

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- mods/plagues.yaml
- tuxemon/event/actions/char_plague.py
- tuxemon/event/actions/quarantine.py
- tuxemon/event/conditions/party_infected.py
- tuxemon/event/conditions/char_healed.py
- maps/spyder.yaml (quarantine kennel)

## Our files

- `src/game/model/Monster.ts`
- `src/game/session.ts`
- `src/game/save.ts`
- `src/game/event/actions/stubs.ts`

## What to build

- Monsters that are infected, cured and safe, or healthy. It spreads only in battle, 1 in 8 for each attack, never by contact (`baseline/mechanic/plague`).
- `quarantine` moves infected monsters to a hidden box and back, some or all.
- `The cure!` in `spyder_candy_hospital3` sets `hospitalcure:yes` before its battle and inoculates the party after it. Our engine ends the
  event of a lost battle (`src/game/event/lostBattle.ts`), so a loss would lose the cure for good. Upstream gives it.

## Baselines to capture

- `baseline/mechanic/plague`
- `baseline/mechanic/quarantine`

## Out of scope

- The scenes in Candy Town and the hospital.

## Acceptance Criteria

- [ ] Fight an infected trainer often enough with fixed dice and catch it as upstream's rule says.
- [ ] Quarantine with some, all and none infected. No monster is ever lost, also after a reload.
- [ ] A monster that had the cure cannot catch it.
- [ ] A player with a fully infected party who never opened a PC gets the Nudiflot in the café and can go on. Upstream locks the game for good there (`baseline/mechanic/quarantine`, faults).
- [ ] A player whose whole party is taken can always go on, also in a save made in between.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.

## Decided by the coordinator

- **The café treats a missing shelter as an empty one.** This differs from upstream on purpose: there the game freezes for good.
- **The illness is not shown on the monster's page**, nor anywhere else outside the texts of a battle and of the PC, as upstream.
