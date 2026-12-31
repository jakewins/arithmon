---
feature: Riddler Thri, and Billie at the top of the dojo
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dojo4.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_dojo4
  tile: [11, 5]
  facing: up
  variables: driver default (`POST_INTRO`); for Billie with `dojothrimonster:yes`
  party: [[rockitten, 90], [nut, 90]], for the losses [[rockitten, 5]]
---

# Riddler Thri, and Billie at the top of the dojo

## Summary

Two fights in a row, with no healing between them. Thri has to be won for the gift, and Billie comes right after it.

"Output `thri win`" is what `capture.py thri win` prints, and so on.

## Behavior

- **B1** Thri, spoken to: "Congratulations, you have proven yourself an excellent trainer." / "You will face only one further adversary: me!" (which is not so, see B5), then the battle: **Sampsage 35, Sampsack 35** (thri-battle.png).
- **B2** After a win: $700 and the question of `baseline/event/thris-gift`. The monsters are **not** healed (output `thri win`).
- **B3** After a win and the answer Thri says nothing any more (outputs of `baseline/event/thris-gift/capture.py`).
- **B4** After a loss the player wakes at the last place with the same money: see the first fault.
- **B5** Billie, on the first step onto (5..18,6) with the gift taken: the player stops, Billie appears at the stairs (10,9), walks up to the tile below the player (3 to 5 seconds) and says "Hey cheapskate! I'm training here too. You know, this Tuxepedia thing isn't half bad." / "I bet you only like it cos it's free, though." (billie-before-1.png), then the battle (billie-battle.png):

  | Monster                                                                                                                                   | Level |        |
  | ----------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------ |
  | what Billie took, one form on (`baseline/map/spyder_dojo4` B6): Bamboon; Bigfin, Grintrock, Eruptibus, Miaownolith; Foxfire stays Foxfire | 34    | male   |
  | Eyesore                                                                                                                                   | 30    | female |
  | Cardiwing                                                                                                                                 | 30    | female |
  | Viviphyta                                                                                                                                 | 30    | male   |

- **B6** After a win: $1,240, "Hmmm, I can tell from your Tuxepedia edits that you know your stuff." / "Billie has added their tuxemon data to TUXEPEDIA." (billie-after-2.png). Billie walks to the stairs and is gone. `dojobillie` is `yes`. In the Tuxepedia **Eyesore, Cardiwing, Vivipere, Viviphyta, Eyenemy and Cardiling are now marked as seen** (output `billie 11 win`).
- **B7** After a loss to Billie: no words, the player wakes at the last place and is free, with the same money. `dojobillie` is not set and the six are not marked (output `billie 5 lose`). Billie comes again only if the player climbs back up here and crosses the line. Nothing later asks for `dojobillie` (from source, not observed: no other map reads it).

## Looks like a fault upstream

- **After a loss to Thri the question comes anyway, in the centre**: "STRENGTH" or "STRATEGY" without a word of explanation (thri-lost.png). Whoever answers there gets Sampsack or Sampsage on the next visit to the top floor, without having beaten Thri, and Thri still fights (output `thri lose`). Recommendation: after a loss nothing is asked and nothing is given.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_dojo_thri/capture.py"
$R thri win; $R thri lose; $R billie 11 win; $R billie 5 lose
for v in foxfire dollfin ignibus grintot memnomnom; do $R billie 18 win $v; done
```
