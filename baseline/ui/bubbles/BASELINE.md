---
feature: Bubbles above characters (set_bubble)
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/set_bubble.py
setup:
  map: spyder_candy_inn2
  tile: [5, 6]
  variables: { beeevent: done }
  party: [[budaye, 5]]
---

# Bubbles

## Summary

`set_bubble <character>,<name>` shows a small picture above a character until `set_bubble <character>`.

## Behavior

- **B1** There are 12 pictures of 16x16: angry, confused, dots, drop, exclamation, fireworks, heart, money, note, question, sleep, tuxeball (player-*.png).
- **B2** The bubble is centered above the character, its bottom just above the head (player-exclamation, npc).
- **B3** `set_layer` tints the bubble too (tinted).
- **B4** An invisible player keeps the bubble (invisible).
- **B5** During a step the bubble does not slide. It is above the tile that the position rounds down to: going left or up it is ahead of the character, going right or down it waits until the step ends (walking-left, walking-right; driver output).
- **B6** `set_bubble player` removes it (removed).
- **B7** The player keeps the bubble on the next map (next-map). It is above the player's tile there and moves with the player.
- **B8** After `remove_npc`, the bubble and also the picture of the character were still on the screen 60 frames later (npc-removed). The player stood next to the character. This looks like an upstream fault, not a design.

From source, not observed: no scene of the campaign moves a character with a bubble, changes the map with one, or removes a character with one.

## Assets

- `mods/tuxemon/gfx/bubbles/*.png`. Ours: `public/assets/ui/bubbles/`

## Reproduce

`baseline/tools/run baseline/ui/bubbles/capture.py`
