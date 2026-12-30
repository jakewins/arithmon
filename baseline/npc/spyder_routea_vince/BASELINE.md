---
feature: Vince, who fights the third time
kind: npc
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_routea.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_routea
  tile: [5, 18]
  facing: left
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60]], for the loss [[rockitten, 5]]
---

# Vince

## Summary

Vince wants to be left alone. The third talk is a fight. The player can leave him alone.

"Output `talk`" is what `capture.py talk` prints, and so on.

## Behavior

- **B1** Vince stands at (4,18), facing right (standing.png). The player can speak to him from (5,18) and from (4,19).
- **B2** The talks (output `talk`):

  | Talk        | Text                                                               | Then                          |
  | ----------- | ------------------------------------------------------------------ | ----------------------------- |
  | 1           | "I love to just sit by myself in the park and read."               | `vincefirst:yes`              |
  | 2           | "... Just me, alone in nature."                                    | `vincesecond:yes`             |
  | 3           | "... Gee, you really can't take a hint can you kid?" (talk3-1.png) | battle: **Sapsnap 18**        |
  | after a win | "Oh golly, my spine is broken! On my book, I mean."                | the same each time, no battle |

- **B3** The count is kept when the player goes to another map between two talks.
- **B4** The win gives $180, and the last text comes right after the battle.
- **B5** After a loss the player wakes at the last place with the same money, without a word of Vince. The next talk is the third again, with the battle (output `loss`).

## Reproduce

```bash
R="baseline/tools/run baseline/npc/spyder_routea_vince/capture.py"
$R talk; $R loss
```
