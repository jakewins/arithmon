---
feature: The clinic (cathedral) in Leather Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_leather_center.tmx
  - mods/tuxemon/maps/spyder_leather_center.yaml
  - mods/tuxemon/maps/spyder_cathedral.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_leather_town
  tile: [23, 11], then through the door
  variables: driver default (`POST_INTRO`), listed in walkability.json
  party: [[rockitten, 5], [nut, 5]]
---

# The clinic in Leather Town

## Summary

The same room and the same nurse as in Cotton Town, for money. What is the same is recorded in
`baseline/map/spyder_healing_center` (the room), `baseline/event/heal-at-the-cathedral` (the nurse, every answer) and
`baseline/event/sell-a-monster` (the buyer).

"Output `room`" is what `capture.py room` prints, and so on.

## Behavior

- **B1** The room looks like map.png. The music is `music_cathedral_theme`.
- **B2** The steps the player may take are in walkability.json (79 tiles in reach.json, each step tried with a key).
- **B3** The door outside is (23,9), facing up, and arrives at (6,10). The one exit is (6,10), facing down, to
  spyder_leather_town (23,10), facing down.
- **B4** Entering stores spyder_leather_center (6,7) as the place to wake up after a defeat (output `room`, "faint point"),
  also when the player does not talk to the nurse.
- **B5** The nurse stands at (5,4), facing down. A from (5,6), facing up, over the counter. The sign: (1,3) facing up. The computer:
  (10,4) facing up. With two monsters it offers DROP OFF TUXEMON, MULTIPLAYER and LOG OFF (sign-1.png, computer.png). Nothing
  else answers A.

### Walking in with a hurt team

One monster has lost 20 HP, the other has fainted with 99 HP.

- **B6** Nobody speaks to the player by themselves. The nurse says "Welcome to the Cathedral Center!" / "Would you like to heal
  your monsters?", YES or NO (hurt-500-ask-1.png, hurt-500-ask-2.png).
- **B7** YES with $500: $119 is taken, both monsters have full HP, `coinecho` rings, "All done. That will be $-119." / "Thank you for
  choosing Cathedral! Have a wonderful day!" (hurt-500-1.png, hurt-500-2.png, output `hurt 500`)
- **B8** YES with $20: she explains the bill in three pages, heals both all the same, takes nothing, and puts $130 on the bill.
  The buyer appears at (11,9) (hurt-20-1.png, hurt-20-4.png, output `hurt 20`).

### After a defeat

- **B9** A player who has been in here and then loses anywhere wakes at (6,7) with every monster at 0 HP (wakes.png, output
  `loss`). Nothing is said. The nurse has to be asked. Leaving without her brings the player back:
  `baseline/event/whiteout`, B17 to B21.

## Every event of the map

spyder_leather_center.yaml has 3. The nurse's event loads the 14 of spyder_cathedral.yaml.

| Event | Fact |
|---|---|
| Create Nurse | B4, B5 |
| Go Outside | B3 |
| Route Music | B1 |
| The events of spyder_cathedral.yaml | as in `baseline/map/spyder_healing_center` |

## Looks like a fault upstream

- **From the second arrival on the nurse asks and heals twice**, then three times, and so on. Waking up here counts as an arrival.
  In output `loss` she asks twice, says "$165" and takes nothing at all: the two payments cancel out. A port should
  ask once and take the price once. The cause is in `baseline/event/whiteout`.
- "$-119" shows the minus sign.

## Notes

- `kernelquest:yes` only breaks the computer here, as in Cotton Town (read, not seen). The five residents are not in this map's file.

## Reproduce

```bash
R="baseline/tools/run baseline/map/spyder_leather_center/capture.py"
$R room; $R hurt 500; $R hurt 20; $R loss
```
