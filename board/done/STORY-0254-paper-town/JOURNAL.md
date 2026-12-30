# STORY-0254: journal

## 2026-12-30: checked and built

Most of the town was right already: 53 of 53 events and all tiles match. All baselines were there. What changed:

- `Stop 2!` no longer starts again without end: Dante goes home before the player walks back. Nobody gets there on foot.
- Old saves around the first fight, see below.
- A save on the pier at (4,16), behind the sign, puts the player on (4,13). It had no way out.
- `qa/paper-rival-test.ts` logs off the PC, and can close the radio's screen when STORY-0265 brings it.

### Old saves

Made by changing a new save, and loaded through the title screen. Loading wrote nothing in each case.

| Save                                                                    | Result                                                      |
| ----------------------------------------------------------------------- | ----------------------------------------------------------- |
| a monster, `firstfightdue` is `yes`                                     | the fight comes once, one scroll in the end                 |
| the same, but the fight was lost already                                | no second fight, no second scroll                           |
| Billie still talks after the battle (`firstfightend`)                   | the party is healed, as Billie does, and the player is free |
| a monster, but nothing about a first fight, as in the saves of May 2026 | the way to Route 1 is open. It was shut for good            |
| `nutchosen`, but no monster                                             | the monster and the fight come, once                        |
| no monster, on (14,1) or (25,13)                                        | Dante's scene comes from its start, then the player is free |
| on the homemaker's tile, on the sign's tile, on a roof, in the yard     | the player stays there and can leave                        |
| on the water in the west; on the strip by the east exit; in Brideswood  | moved to (2,14); (33,6); (33,6)                             |

### Result for each fact

| Baseline                    | Same                                                                         | Differs on purpose                  | Not checked                                                     |
| --------------------------- | ---------------------------------------------------------------------------- | ----------------------------------- | --------------------------------------------------------------- |
| map/spyder_paper_town       | B1 (three pictures and one at night), B2, B3, B5 to B8, B10 to B19, B25, B26 |                                     | B9, B20 to B24, and TIMBER, CANDY and FLOWER of B25 as journeys |
| event/dante-and-the-bins    | B1 to B9                                                                     |                                     | B10, B11                                                        |
| event/first-monster         | B1 to B12                                                                    |                                     |                                                                 |
| event/town-road-blocks      | B1 to B8                                                                     | the loop of `Stop 2!`               | B9 with keys                                                    |
| battle/first_fight_billie   | B1 to B5, B8 to B14                                                          | B16: a draw goes on as after a loss | B6, B7, B15 with other monsters than Budaye                     |
| npc/spyder_papertown_silver | B1 to B8                                                                     |                                     |                                                                 |

- Each of the five bins was opened, its monster taken, and the fight with Billie won or lost, up to Route 1. Lambert's was
  opened before Dante's scene.
- The techniques of the monsters in B10 of `first-monster` were read in a unit test, not in battles.
- For B16 the walkability check ran without `--live` for `captainreturns`, `dantebin`, `dantefirst`, `firstfightdue: no` and
  `firstfightend: no`; the default state ran with `--live 24`. `firstfightdue: yes` starts the fight, so it was not probed.
- The player was put near each bin, door and sign by script. The last step and the presses were real keys.
- For the draw and the loss, a script ended the battle or lowered the health.

### For other stories

- STORY-0246: Billie's monster should be male. The event asks for it, and our monsters have no gender. Bond is missing too.
- STORY-0290 and STORY-0308: a swimmer who saves on the pier is put on (4,13). That can go when the player has a surfboard.

## 2026-12-30: review passed

### Old saves, written by the old versions themselves

Nine versions from 19 April to today were served, and 29 saves were loaded through the title screen: without a monster, with
April's and May's first monsters from the Scoop, with each of the five from the bins, after a win, a loss and a draw.

- Money, items, monsters, levels, experience and results stayed the same. No fight came back. All with a monster got to Route 1.
- Saves of today: no variable changes. Only saves from before the bins change: `firstfightdue` becomes `no`.
- A save from before the bins without a monster still gets a bin, one fight and one scroll.
- No version we tried can save in the middle of the fight, so those branches of `correctFirstFight` ran only in the unit
  test. The fights in the old versions were ended by a script.
- No version we tried lets a player walk onto the pier either. A save written there after a move by script puts the
  player on (4,13). On the sign's own tile, (4,15), the player can walk off.

### Played

- Two new games with keys only, Lambert and Nut, to Cotton Town. In one of about ten starts the intro stayed at the
  question after MALE. It did not come again, and the cause is not known: a lost key of the script or our intro.
- `qa/paper-rival-test.ts` and `qa/paper-town-blockers-test.ts` pass. Silver B3, B5, B8 and signs B10 and B17 again, without
  the daycare, Billie's house and the pier.

Not checked by anyone: map B9 and B20 to B24, the journeys TIMBER, CANDY and FLOWER of B25, B10 and B11 of the bins, B6, B7
and B15 of Billie's battle beyond Budaye.
