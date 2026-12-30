---
feature: The player takes a first monster from a bin
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_town.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {dantebin: "yes", firstfightdue: null, firstfightend: null, mymonchoice: null}
  party: []
---

# The first monster

## Summary

Five bins stand behind the mart, each with one monster of level 5. The player looks at its page and says yes or no.
Yes gives the monster, and Billie comes at once. After that all five bins are silent.

"Output `bin rockitten`" is what `capture.py bin rockitten` prints, and so on.

## Behavior

- **B1** The bins, and the sides from which A opens each one on foot (`states.py bins` in
  `baseline/map/spyder_paper_town`):

  | Monster | Bin | From, facing |
  |---|---|---|
  | rockitten | (22,9), (22,10) | (22,8) down; (21,9) right; (23,9), (23,10) left |
  | lambert | (22,11), (22,12) | (23,11), (23,12) left; (22,13) up |
  | nut | (27,9), (28,9) | (27,8), (28,8) down; (26,9) right; (27,10), (28,10) up |
  | tweesher | (29,9), (30,9) | (29,8), (30,8) down; (31,9) left; (29,10), (30,10) up |
  | agnite | (30,11), (30,12) | (30,10) down; (29,11), (29,12) right; (31,11), (31,12) left; (30,13) up |

- **B2** A bin answers only to a player with an empty party. It does not ask for `dantebin`.
- **B3** A opens "There is something here..." (rockitten-there-1.png). The next A opens the monster's journal page
  (rockitten-journal.png).
- **B4** B closes the page. "Do you want ROCKITTEN?" follows, with the name in capitals, and then YES and NO, with the
  mark on YES (rockitten-ask-1.png, rockitten-choice.png).
- **B5** Cancel at the choice ends it and sets nothing. NO sets `rockittenchosen` to `no`. In both cases the party stays
  empty, the player is free, and the bin can be opened again (outputs `bin`, all five).
- **B6** YES puts the monster in the party at level 5. A page in the middle of the screen has only its name,
  "Rockitten" (rockitten-yes-1.png). `rockittenchosen` is `yes`, `mymonchoice` is `rockitten`, `firstfightdue` is `yes`.
- **B7** Techniques at level 5: rockitten ram, boulder, mudslide; lambert sting, blossom, poison_courtship; nut bullet,
  static_field, shuriken; tweesher ice_claw, peck, orbs; agnite gnaw, fume, fire_claw.
- **B8** Billie appears at (13,14) right after that page, and the player cannot leave first. The `friendship_scroll`
  goes into the bag without a word. The talk and the battle are in `baseline/battle/first_fight_billie`.
- **B9** Billie stops below the player if that tile is free, and both look at each other: at (23,11), (22,14), (27,11), (29,11)
  and (29,12) for the five tiles that the capture used.
- **B10** Billie's monster by `billie_choice`, always level 5 and male (outputs `billie`):

  | `billie_choice` | Techniques |
  |---|---|
  | budaye | stick, clamp_on |
  | dollfin | goad, flood, geyser |
  | grintot | boulder, sand_spray, electroplate |
  | ignibus | fire_ball, boulder, one_two |
  | memnomnom | eyebite, feint, shuriken |

- **B11** After the battle A at each of the five bins does nothing (outputs `bin`, last lines). The pictures of the
  bins do not change.
- **B12** Lambert can be taken from (22,13) before Dante shows the bins. All goes as above, and Dante's scene then never
  comes, because the party is no longer empty. `dantefirst` and `dantebin` stay unset (output `lambert-first`).

## Assets

- The bins are part of the tileset. The journal page is in `baseline/ui/monster-info`.

## Reproduce

```bash
R="baseline/tools/run baseline/event/first-monster/capture.py"
for m in rockitten lambert nut tweesher agnite; do $R bin $m; done
$R lambert-first
for m in budaye dollfin grintot ignibus memnomnom; do $R billie $m; done
```
