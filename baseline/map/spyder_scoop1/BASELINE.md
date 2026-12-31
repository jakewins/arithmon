---
feature: Scoop's ground floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_scoop1.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_timber_town
  tile: [29, 24]
  variables: driver default (`POST_INTRO`), with `timberdantewarn:yes` and `timbermom:yes`
  party: [[propellercat, 90], [possessun, 90]]
---

# Scoop's ground floor

## Summary

A hall of 21x15 tiles full of moving belts, with five trainers and three animals. The front door lets the player in and never out again: Lanth stands on the way back. The only other way is the stairs to the office, and Paine and Rubid can't be avoided on it. A weak party gets out by losing. The office has a free door to the town (`baseline/event/leaving-scoop`).

"Output `ways`" is what `capture.py ways` prints, and so on.

## Behavior

### The place

- **B1** Look: map.png. Music `music_omnichannel`, background `interior`.
- **B2** Walkability: 157 tiles, every step walked, no mismatch. With the animals gone it is the same (folder `animals-gone`).
- **B3** The blue arrows are belts: one step onto them carries the player on to the end, such as from (0,3) to (3,3), from (3,10) to (2,12), from there to (8,12), and from (12,3) to (17,3) (output `through`). Many tiles can be left in one direction only.

### Doors

| Exit   | Facing | Leads to                                 |
| ------ | ------ | ---------------------------------------- |
| (0,4)  | left   | `spyder_timber_town` (29,23), but see B5 |
| (19,2) | up     | `spyder_scoop2` (0,4), facing up         |

- **B4** From Timber Town the player arrives at (0,3), facing right (arrive.png). From the office at (19,3), facing left.
- **B5** Lanth stands on (0,4), the only tile with the way out, and never leaves it, also when everybody is beaten (outputs `start`, `ways`, `gone`; gone.png). DOWN from (0,3) does nothing. A there does nothing either: a player who faces Lanth from (0,3) gets no word (output `talk`).
- **B6** Every way from the door to the stairs crosses Paine's sight, (6,4) and (6,5), and Rubid's, (12,10). It can be done without Lanth, Turner and Berys (output `ways`, computed from upstream's movement with the people in place). Walked with real keys: the shortest way met Paine and Rubid only, and arrived in the office (output `through`).

### People and animals

- **B7** The five trainers are in `baseline/battle/spyder_scoop_berys`. All stand still.
- **B8** A Lapinou at (9,6) and a Cochini at (18,10) wander inside their fences. The landrace at (10,9) stands still. None of them can be spoken to with an answer (output `talk`: the landrace keeps looking down, and there is no text).
- **B9** `scooplapinoua`, `scoopcochinia` and `scooplandrace`, set to `yes` on the top floor, take them away here (gone.png). They are the same variables as for the animals upstairs.
- **B10** Nothing else in the hall answers to A (output `press`, 152 tiles in four directions).

## Every event of the map

| Event                                        | Fact                                 |
| -------------------------------------------- | ------------------------------------ |
| Play Music, Environment                      | B1                                   |
| Teleport to Timber Town, Teleport to Scoop 2 | B4, B5                               |
| Create Lanth, Paine, Rubid, Berys, Turner    | B7                                   |
| Talk and Post Talk of the five               | `baseline/battle/spyder_scoop_berys` |
| Create LapinouA, CochiniA, Landrace          | B8, B9                               |

## Looks like a fault upstream

- B5: a door that shuts for good behind the player. Dante warns of the place outside, but nobody says this.
- B8: the event "Talk" for the animals exists only upstairs.

## Notes

- Not walked: the ways round to Turner and Berys from the front door.
- A loss in this hall leads to the last stored place, a clinic for most (`baseline/event/leaving-scoop` B7).

## Assets

- `mods/tuxemon/maps/spyder_scoop1.tmx`

## Reproduce

```bash
W="baseline/tools/run baseline/tools/walkability.py spyder_scoop1 --verify"
$W; $W --var scooplandrace=yes --var scoopcochinia=yes --var scooplapinoua=yes --out baseline/map/spyder_scoop1/animals-gone
R="baseline/tools/run baseline/map/spyder_scoop1/capture.py"
for m in map press start ways through gone "talk 11,9 spyder_scoop_landrace"; do $R $m; done
```
