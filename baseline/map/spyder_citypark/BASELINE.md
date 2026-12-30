---
feature: City Park map
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_citypark.tmx
  - mods/tuxemon/db/npc/spyder_citypark_npcs.yaml
  - mods/tuxemon/db/encounter/spyder_citypark.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_citypark
  tile: [10, 32]
  variables: driver default (`POST_INTRO`), listed in walkability.json
  party: [[rockitten, 40], [nut, 40]]
---

# City Park

## Summary

A park of 40x40 tiles between Route 2 and Leather Town, with fences, ledges, grass, a nurse who heals for nothing, four people
to talk to, three trainers and five boxes. In the north east is the house of the Achievement Maniac.

"Output `day`" is what `capture.py day` prints, and so on.

## Behavior

- **B1** The map looks like map.png, at night like map-night.png.
- **B2** The steps the player may take are those in walkability.json, each one tried with a key (reach.json, `verified`).
- **B3** Route 2, Leather Town and the maniac's house are joined on foot, in both directions. No trainer has to be fought on the
  way: only (13,17), (14,17) and (15,17) themselves start a battle, and there is a way around them (worked out from
  walkability.json).
- **B4** Exits. Each needs the player to face the edge or the door, and keeps the facing (output `day`):

  | Exit | Facing | Leads to | Arrives at |
  |---|---|---|---|
  | (10,39), (11,39) | down | spyder_route2 | (10,0), (11,0) |
  | (0,12), (0,13) | left | spyder_leather_town | (39,32), (39,33) |
  | (36,3) | up | spyder_citypark_house1 | (6,7) |

- **B5** The red house at (7,28) behind the nurse has no door and no event.

### Fences and ledges

- **B6** The white and brown fences are lines between tiles. The player can stand on both sides of a line and can't step over it.
  The white ones (worked out from walkability.json):

  | Line | Along |
  |---|---|
  | between x=15 and x=16 | y 18 to 27 |
  | between x=17 and x=18 | y 18 to 24 |
  | between x=27 and x=28 | y 18 to 24 |
  | between x=23 and x=24 | y 27 to 33 |
  | between y=17 and y=18 | x 18 to 27 |
  | between y=27 and y=28 | x 16 to 22 |
  | between y=29 and y=30 | x 13 to 18 |

- **B7** The long ledge at y=5, x 4 to 31 and 35 to 37, goes down only: from y=4 to y=6 in one step of the key (output `ledges`).
- **B8** Four ledges at y 15 to 17 go to the left only, from x=19 to 17, 22 to 20, 25 to 23 and 28 to 26 (output `ledges`).
  So the box at (19,15) can't be reached from its left.

### People and signs

- **B9** All of them stand still, by day and by night, and turn to the player who talks (outputs `day`, `night`, `talk`):

  | Who | Tile, facing | A from | Text |
  |---|---|---|---|
  | Mack | (8,36) down | (7,36), (8,37) | "Phew, we're pooped!" |
  | Magdalene | (9,36) down | (10,36), (9,37) | "We'll walk back to Leather Town after a little rest." |
  | Prue | (29,11) down | (28,11), (30,11), (29,12) | "Enjoy the flower display! It's the pride of Leather Town." |
  | Florist | (9,21) right | (9,20), (8,21), (9,22) | "The flowers look okay, don't they? ... Ever since the mining began in Leather Town, the flowers have been under the weather!" |
  | Sign (32,3) | | (32,4) | "Achievement Maniac's House" |
  | Sign (1,12) | | (0,12), (2,12), (1,13), (1,11) | "From City Park to Leather" |

  Nothing else answers A, apart from the nurse, the trainers and the boxes (767 tiles, four directions). The pictures are
  mack-1, magdalene-1, prue-1, florist-1, sign-maniac-1 and sign-leather-1.
- **B10** The nurse stands at (8,31), facing down. A from (7,31), (9,31) or (8,32): "Hey, you look tired. Let me help you
  feel better!", then "You should be good as new now! Just take it easy for a bit and you'll be back to your old self in no
  time." (nurse-1.png, nurse-2.png).
- **B11** She does not ask. Every monster has full HP, a fainted one too, and no money is taken: 500 before and after. There is
  no sound, no animation, and she heals again each time (output `nurse`).
- **B12** The trainers Frances (28,24), Bobette (16,17) and Edith (35,17): `baseline/battle/spyder_citypark_frances`.
- **B13** The boxes: `baseline/event/citypark-boxes`.

### Wild monsters

- **B14** Grass and red flowers in 30 zones. A step onto any of 131 tiles rolls, with a chance of 11 in 100, by day and by night
  (output `grass`). No other tile rolls. The zones hold five more tiles, the statue and the rocks at (22,23), (23,23),
  (23,25), (24,24) and (24,26), where nobody can step.
- **B15** The zones: (13,11) 8 by 2; (9,9) 1 by 3; (2,11) 7 by 1; (30,31) 6 by 1; (29,32) 8 by 2; (19,19) 8 by 8, the flower
  bed, which can be entered from below; and 24 single tiles in a chequered pattern at x 35 to 37, y 6 to 21.
- **B16** Species and levels, 40,000 rolls of upstream's own table (output `grass 12`, `grass 22`):

  | Time | Monster | Share | Levels |
  |---|---|---|---|
  | day | Cardiling | 30% | 5 to 8 |
  | day | Eyenemy | 30% | 5 to 8 |
  | day | Cataspike | 30% | 6 to 9 |
  | day | Cardiwing | 10% | 8 to 11 |
  | night | Axolightl | 37.5% | 8 to 12 |
  | night | Squabbit | 37.5% | 8 to 12 |
  | night | Tourbidi | 12.5% | 8 to 12 |
  | night | Puparmor | 12.5% | 9 to 14 |

  Each level is as likely as the others. One battle was opened at each time (wild-day.png, wild-night.png).
- **B17** The backdrop is `grass` by day and `night_grass` at night. The music is `music_city_park`, and goes on in the maniac's
  house. Leather Town has `music_town_theme`, Route 2 `music_the_wild_places`.

### Losing

- **B18** The park stores no place to wake up. The player wakes at the last stored one: `baseline/event/whiteout`, B7.

## Every event of the map

The tmx has 70. Names are upstream's.

| Event | Fact |
|---|---|
| Teleport to Route 2 (2), Teleport to Leather Town (2), Teleport to Maniac House | B4 |
| Sign: Achievement Maniac's House, Sign: Leather Town | B9 |
| Create and Talk for Maniac, Granny, Florist and Florist2 (8) | B9 |
| Create Nurse, Talk Nurse | B10, B11 |
| Create, Talk (by A), Post Talk for Frances, Bobette and Edith, Talk Bobette (by sight) (10) | `baseline/battle/spyder_citypark_frances` |
| Create Box1 to 5, Box1 to 5 | `baseline/event/citypark-boxes` |
| Route Music, Environment Day, Environment Night | B17 |
| random encounter 1, encounter 2, encounter 3, encounter (30 together) | B14, B15 |

## Notes

- "Maniac" and "Granny" are upstream's event names for Mack and Magdalene. The real maniac is in the house: STORY-0275.
- Swimming on the pond at (2,8) was not tried: STORY-0307.
- The story asks for the walkability with each box taken. A box is a character, so `moves` does not change. That the player can
  walk over each box's tile afterwards was seen: `baseline/event/citypark-boxes`, B3.
- reach.json lists the tiles of the characters, (1,13) and (18,15) as `cut_off_by_npcs`. (1,13) has a way on foot. (18,15) is
  part of a ledge, where the player can't stop.

## Assets

Under upstream/mods/tuxemon/: maps/spyder_citypark.tmx. Ours: public/assets/maps/spyder_citypark.json and
public/assets/events/spyder_citypark.yaml.

## Reproduce

```bash
for part in day night talk ledges nurse "grass 12" "grass 22" "wild 12 3" "wild 22 3"; do
  baseline/tools/run baseline/map/spyder_citypark/capture.py $part
done
```
