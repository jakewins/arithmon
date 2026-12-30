---
feature: The daycare of Granny Piper
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_daycare.tmx
  - mods/tuxemon/maps/spyder_paper_daycare.yaml
setup:
  map: spyder_paper_daycare
  tile: [3, 7]
  variables: driver default (`POST_INTRO`), listed in walkability.json, and `seentimber`
  party: [[rockitten, 5]]
---

# The daycare

## Summary

One room of 14x9 tiles with a front and a back door. The player can go in and walk around from the start of the
game. Only what Granny Piper and the pamphlet say, and her service, wait for Timber Town (`seentimber:yes`).

## Behavior

"Output" is what `capture.py <room|before|after>` prints.

- **B1** The room looks like map.png, 224x144 pixels, as high as the screen, black left and right.
- **B2** The steps the player may take are those in walkability.json. Each direction key was pressed on each of
  the 70 reachable tiles, with no difference (reach.json, `verified`).
- **B3** The music is `music_cathedral_theme` (output room).

### Exits

| Exit | Facing | Leads to | Arrives at, facing |
|---|---|---|---|
| (2,8), (3,8) | down | `spyder_paper_town` | (20,5), down |
| (13,7) | right | `spyder_paper_town`, the fenced yard | (22,3), right |

- **B4** The exits are open with `seentimber` not set (output "door"). So are the ways in from the town, where the
  player arrives at (3,8), facing up, and at (13,7), facing left (`baseline/map/spyder_paper_town` B6, B7).

### Granny Piper

- **B5** `spyder_grannypiper` stands at (3,6), facing right, and does not walk. The player can talk from all four
  sides, and she turns to the player (output room, "Talk Granny"; before).
- **B6** Before Timber Town (output before). "Red" is the name of the player:

  | Talk | Pages | Sets |
  |---|---|---|
  | first | "Oh hello Red, I didn't see you there among all this hustle and debris!" / "I can't wait till the Daycare Center is installed!" (piper-1.png, piper-2.png) | `spokengrannypiper:yes` |
  | all later | "You know, the Pipers made our fortune in the daycare business!" / "I've been retired for ten years and I'm getting bored. I want to get back into it!" | |

- **B7** With `seentimber:yes` (output after):

  | Talk | Pages | Then |
  |---|---|---|
  | first | "Good morning! Oh, Red, it's you! You must have heard that my Daycare Center is open." / "Do you want me to tell you how it works? Okay. You give me a tuxemon, and I look after it while you travel." / "When you return, pay me a small fee and I'll return it to you. ... Huh? What's in it for you?" / "Well, tuxemon under my care grow up, increasing in levels." | `introducedaycare:yes` |
  | later, fewer than 2 monsters in the party | "Dearie, I can't take your only tuxemon! Come back when you have another." | |
  | later, 2 or more | "Hello Red. Would you like to put a tuxemon into my Daycare Center?" | the screen of the daycare opens (daycare-screen.png) |

- **B8** The cancel key leaves that screen (output after, "cancel"). What it does belongs to STORY-0299.
- **B9** `return_monster:no` becomes `null` by itself (output after, "return_monster"). Nothing in the spyder maps
  sets it. From source, not observed: `grep -rn return_monster mods/tuxemon/maps/spyder*`.

### Objects

A was pressed from each walkable tile in all four directions, with `seentimber` not set and set. Besides Granny only
the pamphlet on the table at (8,5) reacts, from (8,6) facing up (output room):

| State | Text |
|---|---|
| `seentimber` not set | "It looks like a business plan." (pamphlet-1.png) |
| `seentimber:yes` | "Place your tuxemon in the Daycare Center! Give us a tuxemon, and we will look after it while you travel." / "When you return, pay a small fee and we'll return it. The longer tuxemon are in our care, the higher in level they will rise!" (pamphlet-open-1.png, -2.png) |

- **B10** The shelf, the doors on the wall, the chairs and the plant say nothing (output room).

### Every event of the map

| Event | Here |
|---|---|
| Create Granny Piper | B5 |
| Talk Granny Piper1, Piper2 | B6 |
| Talk Granny Piper Open 1, No Monster, Yes Monster | B7 |
| Return Monster No | B9 |
| Pamphlet 1, Pamphlet 2 | Objects |
| Teleport to Back, Teleport to Cotton Town | Exits. The second one leads to Paper Town, in spite of its name |
| FlashBack Billie Grandma | `baseline/event/billie-grandma-flashback` |
| Music | B3 |

### Walkability in the other states

- **B11** `billie_grandma:yes` lasts only as long as the scene, in which the player cannot walk. The default state is
  the only one to check. (0,3) in `starts` of reach.json is where the scene puts the invisible player.

## Looks like a fault upstream

- The town's sign says "Daycare Center: Under construction.", but the door is open and the room is furnished.

## Notes

- `cut_off_by_npcs` in reach.json lists (3,6), where Granny is.

## Assets

Under upstream/mods/tuxemon/gfx/tilesets/: core_indoor_floors, core_indoor_walls, core_set pieces. Ours are in public/assets/maps/ with the same names. They were not
compared.

## Reproduce

```bash
for a in room before after; do baseline/tools/run baseline/map/spyder_paper_daycare/capture.py $a; done
baseline/tools/run baseline/tools/walkability.py spyder_paper_daycare --verify
```
