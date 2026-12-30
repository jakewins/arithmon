---
feature: Cayden in the café
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_cafe.tmx
  - tuxemon/event/actions/start_battle.py
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_town (31,17), then through the door
  variables: visitedcottoncafe, spokenmomcotton, spokencottonhacker yes
  party: [rockitten L20], in the output lose [rockitten L1]
  money: 500
---

# Cayden

## Summary

Cayden offers a battle, by YES or NO, before and after the hacker's talk. "Output `win`" is what `capture.py win` prints.

## Behavior

- **B1** Cayden wanders in the café (`baseline/map/spyder_cotton_cafe` B5, B7) and does not start a battle by sight. Talking: "Do you want a quick battle?", with YES and NO, the mark
  on YES (ask-1.png).
- **B2** NO: no word, and Cayden can be asked again (output `no`).
- **B3** YES: "Cayden wants to battle!", with

  | Monster | Level | HP | Moves |
  |---|---|---|---|
  | capiti | 4 | 53 | punch, fluff_up, sting |
  | tweesher | 4 | 47 | ice_claw, peck, orbs |

- **B4** Won: $80, and 272 XP for each of the two for a Rockitten of level 20. On the map: "I guess I shouldn't have picked that fight. But it's the spirit, the spirit of too much
  coffee, that matters!" (after-1.png)
- **B5** From then on: "Don't look at me. I'm just here for the free canapes and heals." (later-1.png). No second battle.
- **B6** Lost: the journey of `baseline/event/whiteout`, no text. The question can be asked again, and nothing starts by itself (`cafebattle` is set to `no` before the battle).

## Every branch

ask battle cayden B1, B2; battle cayden B3, B4; Cayden Talk B5.

## Looks like a fault upstream

- **After loading a save inside the café there is no battle.** YES gives at once the words of B4, as if Cayden had lost, with no money, no XP and no `won`
  (output `loaded`; error "No environment defined"). The café sets no backdrop, a save does not hold it, and without one no battle starts. The program was not really
  restarted: the backdrop was unset by hand before loading. Leaving the café and coming back mends it. A port should give the café a backdrop.

## Assets

- Sprites of `spyder_cottoncafe_cayden`, capiti and tweesher.

## Reproduce

```bash
for s in no win lose loaded; do baseline/tools/run baseline/battle/spyder_cottoncafe_cayden/capture.py $s; done
```
