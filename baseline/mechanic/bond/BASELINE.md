---
feature: Bond and step counting
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder.yaml
  - mods/config_monster.yaml
  - tuxemon/monster/bond.py
  - tuxemon/step_tracker.py
  - tuxemon/entity/steps.py
  - tuxemon/combat/reward_system.py
  - tuxemon/event/actions/modify_monster_bond.py
  - tuxemon/event/actions/add_step_tracker.py
  - tuxemon/event/conditions/step_tracker.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  items: friendship_scroll 1
---

# Bond and step counting

## Summary

Every monster has a bond from 0 to 100. It starts at 25 and rises by 3 for each opponent that the monster beats.
With the friendship scroll it also rises by 1 each time a counter of 1000 "steps" runs out, and falls by 10 when the
monster faints. The player sees it as a heart. In `spyder` it changes one thing in play: whether two kinds of
monster can evolve. The counter does not count steps as a player would: see the faults.

Output `x` is what `capture.py x` prints.

## Behavior

### Where a bond starts

- **B1** By how the monster came to the player (start, trade, buy; captured in `baseline/item/tuxeball`):

  | How | Bond | Experience in battle |
  | --- | --- | --- |
  | the first monster, or `add_monster` in an event | 25 | x 1 |
  | caught | 25 | x 1 |
  | traded (`trading`, 8 trades in Flower City, Candy Town and Timber Town) | 10 | x 1.5 |
  | bought (pet shop in Flower City) | 20 | x 0.9 |
  | `set_monster_attribute ...,acquisition,traded` (Ruff) | stays 25 | x 1.5 |
  | `set_monster_attribute ...,acquisition,gifted` (Botbot) | stays 25 | x 1.2 |

- **B2** The same battle gives 100, 120 and 150 points of experience for unknown, gifted and traded (experience).

### What changes it

- **B3** Beating an opponent: +3 for each monster that took part, with or without the scroll. Others in the party get
  nothing (battle scroll, battle none: 25, 28, 31).
- **B4** Fainting: -10, only with the scroll in the bag (battle scroll: 31 to 21 and 25 to 15; battle none: no change).
- **B5** The 1000 steps: +1 for each monster in the party, only with the scroll (steps).
- **B6** It stays between 0 and 100 (floor). No text, sound or picture says that it changed (steps).

### The counter

- **B7** The scroll comes from the first fight (`baseline/battle/first_fight_billie`, B8). As soon as it is in the bag, the
  campaign adds a counter `steps_bonding` with 1000 and sets `start_bonding` to `yes` (steps: "the scroll").
- **B8** At 0 the bond rises, and in the same moment the counter is back at 1000 (steps: "3 left").
- **B9** Without the scroll there is no counter. A scroll that is gone stops the bonus; the counter stays (steps).
- **B10** The counter is saved, with what is left (load).

### What the player sees

- **B11** With the scroll, a heart in the corner of the picture on the monster's page. Without it, none
  (no-scroll.png; hearts):

  | Bond | Heart | Picture |
  | --- | --- | --- |
  | 0 to 20 | grey | bond-20.png |
  | 21 to 50 | a third red | bond-50.png |
  | 51 to 75 | two thirds red | bond-75.png |
  | 76 to 100 | red | bond-100.png |

- **B12** With the scroll, the player's card has a bar for each monster: `baseline/ui/player-card`, B10.

### What it does in play

- **B13** Fuzzlet, from the pet shop, evolves into Fuzzina at a level-up when its bond is above 80: at 81 it
  does, at 80 not (evolve fuzzlet).
- **B14** Dollfin, which may be the player's first monster, can evolve at a level-up when its bond is exactly 100
  (evolve dollfin; see the faults for what it becomes). At 99 nothing happens.
- **B15** Bond does not change experience, damage or obedience. The same battle gives 100 points at bond 0 and at
  bond 100 (experience). The source has no other use of it in battle.

## Looks like a fault upstream

- **The counter counts to the right and down, and back again to the left and up.** A step right or down takes 1
  off, a step left or up adds 1, so it can go above 1000 (steps: "left 1001.0"). After 1100 steps to and fro it had
  not moved (thousand). A player who walks around gets nothing for it.
- **What does move it is entering maps.** A teleport counts the difference in x + y between the two places, and
  every person who appears on the new map counts with its own x + y. Each arrival in Paper Town took 43 off for its
  people alone (doors: 924, 875, 838, 810, 752).
- **Other people's steps count too.** Billie walking 3 down took 3 off (people).
- **After a load the counter stands still for good**, also on another map (load: "921.0" throughout).
- **The bond itself is lost in a load**: it is 25 again, as recorded with STORY-0405 (load: 60 becomes 25).
- **The player's own steps, and those of the monsters, are counted once for each person on the map.** Two steps with
  two others there count as 6 (people). The steps on the player's card are therefore too high.
- **Dollfin with bond 100 becomes Bigfin**, not Delfeco, for which the bond is meant. The level-up finds Delfeco, but
  the question that follows takes the first evolution in the list, one that needs an item (evolve dollfin 100).
- A gifted Botbot and a traded Ruff keep bond 25. The data gives 30 for a gift and 10 for a trade, but setting the
  attribute does not set the bond (B1).
- After each round the campaign adds the counter a second time, and upstream logs "StepTracker ID 'steps_bonding'
  already exists." It does no harm (steps: "errors").

For our game the story asks for 1000 steps. That is what upstream means, not what it does.

## Not usable or not wanted for `spyder`

- Food that changes the bond by taste (+10, +5, 0, -5, -10), a least bond for evolved monsters (20 and 40), an
  experience bonus by bond, and the sentences "Rockitten adores Red" are in the source. No map or shop in the
  campaign gives the food, and no item uses the bonus (searched, not seen).

## Notes

- `set_step_tracker_milestone_shown` and trackers with other milestones are not used by the campaign.

## Assets

- `mods/tuxemon/gfx/ui/icons/bond/bond1.png`
- `mods/tuxemon/gfx/ui/icons/bond/bond2.png`
- `mods/tuxemon/gfx/ui/icons/bond/bond3.png`
- `mods/tuxemon/gfx/ui/icons/bond/bond4.png`

## Reproduce

```bash
B=baseline/mechanic/bond/capture.py
for a in steps thousand people doors load "battle scroll" "battle none" floor start hearts page trade buy \
  "evolve dollfin 99 9" "evolve dollfin 100 9" "evolve fuzzlet 80 20" "evolve fuzzlet 81 20"   "evolve vivipere 25 23 male" "evolve vivipere 25 23 female" \
  "experience unknown 0" "experience unknown 100" "experience gifted 25" "experience traded 25"; do
  baseline/tools/run $B $a
done
```
