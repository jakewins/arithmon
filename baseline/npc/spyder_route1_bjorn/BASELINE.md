---
feature: Bjorn, the beachcomber on Route 1
kind: npc
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route1.tmx
  - mods/tuxemon/db/npc/spyder_route1_npcs.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route1
  tile: [20, 18]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 5]]
---

# Bjorn on Route 1

## Summary

Bjorn wanders over Route 1 and tells the player how to run. He never fights. "Output `talk`" is what `capture.py talk`
prints, and so on. The random battles were switched off for the captures.

## Behavior

- **B1** He is made at (13,11) each time the map loads, and takes his first step in the same moment. With six seeds he was on
  (13,12), (12,11) or (14,11) half a second later (outputs `talk`, `start`). So (13,11) is where he starts and
  (13,12) is only where one export found him: `baseline/map/spyder_route1/walkability.json`.
- **B2** The name is Bjorn and the sprite `beachcomber`: brown hair, orange shirt (talk-1.png).
- **B3** He takes one step a second in a random direction and has no box, so he can get to all 284 tiles of the middle part of
  the map. How characters wander is in `baseline/mechanic/wandering` (from trees/npcs).
- **B4** He speaks only when the player presses A next to him. He does not see or stop the player who walks by.
- **B5** Two pages: "To run, just hold down the SHIFT key." and "Look! I'm free as an ELOFLY!" (talk-1.png, talk-2.png). He
  turns to the player.
- **B6** Six talks in a row gave the same two pages (output `talk`).
- **B7** No battle follows, he has no monsters, no variable changes, and there is no sound (output `talk`).
- **B8** After the text he stands still as long as the player looks at him: for 5 seconds in five talks of six. In the
  other one a step began as the text ended, and he walked on.
- **B9** When the player looks away, he takes his next step within a second, at walking speed.
- **B10** He is the same with `seentimber` and with `captainreturns` (output `states`). His two events ask for no
  variable, so no state of the story changes him (spyder_route1.tmx).

At the foot of a ledge (output `ledge`):

- **B11** With him on (13,11), a player on (13,9) who presses down gets onto the ledge, (13,10), and no further
  (ledge.png). No direction is open from there, because nobody can climb back.
- **B12** While the player looks down at him, he does not move: 20 seconds were recorded. A gives his two pages.
- **B13** The player gets free by a press of another arrow key, which only turns the player. He left after 48 frames,
  and the step down then worked. So he can hold up a player, but does not shut anybody in for good.
- **B14** By the steps in walkability.json the same can happen on each tile of the three ledges, and on (12,18) with him on
  (13,18). No other tile of the middle part depends on one tile. Computed, not observed.

## Looks like a fault upstream

- `char_run` after the text has no effect: he does not run away, and his next steps have the normal pace (B9). It
  sets a speed that is lost, because he stands still at that moment.
- B12: a player who does not think of turning looks stuck on the ledge.

## Assets

- mods/tuxemon/sprites/beachcomber.png

## Reproduce

```bash
R="baseline/tools/run baseline/npc/spyder_route1_bjorn/capture.py"
$R talk; $R states; $R ledge
for seed in 1 2 3 4 5; do $R start $seed; done
```
