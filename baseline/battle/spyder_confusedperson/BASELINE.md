---
feature: The confused person of Cotton Town
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_town.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_town
  tile: [8, 33]
  variables: spokencottonhacker yes
  party: [rockitten L20], in the output lose [rockitten L1]
  money: 500
---

# The confused person

## Summary

A lost traveller at (6,33) offers a battle, by YES or NO. It is no trainer who sees the player. "Output `win`" is what `capture.py win` prints.

## Behavior

- **B1** `spyder_confusedperson`, called "Confused Guy", stands at (6,33) until `dragonscavedrokoro` is `yes`. There is no line of sight: only talking starts it, from all
  four sides.
- **B2** The talk (ask-1.png, ask-2.png, choice.png): "This guy won't let me through! I can't figure out how to get out of town! If I win, you have to tell me how!", then
  "If I lose... the same!", then YES and NO with the mark on YES.
- **B3** NO: no further word. The same talk comes again (output `no`).
- **B4** YES: "Confused Guy wants to battle!" with, in this order:

  | Monster | Level | HP | Moves |
  |---|---|---|---|
  | pairagrin | 2 | 47 | peck, whirlwind |
  | capiti | 2 | 41 | punch, fluff_up |

- **B5** Won: $40, and 20 XP for each of the two for a Rockitten of level 20. Then on the map: "Oh, you say there is another way out on the opposite side of town? Just go right and go
  straight past the heal center? Thanks!" (after-1.png)
- **B6** After that each talk gives only that text, and there is no second battle (later-1.png).
- **B7** Lost: the journey of `baseline/event/whiteout`, with no text on the map.

## Every branch

Talk to confused B2; Battle confused B4, B5; Talk less confused later B6; Create confused B1.

## Looks like a fault upstream

- **After a loss the battle starts again by itself.** `confusedchoice` stays `yes`, and the event has no other condition. The player who comes back to Cotton Town, on any tile, is in the
  battle at once, without a word or a question, until it is won (output `lose`: put at (20,30), with the two monsters again). A port should forget the answer when the battle starts.
- During the journey after the loss the event tries again at every frame: eight errors "Cannot start battle, Red's monsters are all DEAD."
- The advice "go right and past the heal center" is the player's own, given back as a question.

## Notes

- `errors` in the output `lose` has those eight lines and no others.

## Assets

- Sprites of `spyder_confusedperson`, pairagrin and capiti.

## Reproduce

```bash
for s in no win lose; do baseline/tools/run baseline/battle/spyder_confusedperson/capture.py $s; done
```
