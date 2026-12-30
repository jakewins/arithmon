---
feature: The player's card and the page about the party
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/character.py
  - tuxemon/states/party.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  scale: 5
---

# Player's card and party page

## Summary

PLAYER in the pause menu opens a card with the player's picture and numbers. Right turns to a page about the party.

Output `x` is what `capture.py x` prints. Boxes are left, top, width and height of the visible letters in the
256x144 screen, measured at scale 5. "a" is confirm, "b" cancel and "menu" the menu key (Escape).

## Behavior

- **B1** The card has the player's battle picture on the left and lines on the right: "Tuxepedia: 0.3%!", the name in
  capitals with a line under it, "Wallet: $ 500", "Seen 1 out of 393", "Caught 1 out of 393", "Total Playtime: 0h 0m",
  "Walked 0.0 km" (card-one.png; full: boxes).
- **B2** Seen counts the caught ones too: 3 seen and 6 caught give "Seen 9" and "Caught 6" (long).
- **B3** With an empty tuxepedia the numbers are "-": "Tuxepedia: -%!", "Seen - out of -" (start.png).
- **B4** After the first battle there is a line "Battles: 3 (W1 D1 L1)": won, draw, lost (full: card-walked).
- **B5** 100 steps are 0.1 km. With imperial units it is miles (full; long: "party-imperial").
- **B6** The highest values fit: 15 wide letters, "$999999999", "123h 45m", "1234.57 km" and 100 battles
  (card-long-full.png).
- **B7** With a monster, right opens the party page, and left on that page comes back. Up, down and the other side do
  nothing. Without monsters right does nothing, and the background has no edge to turn (start.png, card-one.png).
- **B8** Confirm, cancel and the menu key close either page, back to the pause menu on PLAYER (start, full).
- **B9** The party page has "Party", highest, average and lowest level, "Alignment: Earth" (the most common type), and
  on the right a line for each monster, "ROCKITTEN traveled 0.01 km", the one that walked most first
  (party-one.png, party-walked.png).
- **B10** With the friendship scroll it also has "Bond" with a bar for each monster, without a number
  (party-walked.png). The bars come only after the first step; the title is there at once (party.py).
- **B11** Six monsters with the longest names fit (party-long-full.png).
- **B12** All keys here are silent.

## Looks like a fault upstream

- The letters are 3 pixels high in the 256x144 screen, so the lines can be read only on a larger display
  (compare card-one.png with card-long-full.png).
- Nothing on the card says that right turns the page, only the open edge of the paper.
- "Tuxepedia: 0.3%!" has a "!" after each number, also after "-%".

## Assets

- `mods/tuxemon/gfx/ui/background/player_info.png`
- `mods/tuxemon/gfx/ui/background/player_info1.png`
- `mods/tuxemon/gfx/ui/background/player_info2.png`
- `mods/tuxemon/gfx/sprites/player/adventurer.png`

## Reproduce

```bash
for part in start full long; do baseline/tools/run baseline/ui/player-card/capture.py $part; done
```
