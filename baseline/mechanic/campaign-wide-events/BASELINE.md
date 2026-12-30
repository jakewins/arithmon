---
feature: The events that run on every map of the campaign
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder.yaml
  - tuxemon/map/loader.py
  - tuxemon/event/actions/set_party_status.py
  - tuxemon/event/actions/info.py
  - tuxemon/event/conditions/current_state.py
  - tuxemon/event/conditions/check_char_parameter.py
  - tuxemon/event/actions/load_game.py
setup:
  map: spyder_route1
  tile: [20, 18]
  party: [rockitten L5, nut L5]
---

# Campaign-wide events

## Summary

The 25 events of `spyder.yaml` are part of every campaign map, beside the map's own events. They have no place on the
map, so only their conditions decide. They work the same after a change of map and after loading a save.

"Output `runs`" is what `capture.py runs` prints, and so on.

## Behavior

- **B1** Route 1, the room downstairs and the clinic in Leather Town each hold all 25 events (output `runs`).
- **B2** Each arrival runs "Update Time Variables" once. Standing still on Route 1 for five seconds by day runs none.
- **B3** After loading a save made at 23:00 on Route 1, all 25 are there, and "Night Day Cycle Outside" and "Update Time
  Variables" run at once. The map's own "Route Music" and "Create Beachcomber" run too (output `save`).
- **B4** A save keeps the variables and the place where a beaten player wakes. After loading, a fainted party still
  goes to the stored bed, (6,5), and is healed (output `save`).
- **B5** `set_party_status` writes one variable, `party_lost_hp`: the HP that is missing in the whole party. It writes nothing
  about health or the number of healthy monsters.
- **B6** It counts all the time while the main battle menu or the world menu is on top: 0, then 7, then 10 as the
  monster is hurt, and 0 when it is healed. With no menu open it does not count: HP lost while standing shows only when
  the menu opens (output `status`).
- **B7** `current_state` compares with the screen on top only. Names joined with a colon mean "one of these". The names
  that the campaign uses, and when they are on top (output `states`):

  | Name | On top |
  |---|---|
  | WorldState | standing or walking, and also during the fade before and after a change of map |
  | TeleporterState | for one frame, while the maps are exchanged |
  | WorldMenuState | the menu is open |
  | MainCombatMenuState | the battle waits for the player's choice, 452 frames after a wild battle began |

  A battle that is not waiting has FlashTransition and then CombatState on top.
- **B8** `info <variable>,<attribute>` reads the monster whose id is in the variable, and writes `info_<attribute>`:
  `info_level` 5, `info_name` Rockitten, `info_slug` rockitten, `info_current_hp` 75, `info_gender` GenderType.FEMALE. With
  `owner_` it reads the owner: `info_owner_name` Red, `info_owner_steps` 2.0. If the variable has no monster id, it writes
  nothing (output `info`). The campaign uses only `info sold,level`, for the price of a sold monster.
- **B9** `check_char_parameter` compares a value of the character with a text. The campaign asks for `moving,1`, in 12 events
  with random encounters, and for `name,ApexPlayer` (read).
- **B10** A player named ApexPlayer with one monster gets five of level 100 for it: rockat, moloch, arthrobolt, eaglace and
  agnigon. It happens once, and sets `cheat_apex` to `enabled` (output `cheat`).

## Every event of the file

| Event | When | Recorded in, or story |
|---|---|---|
| Teleport Faint | the whole party has 0 HP, not in a clinic, WorldState | `baseline/event/whiteout` |
| Set Party Status | B6, with a monster in the party | here |
| Update Time Variables | TeleporterState | `baseline/mechanic/day-and-night` |
| Day Cycle Outside, Night Day Cycle Outside, Night Day Cycle Inside | the tint | `baseline/mechanic/day-and-night` |
| Cheat Code ApexPlayer | B10 | here |
| Check Max Moves | a monster has a technique too many; battle menu or WorldState | STORY-0259 |
| Evolution all | a monster can evolve; WorldState | STORY-0258 |
| Set Bonding Variable, Bond Up 1000 Steps | the friendship scroll is in the bag | STORY-0246 |
| Cathedral, Cathedral Bill | the first map; the shares and the bill do not exist yet | STORY-0262 |
| Create, Hide, Show Quarantine Kennel | by `hospitalcure` | STORY-0281 |
| Choice Surf, Allow Swim, Forbid Swim, Surfable, Not surfable | surfing | STORY-0307 |
| Swim Day Environment, Swim Night Environment, Swim Encounters Day, Swim Encounters Night | the swimmer sprite | STORY-0307 |

## Looks like a fault upstream

- `party_lost_hp` is stale after a loss: the last blow falls after the last menu (`baseline/event/whiteout`, B21).
- `info_gender` holds the name from the program, `GenderType.FEMALE`, not a readable word. No event uses it.

## Assets

- None.

## Reproduce

```bash
for s in runs status states info save cheat; do baseline/tools/run baseline/mechanic/campaign-wide-events/capture.py $s; done
```
