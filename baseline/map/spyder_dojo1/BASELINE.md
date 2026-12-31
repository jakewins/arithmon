---
feature: Dojo, ground floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dojo1.tmx
  - mods/tuxemon/maps/spyder_dojo1.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_dojo1
  tile: [11, 10]
  facing: down
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 10]]
---

# Dojo of the Elements, ground floor

## Summary

Four mentors in four rooms explain the game. Three of them sell something: a morph undone, another taste, a technique brought back. The stairs lead to the fights.

"Output `talk`" is what `capture.py talk` prints, and so on.

## Behavior

- **B1** Look: map.png. Seven people, all standing still.
- **B2** Walkability: 170 tiles, every step walked, no mismatch, no one-way step. The thin walls between the rooms hold from both sides. No variable changes it.
- **B3** Doors (output `press`): (11,11), (12,11) going down → spyder_flower_city (34,18), facing down. (12,5) going right → spyder_dojo2 (10,9), facing right.
- **B4** The four boards, each read from the two tiles below it, facing up (output `boards`, board-a-1.png). After the first line comes the same text as the mentor's (B5):

  | Board | Read from      | First line                                |
  | ----- | -------------- | ----------------------------------------- |
  | A     | (1,2), (2,2)   | "It's the Mentor's notes on Morphing."    |
  | B     | (6,2), (7,2)   | "It's the Mentor's notes on Stats."       |
  | C     | (14,2), (15,2) | "It's the Mentor's notes on Tastes."      |
  | D     | (19,2), (20,2) | "It is the Mentor's notes on Techniques." |

- **B5** The mentors, spoken to for the first time, one page for each line:

  | Who          | First page                             | Then                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
  | ------------ | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Fu (3,2)     | "Let me tell you how Morphing works."  | "Throughout their lives, most monsters pass through different stages." / "For example, a Rockitten may become a Rockat and then a Jemuar. This is called Morphing." / "Most Morphing occurs because a monster reaches a certain level," / "but there are other ways that Morphing can occur," / "like Dollfin becoming Bigfin when exposed to Sweet Sand."                                                                                                                                           |
  | Yin (8,2)    | "Let me tell you how Stats works."     | "Monsters have six Stats: HP, Melee, Ranged, Armor, Dodge and Speed." / "HP determines how much Damage they can take from attacks before passing out." / "Melee determines how much Damage their melee and touch attacks do." / "Ranged determines how much Damage their ranged and reach attacks do." / "Armor reduces Damage from melee and reach attacks." / "Dodge reduces Damage from ranged and touch attacks." / "A higher Speed makes it more likely that monster will act first in battle." |
  | Zhu (16,2)   | "Let me tell you how Tastes work."     | "Every monster has two Tastes: Warm and Cold." / "A Warm Taste makes the monster 10 percent better in one Stat:" / "Speed for Peppy Taste, Melee for Salty Taste, Armor for Hearty Taste," / "Ranged for Zesty Taste and Dodge for Refined Taste." / "A Cold Taste makes the monster 10 percent worse in one Stat:" / "Speed for Mild Taste, Melee for Sweet Taste," / "Armor for Soft Taste, Ranged for Flakey Taste and Dodge for Dry Taste."                                                      |
  | Xiang (21,2) | "Let me tell you how Techniques work." | "In combat, monsters can choose from up to four techniques that they know." / "Techniques have an accuracy, which determines how likely they are to occur." / "If a technique has a Power, that determines how much Damage it does." / "Some techniques impose a condition on the user or the target," / "or both - and the technique's Potency determines how likely that is to occur." / "Some techniques, once used, take a while to become available again."                                     |

- **B6** After that, Yin says the text without the first page, each time. Fu, Zhu and Xiang talk of their potions: `baseline/event/dojo-undo-morph`, `dojo-taste`, `dojo-relearn`. What has been heard is in `fufirsttime`, `yinfirsttime`, `zhufirsttime`, `xiangfirsttime`.
- **B7** Zhao at (10,9), from the left, right or below: "How are you finding the Dojo?..." / "You should become a monk here. You already have the vow of silence covered!" The same each time (output `talk spyder_dojo_zhao spyder_dojo_yin`).
- **B8** Music `music_dojo_theme`, environment `interior`. No wild monsters, no fights and nobody who heals on this floor.

## Every event of the map

| Event                                                           | Fact                             |
| --------------------------------------------------------------- | -------------------------------- |
| Teleport to Flower City, Teleport to Dojo 2                     | B3                               |
| Board A, B, C, D                                                | B4                               |
| Create Fu, Xiang, Yin, Zhao, Zhu, Fu Student1, Fu Student2      | B1                               |
| Talk Fu1, Yin1, Yin2, Zhu1, Xiang1                              | B5, B6                           |
| Talk Zhao1                                                      | B7                               |
| Environment, Music                                              | B8                               |
| Talk Fu2a to Fu2d, all of Student1 and Student2, Talk No Choice | `baseline/event/dojo-undo-morph` |
| Talk Zhu YN, No Money, Taste, Cold, Warm, End, Reset            | `baseline/event/dojo-taste`      |
| Talk Xiang2, No Money, Potion, Reset, Wait                      | `baseline/event/dojo-relearn`    |

## Assets

- `mods/tuxemon/maps/spyder_dojo1.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_dojo1 --verify
R="baseline/tools/run baseline/map/spyder_dojo1/capture.py"
$R map; $R press; $R boards; $R talk; $R talk spyder_dojo_zhao spyder_dojo_yin
```
