---
feature: The last battle, against Beaverbrook
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_radiotower.tmx
setup:
  map: spyder_radiotower
  tile: [2, 17]
  variables: driver default (`POST_INTRO`), with `hospitalcure:yes` and `omnichannel1wall:yes`, the item `spyder_pass`
  party: [[rockitten, 100], [nut, 100]], for the loss [[rockitten, 5]]
---

# The last battle

Pictures and script: `baseline/map/spyder_radiotower`.

## Summary

Dante and Billie come and talk, but the player fights alone, against two monsters of level 55. After a loss the scene goes on as after a win, and can be tried again.

## Behavior

- **B1** It starts on any tile of (1..12,16), right after the lift. It can't be avoided.
- **B2** Dante appears at (3,18), Billie at (2,18), facing up. Pages (before-1.png, before-6.png, before-11.png):

  | Who         | Pages                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Then                                 |
  | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
  | Billie      | "Hey Red, hold up!" (the player's name) / "I've been thinking a lot about what you did for my tuxemon, and I have to admit, it got me thinking about my own priorities." / "I realized I've been too focused on my own goals, and I haven't been doing enough to help others." / "That's why I'm coming with you to take down those tuxemon thieves." / "We owe it to ourselves, our tuxemon, and the entire community to put a stop to their nefarious plans." | walks to (7,15), below Zoolander, up |
  | Dante       | "I've been watching you from the shop, and I have to say, I'm impressed." / "You've come a long way since you first got your tuxemon." / "I've been feeling a bit guilty, I'm the one who helped you get that tuxemon, and I feel like I've got a responsibility to help you see this through." / "Plus, I've got to admit, I'm a bit curious to see how this all plays out. So, I'm coming with you to take down those tuxemon thieves." / "Let's do this!"    | walks to (11,15), below Donald, up   |
  | Beaverbrook | "Aha, it's too late for you!" / "Just out of the birthing pit ... the perfect monsters!" / "The genes of Drokoro incubated in dragon eggs dug up by Shaft" / "... and fused with three killer robos designed by Nimrod." / "The power of teamwork ... and it's in my hands."                                                                                                                                                                                    | the player walks to (9,13)           |

- **B3** The time from the first step to the battle. A press while a page is being written shows the whole page, the next one turns it. The three walks, 8 seconds together, can't be hurried.

  | The player                       | Seconds  | Output    |
  | -------------------------------- | -------- | --------- |
  | waits until each page is written | 35 to 37 | `last`    |
  | taps twice a second              | 22       | `mash 30` |
  | taps ten times a second          | 11       | `mash 6`  |

- **B4** The battle: MK01 Alpha 55 (`mk01_alpha`: acid, platinum, crystal, lineage), then MK01 Beta 55 (`mk01_beta`: strike, crystal, undertaker, lineage). One at a time (battle.png), `music_battle_loop`. 1100 money.
- **B5** After it (after-1.png, after-3.png, after-5.png):

  | Who                                     | Pages                                                                                                                                                                                                            | Then                              |
  | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
  | Dante, at (9,14), the player turns down | "That was a close one! I'm just glad we were able to take down those thieves." / "You've got a bright future ahead of you, Red. Don't forget about me when you're a famous tuxemon master, okay?"                | walks to (3,18) and is gone       |
  | Billie, at (9,14)                       | "I'm proud of you, Red. You've come a long way since we first met." / "I think it's time for me to head back to Paper Town, but I'll never forget this adventure we shared."                                     | walks to (2,18) and is gone       |
  | Beaverbrook, the player turns up        | "No. It's not possible." / "Two upstarts, one with off-brand tuxemon, defeating my perfect creations." / "If I can just make it to my live radio interview, I'll command my enforcers to complete the takeover." | walks to (9,4), facing the studio |

- **B6** `kernelquest:yes`, and the player is free at (9,13). The line at y=16 does nothing any more. Beaverbrook, Zoolander and Donald stay, until the announcement or until the player leaves the map.
- **B7** Lost: all of B5 is played as after a win, about 20 seconds, `kernelquest:yes` too. Then the player wakes at the place stored before, with the money. Beaverbrook, Zoolander and Donald are there again, and B1 to B6 come again in full (output `loss`).
- **B8** With nobody in the party who can fight, the line does not start the scene. The player wakes at the stored place instead (output `fainted`).

## Every event

"Stop!" at y=16 and "Create Beaverbrook": B1 to B8. There is no choice.

## Looks like a fault upstream

- B7: the thanks for a win after a loss, and `kernelquest:yes`, which puts the PCs out of order before the win.
- Dante and Billie say they come along "to take down those tuxemon thieves", and don't fight.

## Assets

- `mods/tuxemon/gfx/sprites/battle/mk01_alpha-sheet.png`, `mk01_beta-sheet.png`

## Reproduce

`baseline/tools/run baseline/map/spyder_radiotower/capture.py last`, the same with `loss`, `fainted`, `mash 6` and `mash 30`.
