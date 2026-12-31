---
feature: Omnichannel's second floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_omnichannel2.tmx
  - mods/tuxemon/db/npc/spyder_omnichannel_npcs.yaml
  - mods/tuxemon/db/encounter/spyder_omnichannel.yaml
setup:
  map: spyder_omnichannel2
  tile: [2, 12]
  variables: driver default (`POST_INTRO`), with `hospitalcure:yes`
  party: [[rockitten, 90], [nut, 90]]
---

# Omnichannel's second floor

## Summary

Offices of 14x21 tiles. The stairs up are three steps from the stairs down, so nobody has to fight to go on. The PC that lowers the screens stands behind Schwartz and Tohei, and without it there is no pass for the lift.

"Output `ways`" is what `capture.py ways` prints, and so on.

## Behavior

- **B1** Look: map.png. Music `music_omnichannel`, background `interior`.
- **B2** Walkability: 152 tiles, every step walked, no mismatch.
- **B3** Doors:

  | Exit         | Leads to                                      |
  | ------------ | --------------------------------------------- |
  | (1,9), (2,9) | `spyder_omnichannel3` (1,12), facing up, both |
  | (1,13)       | `spyder_omnichannel1` (1,10), facing down     |
  | (2,13)       | `spyder_omnichannel1` (2,10), facing down     |

  (2,13) was walked (`baseline/event/omnichannel-screens`). The others are from source, not observed: `spyder_omnichannel2.tmx`.

### Trainers

| Trainer  | Stands       | Sight          | Monsters                     | Money | Before / after                                                                                                                                                             |
| -------- | ------------ | -------------- | ---------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Schwartz | (12,11) up   | (8,12), (9,12) | Grinflare 35, Strella 35     | 700   | "This is a little hands-on for me. I was hired to consult on strategy, not tactics!" / "Did you know that some cultures use the same word for 'crisis' and 'opportunity'?" |
| Tohei    | (4,19) up    | (4,16), (5,16) | Sludgehog 40                 | 400   | "This computer controls the emergency screens. You think I'm going to just let you fiddle with it?" / "The password is 'password'."                                        |
| Bettger  | (12,10) down | (7,11), (8,11) | Grintrock 35, Rabbitosaur 35 | 700   | "This is going to play havoc on Omnichannel's stock price." / "Maybe they'll hire us to consult on the post-apocalypse rebrand."                                           |
| Crane    | (11,3) up    | (8,6), (9,6)   | Cochini 35, Sharpfin 35      | 700   | "Mercy, mercy! I'm just an innocent sound engineer." / "Sucker! I was a Spyder agent all along."                                                                           |
| Dempsey  | (4,4) up     | (6,2)          | Squabbit 20, Squabbit 20     | 400   | "Did you know that some cultures use the same word for 'crisis' and 'opportunity'?" / "You've gotta help me get out of here!"                                              |

- **B4** They fight by sight only, once. After it they stay where they stopped until the player leaves the map, without a word, and are gone the next time (outputs `win`).
- **B5** They walk up to the player first. Schwartz stops at (10,12) or (9,12), Tohei at (4,17) or (5,17), Bettger at (8,11) or (9,11), Crane at (9,5) or (8,5), Dempsey at (6,3). None of them closes a way: from each place the PC and both stairs can be reached (outputs `seen`).
- **B6** From the stairs to the PC the player must pass Schwartz and Tohei. Bettger, Crane and Dempsey can be avoided, and lead to nothing (output `ways`).
- **B7** Techniques: Grinflare avalanche, fire_claw, give_all, flamethrower; Strella take_cover, all_in, blossom, one_two; Sludgehog lust, blood_nets, stonehenge, thorn_burst; Cochini lust, canine, mudslide, electrical_storm; Sharpfin splinter, web, water_blast, chill_mist; Squabbit shadow_boxing, quicksand, fledgling, one_two.
- **B8** After a loss the player wakes at the place stored before, keeps the money, and the trainer fights again (output `lose spyder_omnichannel_schwartz`).

### Things

- **B9** The PC: A at (1,18) or (2,18) facing up, or at (3,17) facing left: `baseline/event/omnichannel-screens`. Nothing else answers (output `press`).
- **B10** After it wild monsters come on every tile, Dark Robo and Xeon-2 (`xeon_2`), half each, level 30 or 31. On foot one comes about every 10 steps: 147 in 1500 steps (output `grass`).

## Every event of the map

| Event                                                            | Fact     |
| ---------------------------------------------------------------- | -------- |
| Teleport to Omnichannel 3 (two), Teleport to Omnichannel 1 (two) | B3       |
| Play Music, Environment                                          | B1       |
| Create and Talk of the five trainers                             | B4 to B7 |
| PC                                                               | B9       |
| Threats                                                          | B10      |

## Looks like a fault upstream

- Dempsey opens the fight with the words that Schwartz ends theirs with.
- Sludgehog's Blood Nets can crash upstream, as `baseline/battle/status-damage` says. It happened in three of four fights with Tohei when the player had a Rockitten and a Nut, or a Propellercat and a Possessun, of level 90.
- Both doors up lead to (1,12), although the way back has two tiles.

## Assets

- `mods/tuxemon/maps/spyder_omnichannel2.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_omnichannel2 --verify --var hospitalcure=yes
R="baseline/tools/run baseline/map/spyder_omnichannel2/capture.py"
for m in map ways "press beaten" "through 1" pc "win spyder_omnichannel_schwartz" "win spyder_omnichannel_crane" "win spyder_omnichannel_dempsey" \
  "seen tohei 4,15 d" "seen tohei 5,15 d" "seen bettger 7,12 u" "seen bettger 8,12 u" "lose spyder_omnichannel_schwartz" "grass --screens"; do $R $m; done
```
