---
feature: Icons of statuses
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/ui/combat_status.py
  - tuxemon/states/monster_menu.py
  - mods/tuxemon/gfx/ui/icons/status
setup:
  party: [[rockitten, 10], [budaye, 10], [budaye, 9]]
  foe: rockat of level 10
---

# Icons of statuses

## Behavior

- **B1** In battle an icon stands before the health bar of each monster that has a status: ![](battle-poison-and-hardshell.png)
- **B2** The icon comes or goes when the texts of the turn have been shown.
- **B3** In the party, in and out of battle, the icon stands after the name: ![](choose-monster.png)
  After a battle with poison it was still kept (`battle/status-damage` B10), but the shot of the party has none in its
  slot: ![](party-poison.png)

## Ours by design

- Our own drawings of 9 by 9 pixels, green for good statuses and red for bad ones.
- The icon stands after the health bar in battle, and beside the level in the party. It changes with the text.

## Assets

Upstream's `ATTRIBUTIONS.md` names no source for `gfx/ui/icons/status`, so its files are not used.

## Reproduce

`baseline/tools/run baseline/ui/status-icons/capture.py <battle or party>`.
