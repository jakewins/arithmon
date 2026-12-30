---
feature: What happens after a lost battle, in each part of the campaign
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder.yaml
  - mods/tuxemon/maps/spyder_cathedral.yaml
  - tuxemon/event/actions/teleport_faint.py
  - tuxemon/event/actions/set_teleport_faint.py
  - tuxemon/event/actions/start_battle.py
  - tuxemon/map/loader.py
setup:
  map: spyder_route2
  tile: [6, 7]
  party: [rockitten L5, nut L5]
  items: {potion: 2}
  money: 500
  teleport_faint: spyder_bedroom (3,4)
---

# After a lost battle

## Summary

The player fades to the last stored place and is healed there for nothing. No text is shown, no money or item is lost,
and the same trainer can be fought again at once, as often as the player likes. The five clinics are the exception:
there the party arrives still fainted, and the nurse heals it for money or on a bill.

"Output `roddick-sight`" is what `capture.py roddick-sight` prints, and so on. The party in every run is at 1 HP before
the last hit. The end of the battle itself is in `baseline/battle/battle-flow` (B19 to B24, on the branch `wip/battle`)
and `baseline/mechanic/battle-results`. The first battle against Billie has its own lose scene, on the spot, with
healing: `baseline/battle/first_fight_billie`.

## Behavior

### The journey

- **B1** Frames after the battle screen closes, at 60 a second (outputs `wild`, `roddick-sight`):

  | Frame | What happens |
  |---|---|
  | 0 | The map where the battle was. The party has 0 HP and the status `faint` |
  | 1 | The map's music starts again and the screen begins to fade to black |
  | 18 | The player stands on the stored tile of the other map |
  | 20 | HP is full and the status is gone. A second fade to the same tile starts, unseen, as all is still black |
  | 84 | The picture is back and the player can walk |

- **B2** No text at all is shown: no "you lost" on the map, and the trainer's words after the battle do not appear.
- **B3** Every monster of the party gets full HP and loses its status. Money stays 500, the bag, levels and experience
  stay as they are (all outputs, "wakes at").
- **B4** The player keeps the facing from before the battle, wears the normal sprite, is not locked and can walk on.
- **B5** A trainer battle sets `battle_last_result` to `lost` and `battle_last_winner` to the trainer. A wild battle sets
  neither (output `wild`).
- **B6** The rule is not about battles. Any time the whole party has 0 HP and the player stands on a map, except in a
  clinic, the journey starts (output `save` of `baseline/mechanic/campaign-wide-events`: HP set to 0 while standing).

### Where the player wakes

- **B7** The place is the last one stored. The campaign stores these (read in the map files; the runs used the ones
  with a mark):

  | Stored when | Place | Seen |
  |---|---|---|
  | Billie's first battle in Paper Town begins | spyder_bedroom (3,4) | yes |
  | Resting in the player's bed | spyder_bedroom (6,5) | yes |
  | The barmaid heals in the Cotton, Candy or Timber café | that café (1,10) | Cotton |
  | Eula heals in Leather Town | spyder_leather_town (4,14) | no |
  | Entering the Wayfarer Inn from Route 3, its stairs, or Norm's healing | spyder_wayfarer_inn1 (11,9) | yes |
  | The doors between floors 2, 3 and 4 of the Scoop | spyder_scoop2 (4,4) | yes |
  | Entering a clinic: spyder_healing_center, spyder_flower_center, spyder_leather_center, spyder_timber_center, spyder_candy_center | that clinic (6,7) | Leather |

- **B8** Free healing by the other nurses, in the City Park, the tunnel, the Dragon's Cave, the mansion and on Routes 4,
  5 and A, stores no place (read, not seen).
- **B9** Losing on the map of the stored place works the same. The party is healed at frame 1, and there is one fade
  to the tile (output `same-map`, Victor in the Wayfarer Inn).
- **B10** Without a stored place nothing happens: the player stays where the battle was, with 0 HP, and can walk. An error
  is logged at every frame. Trainers do not see the player. Talking to one gives no text and no battle (outputs
  `wild-no-point`, `roddick-no-point`). The campaign cannot reach this, as the first battle stores the bedroom.

### Trying again

- **B11** Each trainer of Route 2 can be fought again after a loss, by walking into sight or by talking. The words before
  the battle come again, the party is the same with full HP, and a second loss ends as the first
  (outputs `<name>-sight`, `<name>-talk`, `billie`):

  | Trainer | Party, first and second time |
  |---|---|
  | Roddick | spighter 8 |
  | Marion | aardorn 7, aardorn 7 |
  | Graf | cardiling 7, cataspike 5, cataspike 5 |
  | Billie | `billie_choice` 6, eyenemy 6, cardiling 3 |

- **B12** The characters are made anew when the map loads, so they stand at their first tiles again, and their parties do
  not grow (the second battle has as many monsters as the first).
- **B13** `route2billie` is not set by a loss. Billie comes again each time the player walks onto (1,8) or (1,9), until the
  player wins. Those two tiles are the way to Cotton Town, and Billie sends the player back to the stored place each time.
  Route 4 is the same (output `route4-billie`).
- **B14** The player cannot lose twice without walking: the party is healed before the player gets control. In a clinic
  the party has 0 HP, but no battle starts there.

### What an event still does after a loss

The event that started the battle runs on during the fade, for 17 frames. Its texts vanish before they are drawn. All
that needs no time is done; the first walk or wait is cut off by the change of map.

- **B15** So these happen after a loss as after a win:

  | Trainer | Effect of a loss | Output |
  |---|---|---|
  | Saturn, and by the same event the other four of floor 3 of the dojo | the player gets the TM, and the party is healed before the journey | `dojo` |
  | Zoolander, Route 3 | gives the sledgehammer. The battle can be had again | `zoolander` |
  | Wanda, Route 3 | gives the fishing rod. The battle can be had again | `wanda` |
  | Mal, Dragon's Cave | `dragonscavemal` is `yes`: Mal is gone and never fights again | `mal` |
  | Electra, Route B | `routebelectra` is `yes`: Electra never comes again by sight | `electra` |
  | Billie at the cure, Candy hospital | the party is inoculated, `hospitalcure` is `yes`, Billie is gone | `hospital` |

  Read, not seen: Broer (a potion) and the others of the dojo have the same form.
- **B16** Beaverbrook in the radio tower fights while the controls are locked. After a loss the whole scene plays as after
  a win, 21 seconds, with the thanks of Dante and Billie and Beaverbrook's flight. `kernelquest` is `yes`. Then the
  controls are freed, and only then the journey starts (output `radiotower`).

### In a clinic

- **B17** The player wakes at (6,7) with every monster at 0 HP and `faint`, and can walk (clinic.png, output `clinic`).
- **B18** Leaving without healing: the player is outside for 19 frames in the dark and lands at (6,7) again, still not
  healed (output `clinic-door`). So the nurse is the only way on.
- **B19** The nurse asks "Would you like to heal your monsters?", YES or NO. YES with enough money takes 1 per HP that
  is missing: 500 became 327. The party is healed at once, and the player can leave.
- **B20** With 30 in the purse nothing is taken. The nurse explains the bill, 190 is put on `bill_cathedral` (173 and a
  tenth), and the party is healed. The clinic never refuses (output `clinic-poor`, visit 1).
- **B21** The price is `party_lost_hp`, last counted at the last battle menu. The final blow is not in it: here 173, though
  174 were missing.

## Looks like a fault upstream

- **The journey to a clinic does not heal**, against what `teleport_faint player,true` asks. The healing works only because
  the event runs a second time after arriving, and it is barred in clinics. It may be meant, as the bill has a fee
  for an ambulance. The fee itself is only talked about.
- **Gifts and story marks after a loss** (B15, B16). Nothing there checks who won.
- **The clinic breaks at the second visit.** Each arrival adds the nurse's events once more to the map, which stays in
  memory. At visit 2 there are two "Talk Nurse", at visit 3 three, and each asks and pays by itself. The sign of the price
  turns each time: visit 2 cost nothing and visit 3 paid the player 173 (output `clinic`). Without enough money visit
  2 never ends: a page stays open that no key closes (clinic-poor-stuck.png, output `clinic-poor`). Loading a save
  empties the memory.
- "All done. That will be $-173." shows the minus sign.

## Notes

- Conditions in `spyder.yaml`: `is char_defeated player`, `not location_type clinic`, `is current_state WorldState`.
- For a port: fade, move, heal, fade in. The second journey of B1 cannot be seen and need not be copied.
- A draw also counts as a loss, by decision of the coordinator. Upstream crashes on a draw (`battle-flow` B24).

## Assets

- None of its own.

## Reproduce

```bash
R="baseline/tools/run baseline/event/whiteout/capture.py"
for s in wild wild-no-point wild-cafe same-map dojo radiotower route4-billie; do $R $s; done
for s in roddick marion graf; do $R $s-sight; $R $s-talk; done
for s in billie roddick-no-point clinic clinic-poor clinic-door mal electra zoolander wanda hospital scoop; do $R $s; done
```
