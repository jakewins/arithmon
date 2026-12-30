---
feature: The cathedral in Cotton Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_healing_center.tmx
  - mods/tuxemon/maps/spyder_healing_center.yaml
  - mods/tuxemon/maps/spyder_cathedral.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_healing_center
  tile: [6, 7]
  variables: driver default; output `kernel` adds kernelquest yes
  party: driver default
---

# The cathedral in Cotton Town

## Summary

One room of 13x11 tiles with a nurse, a sign and a computer. After the fall of the radio tower (`kernelquest`) five
residents wait at the table and the computer is broken. "Output `day`" is what `capture.py day` prints; `kernel` is the
same with `kernelquest:yes`.

## Behavior

- **B1** The room looks like map.png, and with `kernelquest:yes` like map-kernel.png.
- **B2** The steps the player may take are in walkability.json, each tried with a key (reach.json, `verified`: 79 tiles, 260
  steps, no mismatch). `kernelquest` changes no tile, only who stands where (kernelquest/walkability.json).
- **B3** The one exit is (6,10), facing down. It leads to spyder_cotton_town (20,27), facing down. The door back is
  (20,26) there, facing up, and arrives at (6,10).
- **B4** Entering stores (6,7) here as the place where a beaten player wakes. See `baseline/event/whiteout` B7 and B17 to B21.
- **B5** The music is `music_cathedral_theme`; outside it is `music_town_theme`.
- **B6** The nurse stands at (5,4), facing down, behind the counter. A at (5,6) facing up starts the talk, over the counter
  tile (5,5): `baseline/event/heal-at-the-cathedral`.
- **B7** The sign (1,2), read from (1,3) facing up (sign-1.png): "SCAN TO PAY. You can scan the QR code and make payment to the
  Cathedral by using the Bank App."
- **B8** The computer (10,3), used from (10,4) facing up. Before `kernelquest` it opens a menu, here with MULTIPLAYER and LOG OFF
  (computer.png). Neither the party nor the storage had anything to store or fetch in this run. With `kernelquest:yes` it says
  "Kernel panic - not syncing: Fatal Machine check" (computer-kernel-1.png).
- **B9** Nothing else answers A: tried from every reachable tile in four directions.
- **B10** With a bill above 0 and two monsters or more a buyer stands at (11,9): `baseline/event/sell-a-monster`.
- **B11** With `kernelquest:yes` these five are there. Each talks from every side that can be reached, turns to the player, and
  sets `bumpintomom` to `yes` (output `kernel`):

  | Who | Place, facing | Says |
  |---|---|---|
  | Ada, `spyder_cottoncenter_ada` | (10,7) down | "The computer system is experiencing technical difficulties." / "Withdrawing and depositing monsters and items is currently unavailable." / "Thank you for your patience." |
  | Davis, `spyder_cottonhouse2_davis` | (8,8) right | "I left my best monster in the storage!" |
  | Luvinia, `spyder_cottonartshop_luvinia` | (8,9) right | "What are we supposed to do?" |
  | Lotus, `spyder_cottoncafe_lotus` | (11,9) left | "This never happened while Omnichannel was in charge." |
  | Cayden, `spyder_cottoncafe_cayden` | (11,8) left | "Hey, aren't you the guy who stopped the Spyder plot? Can't you do something?" |

- **B12** With `bumpintomom:yes`, Mom stops the player right outside, at (20,27): `baseline/event/mom-and-the-phone`.

## Every event of the map

spyder_healing_center.yaml has 13, spyder_cathedral.yaml 14.

| Event | Fact |
|---|---|
| Create Nurse | B4, B6; it also loads spyder_cathedral.yaml |
| Go Outside | B3 |
| Route Music | B5 |
| Create Ada, Create NPC1 to NPC4, Talk Ada, Talk NPC1 to NPC4 (10) | B11 |
| Read Sign | B7 |
| Use Computer, Use Computer Kernel | B8 |
| Talk Nurse, Heal Yes, Heal No, Heal Afford, Heal Cannot Afford | `baseline/event/heal-at-the-cathedral` |
| Create Shady Guy, Talk Shady Guy, Selling Yes, Selling No, Proceed Selling, Agree Yes, Agree No | `baseline/event/sell-a-monster` |

## Looks like a fault upstream

- **Every arrival adds the 14 events of spyder_cathedral.yaml once more** to the map, which stays in memory. The nurse, the
  sign and the computer then answer twice, three times and so on. See `baseline/event/whiteout`. Everything here is from
  a first visit.
- With `kernelquest:yes` and a bill, the buyer and Lotus are both put at (11,9) (read, not seen).

## Notes

- (0,3) is `cut_off_by_npcs` in reach.json.
- The other four clinics load the same spyder_cathedral.yaml. They were not visited for this.

## Assets

Under upstream/mods/tuxemon/: maps/spyder_healing_center.tmx. Ours: public/assets/maps/spyder_healing_center.json and
public/assets/events/spyder_healing_center.yaml.

## Reproduce

```bash
for part in day kernel; do baseline/tools/run baseline/map/spyder_healing_center/capture.py $part; done
W="baseline/tools/run baseline/tools/walkability.py spyder_healing_center --verify"
$W; $W --var kernelquest=yes --out baseline/map/spyder_healing_center/kernelquest
```
