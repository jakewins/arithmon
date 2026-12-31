# STORY-0304: candy-port-and-inn

## Description

The port with the captain's landing, an inn where a bee sting ends in a monster or medicine, and an empty hill.

Covers: map:spyder_candy_port, map:spyder_candy_inn1, map:spyder_candy_inn2, map:spyder_diamond_hill
Depends on: STORY-0238, STORY-0241, STORY-0244, STORY-0247, STORY-0257, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_candy_port`

- The map came in with STORY-0238. Upstream's is 40x20 with 18 events.
- Doors to: candy_inn1, candy_town, diamond_hill, flower_city, leather_town, paper_town, routec, timber_town.
- Sets: `rivergoto`, `seizedtimber`.
- Reads from elsewhere: `captainreturns`, `seencandy`.

`spyder_candy_inn1`

- The map came in with STORY-0238. Upstream's is 15x16 with 13 events.
- Doors to: candy_inn2, candy_port.

`spyder_candy_inn2`

- The map came in with STORY-0238. Upstream's is 15x16 with 20 events.
- Doors to: candy_inn1.
- Sets: `allergicbee`, `beeevent`, `beereaction`, `likehoney`, `sowhat`.

`spyder_diamond_hill`

- The map came in with STORY-0238. Upstream's is 20x60 with 4 events.
- Doors to: candy_port.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_candy_port.yaml
- maps/spyder_candy_inn1.yaml
- maps/spyder_candy_inn2.yaml
- maps/spyder_diamond_hill.yaml
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_candy_port.json`, `public/assets/events/spyder_candy_port.yaml`
- `public/assets/maps/spyder_candy_inn1.json`, `public/assets/events/spyder_candy_inn1.yaml`
- `public/assets/maps/spyder_candy_inn2.json`, `public/assets/events/spyder_candy_inn2.yaml`
- `public/assets/maps/spyder_diamond_hill.json`, `public/assets/events/spyder_diamond_hill.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_candy_port`: `captainreturns:yes`
- `spyder_candy_inn2`: `beeevent`, `beeevent:start`

## Baselines to capture

- `baseline/map/spyder_candy_port`
- `baseline/map/spyder_candy_inn1`
- `baseline/map/spyder_candy_inn2`
- `baseline/map/spyder_diamond_hill`
- `baseline/event/bee-sting`

## Out of scope

- Boat trips (0290).

## Decided

From the baselines, all as recommended:

- **The bee's present depends on the answer**, as upstream (`baseline/event/bee-sting` B5): medicine, Tumbleworm 15 or Tumblebee 20, once.
- **"Please take this as apology." comes once** (B5 there: twice).
- **Back at the first question ends the talk**, as upstream, and the monk asks again. **Back at the second does nothing.** Upstream goes on there without an answer, and then nothing is ever given (B3 there).
- **The captain gives the list without Candy Port** to a player who wasn't in Candy Town yet (`baseline/map/spyder_candy_port` B7: silence).
- **Diamond Hill is built as it is**, 16 tiles of shore.
- **Open, with the user.** Upstream's words stay until there is an answer. Lyle: "I was arrested and threatened with death on several occasions but I have gotten used to this kind of intimidation."; milder: "I was arrested and threatened several times, but I don't let that stop me." Bob: "But no matter how short my life may be, I will continue to fight to protect the environment."; milder: "But I will never stop protecting the environment." The bribe, the exile, the arrested journalists and the allergy stay.

What a builder should know: nobody fights here and nobody is shut in, on foot or swimming (`baseline/map/spyder_candy_port` B4). The doors at (0,13) to (0,17) and (39,10) to (39,17) lie in water. The inn neither heals nor becomes a place to wake.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] Not allergic, mildly allergic and badly allergic give upstream's three outcomes, once.
- [x] The port's monk and the inn's guests remember the answers.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
