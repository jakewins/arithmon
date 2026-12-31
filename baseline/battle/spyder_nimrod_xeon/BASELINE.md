---
feature: Xeon and the trainers of Nimrod's upper floors
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_nimrod_middle.tmx
  - mods/tuxemon/maps/spyder_nimrod_top.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_nimrod_middle, spyder_nimrod_top
  tile: [2, 3]
  facing: down
  variables: driver default (`POST_INTRO`); for Argon also `zircon_argon:done`, `zircon_vs_argon:done`
  party: [[rockitten, 90], [nut, 90]], for the losses [[rockitten, 5]]
---

# Xeon and the trainers of Nimrod's upper floors

## Summary

Eleven fights at level 16 to 30. Six can't be avoided, in this order: Justice, Mace, Zircon, Argon, and Xeon and the Chrome Robo.

"Output `win xeon`" is what `capture.py win xeon` prints, and so on.

## Behavior

- **B1** Each fights when the player steps onto a tile of their sight, or when spoken to (Thatcher only then); by sight the trainer or the player walks up first (outputs `win`):

  | Who             | Floor  | Stands  | Sees        | Team                               | Money |
  | --------------- | ------ | ------- | ----------- | ---------------------------------- | ----- |
  | **Justice**     | top    | (14,16) | (15..17,16) | Ghosteeth 16, Ghosteeth 16         | $320  |
  | **Mace**        | top    | (15,11) | (16..17,11) | Embazook 20, AV8R 20, Komodraw 25  | $650  |
  | **Zircon**      | top    | (11,10) | (11,11..12) | Dark Robo 25                       | $250  |
  | Maverick        | top    | (8,8)   | (9..10,8)   | AV8R 25                            | $250  |
  | **Argon**       | middle | (13,9)  | (14,9)      | Chrome Robo 25                     | $250  |
  | **Xeon**        | middle | (10,15) | (10,11..14) | Xeon 20                            | $200  |
  | **Chrome Robo** | middle | (9,11)  | (9,12..15)  | Chrome Robo 20                     | $200  |
  | Honor           | middle | (15,4)  | (12..14,4)  | Embazook 20, Sharpfin 20           | $400  |
  | Thatcher        | middle | (3,9)   | nothing     | Squabbit 20, Viviteel 25           | $450  |
  | Antimony        | middle | (4,11)  | (4,12)      | Komodraw 30                        | $300  |
  | Archer          | middle | (3,13)  | (4,13)      | Sharpfin 20, AV8R 20, Grimachin 20 | $600  |

- **B2** Texts:

  | Who         | Before                                                                                                                         | After a win                                                       |
  | ----------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
  | Justice     | "Ask not for whom Ghosteeth tolls!"                                                                                            | "It tolls for me."                                                |
  | Mace        | "I want to quit and become a musician."                                                                                        | "I'll call my band, "Machine Gun Fellows"."                       |
  | Zircon      | "If you truly loved tuxemon, you would support us replacing them in war with robos."                                           | "I wish I'd replaced my tuxemon with robos."                      |
  | Maverick    | "At night I play guitar by myself."                                                                                            | "I wish I knew someone I could play music with."                  |
  | Argon       | "We fight wars with humans and tuxemon. Many dead, many more injured. Using robos instead is the only moral course of action." | "I knew I wouldn't be able to convince you."                      |
  | Xeon        | "Whoo ... burr ... target acquired" (xeon-before-1.png)                                                                        | "... Daisy, Daisy, give me your answer do ..." (xeon-after-1.png) |
  | Chrome Robo | "Boop beep"                                                                                                                    | "Shoop dee doo woop"                                              |
  | Honor       | "Don't you dare touch those prototypes!"                                                                                       | "Leave those prototypes alone!"                                   |
  | Thatcher    | "Woo-wee. Look at that. Those protesters won't know what hit them."                                                            | "No comment."                                                     |
  | Antimony    | "Oh god, you destroyed the prototypes. We were just about to start mass production."                                           | "Years of work, down the drain in minutes."                       |
  | Archer      | "How's the fusion technology coming along? We ... Wait, you're not from Greenwash!"                                            | "Keep your mouth shut, okay?"                                     |

- **B3** Pictures of the battles: xeon-battle.png, chromerobo-battle.png.
- **B4** After a win nobody fights again; they say the text after a win. Xeon and the Chrome Robo say it once and are gone (`baseline/map/spyder_nimrod_middle` B3). Nobody heals.
- **B5** What comes right after the win over Argon: `baseline/event/argon-versus-zircon`.
- **B6** After a loss there are no words; the player wakes at the last place with the same money (outputs `lose xeon`, `lose argon`).

## Looks like a fault upstream

- **Whoever speaks to Xeon from the side gets no fight.** From (11,15), without having been seen, the player hears only "... Daisy, Daisy, give me your answer do ..." (xeon-spoken-to-1.png); Xeon vanishes and is back at once at (10,15) (output `talk xeon 11,15`; upstream logs "Cannot start battle, Xeon has no monsters!"). The event for speaking lacks the monster and the first text. By sight Xeon fights as in B1. Only somebody who has already passed columns 9 and 10 gets to (11,15) unseen. Recommendation: spoken to, Xeon does the same as by sight.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_nimrod_xeon/capture.py"
for n in justice mace zircon maverick argon xeon chromerobo honour thatcher antimony archer; do $R win $n; done
$R lose xeon; $R lose argon; $R talk xeon 11,15
```
