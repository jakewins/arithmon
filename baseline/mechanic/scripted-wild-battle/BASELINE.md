---
feature: Wild battles that an event starts, the dice, and the daily gift
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/wild_encounter.py
  - tuxemon/event/actions/random_integer.py
  - tuxemon/event/actions/set_random_variable.py
  - tuxemon/event/conditions/cooldown_days.py
  - tuxemon/event/eventengine.py
  - mods/tuxemon/maps/spyder_dragonscave.tmx
  - mods/tuxemon/maps/spyder_dryadsgrove.tmx
  - mods/tuxemon/maps/spyder_datacenter.tmx
  - mods/tuxemon/maps/spyder_scoop4.tmx
  - mods/tuxemon/maps/spyder_candy_town.tmx
setup:
  map: the map of each scene, see PLACES in capture.py
  variables: driver default (`POST_INTRO`); kernelquest yes for `kernel`
  party: [[rockitten, 80], [nut, 30]]; rockitten 5 for `lose`
  items: 60 tuxeballs
---

# Wild battles that an event starts, and the dice

## Summary

`wild_encounter` starts a battle with one wild monster of a fixed level. The event waits for the end of the battle and then
goes on in the same way, whether the player won, caught the monster, ran or lost.

"Output `drokoro win`" is what `capture.py drokoro win` prints, and so on.

## Behavior

### The battle

- **B1** These start one in the campaign, all with an experience factor of 3 (read; the four with a mark were played):

  | Monster                  | Map                | Started by                              | Text before                                               | Afterwards the event sets                        | Played    |
  | ------------------------ | ------------------ | --------------------------------------- | --------------------------------------------------------- | ------------------------------------------------ | --------- |
  | Drokoro 50               | spyder_dragonscave | A, facing (12..17,2) or (13..16,3..4)   | "Rawr!"                                                   | `dragonscavedrokoro:yes`, Drokoro gone           | yes       |
  | Volcoli 50               | spyder_dryadsgrove | A, facing (6..7,18..19)                 | "Bree! Bree!"                                             | `dryadsgrovevolcoli:yes`, Volcoli gone           | yes       |
  | Kernel 50                | spyder_datacenter  | A, facing (7,3)                         | "Pid: 0, comm: swapper Tainted: T U" and three more pages | `kernelquest:done`                               | yes       |
  | Lapinou 30, three times  | spyder_scoop4      | talking                                 | "Aiya!"                                                   | "Mhm ah!", then `scooplapinoua:yes` (b, c), gone | the first |
  | Cochini 30, three times  | spyder_scoop4      | talking                                 | `spyder_scoop_cochini1`                                   | `scoopcochinia:yes` (b, c), gone                 | no        |
  | Sludgehog 40             | spyder_scoop4      | talking to Landrace                     | `spyder_scoop_landrace1`                                  | `scooplandrace:yes` and a scene                  | no        |
  | Blasdoor 40, seven times | spyder_datacenter  | a wrong answer at a computer; see Notes | `generic_wrong`                                           | `datascreen1:yes` to `datascreen7:yes`           | no        |

- **B2** It is a wild battle: the menu has FIGHT, TUXEMON, ITEM and RUN. Tuxeballs and running work (\*-battle.png).
- **B3** The monster has the experience of its level and no money. Winning pays nothing (outputs `win`).
- **B4** The experience for a win is multiplied by the factor. A level 20 Aardorn gives 400 with 1 or none, 1200 with 3 (outputs `factor`).
  Drokoro, Volcoli and Kernel give 7500, Lapinou 2700.
- **B5** The money factor changes nothing: with 2 a win still pays nothing (output `factor 3 2`).

### After it

- **B6** For all four monsters that were played the rest of the event runs after every end that was tried (outputs):

  | End   | Experience | The rest of the event            | Then                                                     |
  | ----- | ---------- | -------------------------------- | -------------------------------------------------------- |
  | win   | as in B4   | runs                             | the player stands where they were                        |
  | catch | none       | runs                             | the same; the monster is in the party with the HP it had |
  | run   | none       | runs                             | the same; `battle_last_result` is `run`                  |
  | lose  | none       | runs, but its texts are not seen | the journey of `baseline/event/whiteout`, healed         |

  So **Drokoro is gone for good after running or losing**, and its variable opens the tunnel (drokoro-after-run.png). Played: all
  four ends for Drokoro and Lapinou, win and run for Volcoli and Kernel.

- **B7** A win, a catch and a loss leave `battle_last_result` unset. All leave `battle_last_monster_name`, `_level` and `_type`. Drokoro's
  type was `fire` in three runs and `wood` in the lost one, in which it had used Chameleon.
- **B8** With a team that has fainted no battle starts, but the rest of the event runs: Drokoro is gone without a fight (output
  `drokoro fainted`, HP set by hand; whether a player can come here like that in play was not tried).
- **B9** After Kernel, Billie's scene starts at once, after a win and after running (outputs `kernel win`, `kernel run`).

### The other options

- **B10** The fifth value is a background, and it does nothing: with `cave` on a map set to `grass` the battle is on grass
  (environment.png, output `options`). All campaign maps set the same background themselves, so nobody sees it.
- **B11** The sixth value is the color of the flash before the battle, as `255:0:0`. Without it the flash is white (flash.png; white is read).
- **B12** The seventh value is an item that the monster holds (output `options item`: feather). The campaign uses neither the sixth nor the seventh.

### Dice

- **B13** `random_integer name,1,10` stores a whole number from 1 to 10, both ends included, each as likely as the others, as text. `3,3` always
  gives 3, and numbers below 0 work. With the bounds the wrong way round nothing is stored and an error is logged
  (output `dice`, 10,000 rolls each).
- **B14** `set_random_variable name,a:b:c:d` stores one of the words, each as likely as the others. A word given twice comes
  twice as often. `a=1:b=3` gives weights. A word without a weight, or with one that is no number, has weight 1 (output `dice`).

### The gardener in Candy Town

- **B15** Eliane stands at (5,1) in Candy Town. What is meant (output `gardener`, "forced", gardener-forced-\*.png): "Welcome to my market garden." /
  "I grow plants." / "Would you like me to harvest some crops for you?" / "Here, you have it.", then the name of the item in the
  middle of the screen. The item is a cureall, a restoration, a potion or a tea. A number from 1 to 10 is stored in
  `luckgiveegg`; with 9 she later brings an egg in spyder_candy_house3 (read).
- **B16** `cooldown_days 1,elianeflower` stores the day after today, and is true again from midnight on, not after 24 hours.
- **B17** **What a player sees is only "How did you enjoy the fruits of my labors?"** (gardener-1.png), at the first visit, on the
  same day, just after midnight, and 1, 2 and 9 days later. No gift ever came (output `gardener`). See below.

## Looks like a fault upstream

- **The gardener never gives anything** (B17). `cooldown_days` starts the wait as soon as it is asked and the wait is over. It is
  asked at every frame, before the check for the key. So the wait has started before the player can talk. The egg that
  depends on `luckgiveegg:9` cannot come either. The text "forced" comes only when the wait is deleted in the very
  frame of the key press. A port should start the wait when the gift is given.
- **Running from or losing to a monster that exists once takes it away for good** (B6). For Drokoro and Volcoli this may be meant,
  but nothing warns the player.
- **Kernel can be fought again and again.** The computer at (7,3) does not look at `kernelquest` (output `kernel run`, "A again").
- The fifth value, the background, is not used (B10), nor is the money factor (B5).

## Notes

- After a win on a map without music the battle music goes on: `baseline/mechanic/music`, B10.
- HP of the monsters were set to 1 to keep the runs short, and for `catch` the catch rate was set to 100.
- Six of the seven Blasdoor events ask one variable for two different values at once, so they cannot start. The seventh
  (PC7) asks for `tallest:snarlon` twice, which is also the condition of the right answer (read; the map has its own story).
- In spyder_scoop4 the second Lapinou is made at (2,4), on top of the first; its event lies at (10,16) (read).

## Assets

None.

## Reproduce

```bash
R="baseline/tools/run baseline/mechanic/scripted-wild-battle/capture.py"
for how in win catch run lose; do $R drokoro $how; $R lapinou $how; done; $R drokoro fainted
for how in win run; do $R volcoli $how; $R kernel $how; done
$R factor none none; $R factor 1 none; $R factor 3 none; $R factor 3 2
$R options; $R options item; $R dice; $R gardener
```
