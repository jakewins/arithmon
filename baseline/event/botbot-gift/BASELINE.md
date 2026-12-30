---
feature: The maniac gives away his Botbot
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_wayfarer_inn1.tmx
  - tuxemon/event/actions/char_plague.py
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_wayfarer_inn1
  tile: [8, 2], facing down
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 9], [nut, 5]], for `full` with four squabbit 5
---

# The maniac's Botbot

## Summary

Wes at (8,3) offers his Botbot once. It comes with the spyderbite, and gives it to the whole party.

"Output `yes`" is what `capture.py yes` prints, and so on.

## Behavior

- **B1** "Hey, buddy, do you want my Botbot?" (asks-1.png), then YES or NO, with YES first (choice.png).
- **B2** YES: "I dunno how long I'm going to be stuck here, so it might as well get to explore with you." (yes-1.png). A **Botbot 10**, 134 HP, is in the party, with beam,
  levitate, strike and radiance, marked as a gift. No sound, no box with its name, and no question about a nickname.
- **B3** **Every monster in the party is infected** with the spyderbite afterwards, not only the Botbot (output `yes`, "after").
- **B4** With six monsters the Botbot goes to the box `Kennel` without a word. There it is healthy, and the six are infected (output `full`).
- **B5** NO: he says nothing. **He never asks again**: the offer is gone.
- **B6** From then on, after YES and after NO: "A little privacy, please!", also after another map.
- **B7** Variables: `quebotbot:yes` after the question, `wayfarer1_botbot` with the answer, `gotbotbot:yes` with the gift.
- **B8** A player with the name ApexPlayer gets it without the infection, and sees "Botbot" in the middle of the screen (output `cheat`; cheat-2.png).

## Looks like a fault upstream

- B3 and B4: `char_plague` works on the whole party. It misses the Botbot when that goes to the box. The plan was probably to make the gift ill.

## Decision needed

- The story asks for "given once and is infected". Should the rest of the party get ill too, as upstream does? The player is not warned.

## Reproduce

```bash
for a in yes no full cheat; do baseline/tools/run baseline/event/botbot-gift/capture.py $a; done
```
