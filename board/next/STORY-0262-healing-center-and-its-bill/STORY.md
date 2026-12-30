# STORY-0262: healing-center-and-its-bill

## Description

The cathedral in Cotton Town heals for money and writes a bill when the player cannot pay. Each unpaid visit adds a tenth of the whole bill; time adds nothing. Half of each prize goes to the bill. A guest takes monsters against the bill, not for cash. Five clinics share these events. Ten of the 13 events on the map are missing, and `spyder_cathedral.yaml` was never copied.

Covers: map:spyder_healing_center, shared:maps/spyder_cathedral.yaml, action:set_bill, action:modify_bill, condition:bill_is, condition:bill_exists, action:set_monster_health, action:set_monster_status
Depends on: STORY-0237, STORY-0239, STORY-0240, STORY-0241, STORY-0248, STORY-0260, STORY-0261, STORY-0400
Touches: src/game/event/actions/setBill.ts, src/game/event/actions/modifyBill.ts, src/game/event/actions/setMonsterHealth.ts, src/game/event/actions/setMonsterStatus.ts, src/game/session.ts

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_healing_center`

- The tiles are upstream's. Of 13 events, 2 match, 1 differ and 10 are missing. 1 of ours are not upstream's.
- Events to fix: Create Ada, Create NPC1, Create NPC2, Create NPC3, Create NPC4, Create Nurse, Talk Ada, Talk NPC1, Talk NPC2, Talk NPC3, Talk NPC4.
- Doors to: cotton_town.
- Sets: `bumpintomom`.
- Reads from elsewhere: `kernelquest`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_healing_center.tmx
- maps/spyder_healing_center.yaml
- maps/spyder_cathedral.yaml
- maps/spyder.yaml (Cathedral, Cathedral Bill)
- tuxemon/event/actions/set_bill.py
- tuxemon/event/actions/set_monster_health.py
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_healing_center.json`, `public/assets/events/spyder_healing_center.yaml`
- `src/game/event/actions/setBill.ts`
- `src/game/event/actions/modifyBill.ts`
- `src/game/event/actions/setMonsterHealth.ts`
- `src/game/event/actions/setMonsterStatus.ts`
- `src/game/session.ts`

## What to build

- Bills, kept in the save with amount, interest and share. Upstream has no limit and no interest over time. It forgets the share when a save is loaded; that fault stays out (`baseline/event/hospital-bill`).
- `set_monster_health` and `set_monster_status` heal the named monster. Without a name they heal the player's party.

- The nurse charges as upstream. Upstream's faults with her stay out: her events double at each visit, and a second visit without enough money locks the game (`baseline/event/whiteout`). The player can always leave healed.

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_healing_center`: `kernelquest:yes`

## Baselines to capture

- `baseline/map/spyder_healing_center`
- `baseline/event/heal-at-the-cathedral`
- `baseline/event/hospital-bill`
- `baseline/event/sell-a-monster`

## Out of scope

- The clinics in other towns.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Heal with enough money, with too little, and with a bill already open. Each matches upstream's price and words.
- [ ] Selling a monster lowers the bill by upstream's price and cannot sell the last one (upstream can, by mistake: `baseline/event/sell-a-monster`).
- [ ] Being beaten far from town ends at the last clinic used.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
