# STORY-0309: candy-hospital

## Description

Two lifts, ten trainers, scientists who free quarantined monsters, a screen that keeps people out, and the cure. Billie's seventh fight follows.

Covers: map:spyder_candy_center, map:spyder_candy_hospital1, map:spyder_candy_hospital2, map:spyder_candy_hospital3
Depends on: STORY-0238, STORY-0241, STORY-0242, STORY-0243, STORY-0244, STORY-0249, STORY-0262, STORY-0281, STORY-0305, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_candy_center`

- Our map is a placeholder: 326 tiles differ from upstream's 20x11 map, and 0 of 7 events match. STORY-0238 replaces it.
- Doors to: candy_hospital1, candy_hospital2, candy_town.
- Sets: `choice_floor`.

`spyder_candy_hospital1`

- Our map is a placeholder: 529 tiles differ from upstream's 20x20 map, and 0 of 36 events match. STORY-0238 replaces it.
- Doors to: candy_center, candy_hospital2.
- Trainers: `spyder_hospital1_aurora` (exclawvate:40); `spyder_hospital1_eleni` (boltnu:30 taupypus:30 snaki:30 galnec:30); `spyder_hospital1_felu` (anu:30 galnec:30); `spyder_hospital1_fring` (anu:30 selket:30 anu:30 selket:30); `spyder_hospital1_walt` (anu:34 taupypus:27 anu:34 taupypus:27); `spyder_hospital1_liane` (boltnu:36 snaki:36).
- Sets: `choice_floor`, `quarantine_garvan`.

`spyder_candy_hospital2`

- Our map is a placeholder: 553 tiles differ from upstream's 20x20 map, and 0 of 32 events match. STORY-0238 replaces it.
- Doors to: candy_center, candy_hospital1, candy_hospital3.
- Trainers: `spyder_hospital1_luzia` (galnec:36 exclawvate:36); `spyder_hospital1_zekar` (selket:32 taupypus:32); `spyder_hospital1_rakez` (pipis:30 strella:30); `spyder_hospital1_rhizome` (flacono:33 fancair:33).
- Sets: `choice_floor`, `quarantine_qua2`.

`spyder_candy_hospital3`

- Our map is a placeholder: 283 tiles differ from upstream's 12x20 map, and 0 of 13 events match. STORY-0238 replaces it.
- Doors to: candy_hospital2.
- Trainers: `spyder_billie` (billie_choice:40 cardinale:40 eyesore:40 viviphyta:40).
- Sets: `hospitalcure`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_candy_center.yaml
- maps/spyder_candy_hospital1.tmx
- maps/spyder_candy_hospital2.tmx
- maps/spyder_candy_hospital3.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_candy_center.json`, `public/assets/events/spyder_candy_center.yaml`
- `public/assets/maps/spyder_candy_hospital1.json`, `public/assets/events/spyder_candy_hospital1.yaml`
- `public/assets/maps/spyder_candy_hospital2.json`, `public/assets/events/spyder_candy_hospital2.yaml`
- `public/assets/maps/spyder_candy_hospital3.json`, `public/assets/events/spyder_candy_hospital3.yaml`

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_candy_hospital1`: `quarantine_garvan:yes`
- `spyder_candy_hospital2`: `quarantine_qua2:yes`
- `spyder_candy_hospital3`: `hospitalcure:yes`

## Baselines to capture

- `baseline/map/spyder_candy_center`
- `baseline/map/spyder_candy_hospital1`
- `baseline/map/spyder_candy_hospital2`
- `baseline/map/spyder_candy_hospital3`
- `baseline/event/hospital-screen`
- `baseline/event/the-cure`
- `baseline/battle/spyder_billie-hospital`

## Out of scope

- Omnichannel.

## Decided

- **The party is made immune directly after `set_variable hospitalcure:yes`, before Billie's battle.** Our `spyder_candy_hospital3.yaml` has it so since STORY-0281; keep it. Our engine ends Billie's event at a loss, and with upstream's order a child who loses would keep an ill party with a table that is used up.
- **The screen's one way stays** (`baseline/event/hospital-screen` B3): with the aardant in the bag, whoever goes in gets out by taking the cure or by losing to Billie. Nobody is stuck.
- **What an event does after a lost battle**, for the whole campaign: `board/campaign/after-a-loss.md`.
- **One event for the whole campaign cures every ill monster in the party once `hospitalcure:yes` is set** (built in `src/game/event/campaignEvents.ts`, as our `spyder.yaml` stays upstream's file): `is variable_set hospitalcure:yes`, `not party_infected player,spyderbite,none`, `is current_state WorldState` → `char_plague spyderbite,inoculated`. Upstream cures only the party of that moment, and only once (`baseline/event/the-cure` B11 to B14).
  - It reaches those that come out of the shelter later: the PC gives an ill monster out like any other and refuses only to put one away (played upstream, output `out`; in ours only `putMonsterAway` in `StorageScene.ts` asks, read). It reaches those from the daycare in the same way, and the ward's are immune already.
  - It reaches those that fall ill afterwards, at the end of the battle.
  - A monster that stays in the shelter or the daycare stays ill there, which nobody can see, until it comes into the party. The daycare gives into the shelter if the party is full, and that is fine too.
- **One line more at the cure**, after "With this, you can cure your own and others' tuxemon.", only if the ward holds a monster: "Your other tuxemon are on the PC. You can fetch them now."
- **Billie's battle comes once**, also after a loss, as upstream (`baseline/battle/spyder_billie-hospital` B6). Billie's last words are not heard then.
- **Who talked to Garvan or Trafford before the seizure gets the chance again** (STORY-0303). Upstream has it used up.
- **The characters keep their shared tiles** (`baseline/map/spyder_candy_hospital2` B6, `baseline/map/spyder_candy_hospital1` B7). One A must bring every text and Trafford's monster in ours too: test it.
- **With a full party a scientist's gift is used up without a word** (`baseline/event/the-cure` B3), as decided in STORY-0303. No monster is lost.
- **Words, open with the user.** Until there is an answer, upstream's stay:

| Key                           | Speaker                       | Avoidable | Now                                                                                                      | Milder proposal                                                     |
| ----------------------------- | ----------------------------- | --------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `spyder_hospital1_eleni2`     | Eleni                         | yes       | "Bollocks."                                                                                              | "Oh, bother."                                                       |
| `spyder_hospital_pc_message5` | Dr. Lee's e-mail              | yes       | "They are destroying my door, they want to arrest me because of unauthorized research."                  | "They are at my door. They want to stop my research."               |
| `spyder_hospital_pc_message8` | an unknown informant's e-mail | yes       | "There are people who want to see you fail. They will stop at nothing to destroy your work. Be careful." | "There are people who don't want your work to succeed. Be careful." |

What a builder should know:

- **Fights that can't be avoided**, all on the second floor: Zekar (Selket 32, Taupypus 32), Rakez (Pipis 30, Strella 30), Luzia (Galnec 36, Exclawvate 36), Rhizome (Flacono 33, Fancair 33); then Billie at the cure, four of level 40. On the first floor nobody has to be fought to go on; Garvan costs Felu (Anu 30, Galnec 30).
- **A loss** wakes the player in the clinic, (6,7), where the nurse heals. Beaten trainers stay beaten, and the lifts work at once, so the way back is short.
- **The lifts** need nothing. The first floor can be skipped altogether, and Garvan's monster with it; it comes with the cure.
- **Every monster comes back exactly as it was**, name, HP, experience and all, through saves too. The ward does not heal: a fainted one comes back fainted.
- **Full party and full shelter** together are no trap: the ward's box takes monsters as well (B10).
- **Who never comes here** gets the monsters back never, but loses none. The story needs the cure for Omnichannel's desk and Nigel's cave.
- **The aardant** opens the door only when the map loads with it in the bag.
- Nothing here can be missed for good but Billie's battle and words.

## Acceptance Criteria

- [x] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [x] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [x] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [x] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [x] The lifts connect all three floors in every direction.
- [x] The screen stops the player without the aardant.
- [x] Each scientist frees one monster. After the cure, no monster is sick or can become sick, one from the shelter, from the daycare and one caught later as well.
- [x] A loss to Billie leaves the party immune and the ward open on the PC. Played in our game.
- [x] `hospitalcure:yes` opens Omnichannel's hall and gives Nigel's battle. Played with a save from before and after the real cure. The cave itself is STORY-0310.
- [x] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [x] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
