# STORY-0287: flower-petshop

## Description

The keeper gives a vivipere and wants to see what it morphs into. It has seven forms, each with its own event, but only Vivicinder's can happen (`baseline/event/vivipere-gift`). The counter sells monsters.

Covers: map:spyder_flower_petshop
Depends on: STORY-0238, STORY-0241, STORY-0258, STORY-0264, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_flower_petshop`

- Our map is a placeholder: 174 tiles differ from upstream's 14x9 map, and 0 of 16 events match. STORY-0238 replaces it.
- Doors to: flower_city.
- Shops: `spyder_flower_petshop`.
- Sets: `check_vivipere_morph`, `flower_talkedpetshop`, `shows_vivicinder`, `shows_vividactil`, `shows_viviphyta`, `shows_vivisource`, `shows_viviteel`, `shows_vivitrans`, `shows_vivitron`.
- Reads from elsewhere: `check_vividactil_morph`, `check_viviphyta_morph`, `check_vivisource_morph`, `check_viviteel_morph`, `check_vivitrans_morph`, `check_vivitron_morph`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_flower_petshop.yaml
- db/monster/vivipere.yaml
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_flower_petshop.json`, `public/assets/events/spyder_flower_petshop.yaml`

## What to build

- Upstream sets `check_vivipere_morph` and then reads `check_vividactil_morph` and five others that nothing sets. Record in the baseline what the player sees and match it. Do not repair upstream's story.

## Variable states to check for walkability

No variable opens or closes a path here. The default state is enough.

## Baselines to capture

- `baseline/map/spyder_flower_petshop`
- `baseline/event/vivipere-gift`
- `baseline/ui/monster-shop`

## Out of scope

- Other pets.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] The gift is given once.
- [ ] Showing each form gives what upstream gives, bugs and all: a second Vivipere for Vivicinder, nothing for the six others.
- [ ] With a full party the Vivipere goes to the box.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.

## Decided by the coordinator

These stay as upstream (`baseline/event/vivipere-gift`):

- The six forms other than Vivicinder get nothing.
- With a full party a Vivipere goes to the box.
