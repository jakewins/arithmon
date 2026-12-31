---
feature: Scoop's top floor, the storeroom
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_scoop4.tmx
setup:
  map: spyder_scoop4
  tile: [9, 21]
  variables: driver default (`POST_INTRO`), with `timberdantewarn:yes` and `timbermom:yes`
  party: [[propellercat, 90], [possessun, 90]]
---

# Scoop's top floor

## Summary

A storeroom of 12x22 tiles, a winding way between crates. Six animals wander here, a landrace stands in the way, and Orba, Weaver and Arachne are at work. The door at the top leads to Timber Town. Weaver and Arachne can't be avoided on the way to it; Orba, the six animals and the landrace can. **Who fights the landrace before Arachne ends the game in upstream** (`baseline/event/runaway-animals` B8).

## Behavior

- **B1** Look: map.png. The map starts no music: the one from the floor below goes on, and after a battle the battle's own stays (output `win arachne` of `baseline/battle/spyder_scoop_arachne`, "music").
- **B2** Walkability: 168 tiles, every step walked, no mismatch. The same with all seven animals gone (folder `animals-gone`).
- **B3** Doors:

  | Exit   | Facing | Leads to                                                                   |
  | ------ | ------ | -------------------------------------------------------------------------- |
  | (9,21) | down   | `spyder_scoop3` (5,3), facing down. Stores the office as the place to wake |
  | (11,3) | right  | `spyder_timber_town` (17,20), facing down (output `exit`)                  |

- **B4** Down to floor 3 is no way out: from its upper half nobody gets down (`baseline/map/spyder_scoop3` B4). A player here gets out by the door at (11,3), or by a loss, to the office.
- **B5** Every way from the stairs to (11,3) crosses Weaver's sight, (7,7) and (7,8), and one of Arachne's two tiles, (9,5) and (11,6) (output `ways`, computed, the wandering animals taken away). The landrace stands at (10,8) and doesn't close the way.
- **B6** Every way to the landrace crosses Weaver's sight, but not Arachne's.
- **B7** Nash stands at (11,12), and says each time: "I chased the people who stole the Restraints into this room. But then the sick tuxemon got in, and now we're all stuck!" (output `haf`; the event is called Haf).
- **B8** Orba, Weaver and Arachne: `baseline/battle/spyder_scoop_arachne`. Orba is gone on the next visit after a win (output `ways won`), Weaver and Arachne only after the landrace (output `ways landrace`).
- **B9** With everybody gone, only Nash answers to A (output `press`, 167 tiles).

## Every event of the map

| Event                                                     | Fact                                    |
| --------------------------------------------------------- | --------------------------------------- |
| Play Music                                                | B1: it has neither condition nor action |
| Environment                                               | `interior`                              |
| Teleport to Scoop 3, Teleport to Timber Town              | B3                                      |
| Create Haf, Talk Haf                                      | B7                                      |
| Create, Talk and Post Talk of Orba, Weaver and Arachne    | B8                                      |
| Create and Talk of Landrace, LapinouA to C, CochiniA to C | `baseline/event/runaway-animals`        |

## Looks like a fault upstream

- B1: no music of its own, so the battle music can go on.
- Dante, Mom and the texts speak of an escape that Weaver and Arachne make only if the landrace was fought.

## Notes

- An animal can stand in a gap one tile wide for a moment. It moves on, or can be fought.
- Not walked in one go: the way from (9,21) to (11,3).

## Assets

- `mods/tuxemon/maps/spyder_scoop4.tmx`

## Reproduce

```bash
W="baseline/tools/run baseline/tools/walkability.py spyder_scoop4 --verify"
$W; $W --var scooplandrace=yes --var scooplapinoua=yes --var scooplapinoub=yes --var scooplapinouc=yes --var scoopcochinia=yes --var scoopcochinib=yes --var scoopcochinic=yes --out baseline/map/spyder_scoop4/animals-gone
R="baseline/tools/run baseline/map/spyder_scoop4/capture.py"
for m in map press ways "ways won" "ways landrace" haf exit; do $R $m; done
```
