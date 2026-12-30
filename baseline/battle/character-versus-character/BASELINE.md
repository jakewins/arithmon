---
feature: Two characters fight, the player looks on
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/start_battle.py
  - tuxemon/event/actions/get_party_monsters.py
  - tuxemon/states/combat_state.py
  - tuxemon/combat/session.py
  - tuxemon/combat/utils.py
setup:
  map: spyder_downstairs (4,5), with the characters put there by the event's own actions
  party: [[rockitten, 12], [nut, 12]]
  items: 3 potions
---

# Two characters fight, the player looks on

## Summary

`start_battle a,b` with two characters is a full trainer battle that the computer plays on both sides. It leaves the player as they
were. The gym's own scene is in `baseline/event/chad-versus-brad`.

Output `nimrod` is what `capture.py nimrod` prints, and so on.

## Behavior

- **B1** Three events of the campaign do this. Each fight was played here with the event's own teams (the scenes around them were not):

  | Where                                  | Call                                       | Teams                                       | Seen              |
  | -------------------------------------- | ------------------------------------------ | ------------------------------------------- | ----------------- |
  | spyder_leather_gym                     | each against the other, by who was asked   | Boxali 24; Sumchon 24                       | 54 to 203 s       |
  | spyder_nimrod_middle, "Post Flashback" | `spyder_nimrod_zircon,spyder_nimrod_argon` | Dark Robo 25; Chrome Robo 25                | Zircon won, 27 s  |
  | spyder_scoop3, "Watch"                 | `spyder_scoop_reese,spyder_scoop_arachne`  | Rockat 35; Cardiwing, Spighter, Abesnaki 35 | Arachne won, 87 s |

- **B2** The first name stands at the bottom, seen from behind, in the player's place; the second at the top. With "a,b" turned round they
  change places (teams-front-5.png, teams-back-2.png; outputs `teams front`, `teams back`). With the player in the call, the player is always at
  the bottom, also as the second name, and is asked as in any battle (output `player`).
- **B3** It begins with "<name of the second> wants to battle!" (nimrod-2.png). The first says nothing.
- **B4** There is no menu, and nobody asks for a next monster: "Chad sent out Cataspike!" comes for either side, in the order of the party (outputs
  `teams front`, `scoop`; scoop-4.png).
- **B5** The end is one page: "Zircon has won!" and "Argon has been defeated!".
- **B6** Afterwards the event goes on, whoever won (outputs, `went_on`).
- **B7** The player's party, HP, experience, money and bag are untouched. The Tuxepedia learns nothing from it (outputs, "seen"). The fighters
  gain no experience, and keep their wounds until an event heals them.
- **B8** Variables: `battle_last_winner` is the slug of the winner, `battle_last_loser` and `battle_last_trainer` that of the loser,
  `battle_last_monster_name`, `_level` and `_type` tell of a monster of the losing side or the last on the field. `battle_last_result` is not
  set (outputs, "after").
- **B9** There is no time limit. A fight of two weak teams was not over after 500 seconds, because both sides kept healing and missing (output
  `teams front`).
- **B10** If one of the two is not on the map, has no monster, or only fainted ones, no battle starts and **the event goes on as if it had
  taken place** (outputs `none`).
- **B11** `get_party_monster <character>` stores the ids of the party in `iid_slot_0`, `iid_slot_1` and so on, for the player when no name is given (read; its use to
  heal both fighters is in `baseline/event/chad-versus-brad`, B9).

## Looks like a fault upstream

- **A draw stops the game** with "list.remove(x): x not in list". It was forced: both had 1 HP and were poisoned (output `draw`,
  draw-end.png). It is the fault of `baseline/battle/battle-flow`, B24. What is meant is there too.
- Dark Robo has no picture from behind: a question mark stands in its place (nimrod-3.png).
- The bar for experience is shown for the monster at the bottom, though it gains none.

## Notes

- A character who fights again starts with the wounds of the last fight if the event does not heal them.

## Reproduce

```bash
for how in front back; do baseline/tools/run baseline/battle/character-versus-character/capture.py teams $how; done
for part in nimrod scoop draw player "none no-team" "none fainted" "none nobody"; do
  baseline/tools/run baseline/battle/character-versus-character/capture.py $part
done
```
