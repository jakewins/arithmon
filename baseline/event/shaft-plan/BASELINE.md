---
feature: Shaft hands over an egg near the inn
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route3.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route3
  tile: [4, 5] facing down, or [5, 7] facing up
  variables: driver default (`POST_INTRO`), so `shaftscheme` is not set
---

# Shaft's plan

## Summary

Near the inn the player sees Zoolander meet an agent. An egg lies between them. It hatches, and a small blue dragon flies away.
It happens once. Zoolander is gone from the route after it.

"Output `timing`" is what `capture.py timing` prints, and so on.

## Behavior

- **B1** It starts when the player steps on (4,6) or (5,6), whatever the direction (outputs `4 down`, `5 up`; start.png). The controls lock. There is no way around the two tiles.
- **B2** Order, in frames of 1/60 s from the start, where the player reads at once (output `timing`):

  | Frame | What                                                                                                                                                                                                                                                                                                 |
  | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | 1     | Zoolander disappears from (5,20) and appears at (11,11), walking up. She goes by (11,6) and (12,5) to (13,5)                                                                                                                                                                                         |
  | 126   | She turns left. The agent, Ryland, comes from (11,11) up to (11,5)                                                                                                                                                                                                                                   |
  | 222   | The agent turns right, the player too. Six pages (talk.png)                                                                                                                                                                                                                                          |
  | 576   | The pages are done. A white egg lies on the ground between the two, breaks after about one second, and a small blue dragon rises, circles to the left and flies off to the top. The shell stays until the end of the animation (egg-005 to egg-260.png, the number is the frame after the last page) |
  | 928   | One more page (come-with-me.png)                                                                                                                                                                                                                                                                     |
  | 1021  | The agent walks down to (11,11) and is gone, then Zoolander the same way                                                                                                                                                                                                                             |
  | 1237  | The controls are free                                                                                                                                                                                                                                                                                |

- **B3** The pages:
  1. "AGENT: What happened to the excavation?"
  2. "SHAFT BOSS ZOOLANDER: We got ... interrupted. By ... a kid."
  3. "AGENT: A kid?!"
  4. "ZOOLANDER: But we did manage to recover one ..."
  5. "AGENT: Hush! You know that's top secret. Alright, hand it over and scram!"
  6. "ZOOLANDER: Okay, here ... uh!"
  7. after the dragon: "AGENT: What the?! Come with me, you can explain this to HQ!"
- **B4** No sound at all, and the music goes on. The screen does not shake or flash.
- **B5** Afterwards `shaftscheme:yes`. The player stands where they were, facing right. Both tiles do nothing more (output, "again").
- **B6** Zoolander is not at (5,20) any more, also after another map (output, "after another map").

## Notes

- The hammer can't be missed: from Leather Town the two tiles are behind the boulder, and only Zoolander's hammer breaks it.
- After the scene the ground is bare (after.png).
- The agent has the look of the rookie, `spyderrookie`.
- There is no explosion, as the story said at first: it is the animation `dragonbirth`, once, without a sound.

## Assets

- `mods/tuxemon/animations/tileset/dragonbirth.png`

## Reproduce

```bash
for a in "4 down" "5 up" timing; do baseline/tools/run baseline/event/shaft-plan/capture.py $a; done
```
