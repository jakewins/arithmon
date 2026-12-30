---
feature: The captain's friends, told in the Scoop of Flower City
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_flower_scoop.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_flower_scoop
  tile: [5, 9]
  facing: left
  variables: driver default (`POST_INTRO`)
---

# The captain's story

## Summary

On the way to the counter the shop assistant offers to tell what happened last night. YES plays a scene of 22 pages, in which the captain leaves to find the treasure of the mansion. It gives nothing.

"Output `yes`" is what `capture.py yes` prints, and so on.

## Behavior

- **B1** Starts on (4,7), (4,8), (4,9) or (4,10), all that lie between the door and the counter (output `tiles`), as long as `ocaptain` has no value. The way round by the right side of the shop, (4,4) or (4,5), avoids it.
- **B2** The controls are locked. "Yesterday night, something incredible happened." / "I'm still trying to process it all. Would you like to hear about it?" (ask-1.png), then **NO first**, YES second (menu.png).
- **B3** NO: `ocaptain` is `no`, the player goes on, and the story is never offered again (output `no`).
- **B4** Cancel: the same question comes again at once, until the player chooses (output `cancel`).
- **B5** YES: the screen fades, everything is brown (story-1.png), and the camera stands on (8,4). The captain at (8,4) and his two friends at (7,4) and (9,4). The player and the assistant can still be seen in their places.
  The music does not change.
- **B6** The pages. The captain walks to (8,6) and back to (8,4) between them:

  | Page               | Text                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
  | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | 1                  | "Captain: I'm off, guys! I'm going on an adventure! I'm going to find the... the... treasure of the mansion!"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
  | 2, 3               | "Drinking Buddy 1: Dude, you're not even making sense! Sit back down and finish your drink!" / "We're in the middle of a sale at Scoop, and I'm not leaving until I get my hands on that new collectible."                                                                                                                                                                                                                                                                                                                                                                                                                         |
  | 4                  | "Drinking Buddy 2: Yeah, you're not even going to make it out of the shop, let alone find any treasure!"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
  | 5 to 10, at (8,6)  | "Captain: No, no, no! I'm a... a... a treasure hunter! I'm going to find it, I'm going to find it! I'll show you, I'll show you all!" / "That mansion's been abandoned for years, but I know it's still got secrets. Old Man Jenkins built it, you know." / "He was a rich man, made his fortune in... in... something." / "Don't remember what, but he was rich, I know that much. And then he lost it all, and the mansion fell into ruin." / "But I know it's still got treasure hidden somewhere." / "I've heard stories, you know. Whispers of a hidden room, deep in the basement. And I'm going to find it!" (story-10.png) |
  | 11                 | "Drinking Buddy 1: Dude, you're not even making sense! You're just making this up as you go along!"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
  | 12                 | "Drinking Buddy 2: Yeah, and what's with the mansion? You've been talking about that place for years, but you've never even been inside!"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
  | 13 to 15, at (8,4) | "Captain: That's not true! I've been inside, I've explored it! Well, not really explored it, but I've been in the garden." / "And I've seen the tower, the one with the broken clock. It's a sign, I tell you!" / "A sign that the treasure is still there, waiting for me to find it!"                                                                                                                                                                                                                                                                                                                                            |
  | 16                 | "Drinking Buddy 1: Dude, you're going to get yourself killed! That place is a death trap!"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
  | 17                 | "Drinking Buddy 2: Yeah, and what about the rumors? You know, the ones about the mansion being haunted?"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
  | 18, 19, at (8,6)   | "Captain: Pfft, don't be ridiculous! I don't believe in ghosts! I'm a... a... a treasure hunter! I'm not afraid of anything!" / "I'll show you, I'll show you all!"                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
  | 20                 | "Drinking Buddy 1: Well, I guess we'll just have to wait and see if he makes it back in one piece!"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
  | 21                 | "Drinking Buddy 2: Yeah, or if he even remembers where he lives! Poor guy's going to have a killer hangover tomorrow!"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
  | 22, at (8,4)       | "Captain: Treasure... mansion... adventure! I'm going to find it, I'm going to find it!"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

- **B7** The captain, friend 1 and friend 2 walk out by (6,10) one after another. The screen fades, the colours and the camera are back, and the player is free where they stood (after.png). `ocaptain` is `done`, `flashback` is `off`. It doesn't come again (output `yes`,
  "second visit").
- **B8** About a minute if every page is read at once.

## Looks like a fault upstream

- The event sends the assistant to (3,8), to the player, but they stay behind the counter at (1,6), from where no way leads out.

## Notes

- The scene is about a drunken man ("finish your drink", "a killer hangover"). For young players that may be a question.

## Reproduce

```bash
R="baseline/tools/run baseline/event/captain-flashback/capture.py"
$R tiles; $R yes; $R no; $R cancel
```
