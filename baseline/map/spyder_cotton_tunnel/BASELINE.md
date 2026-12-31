---
feature: The Cotton Tunnel
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_tunnel.tmx
  - mods/tuxemon/maps/spyder_cotton_tunnel.yaml
  - mods/tuxemon/db/encounter/spyder_cotton_tunnel.yaml
setup:
  map: spyder_cotton_tunnel
  tile: [3, 15]
  variables: driver default (`POST_INTRO`), dragonscavedrokoro yes, but not for `shut`
  party: [[rockitten, 100], [nut, 100]], for a loss [[rockitten, 5]]
---

# The Cotton Tunnel

## Summary

40x20 tiles between Cotton Town, Dryad's Grove and the Dragon's Cave. Six boxes. Until Drokoro is met it is empty and shut towards the cave; then Benden, three brutes, Carlos and two people from a shop stand there.

## Behavior

- **B1** Look: map.png. Background `cave`, no music of its own.
- **B2** Walkability: 331 tiles, every step walked, no mismatch.
- **B3** Doors (outputs `doors`, `blocked shut`):

  | From        | To                                                                                   | When                     |
  | ----------- | ------------------------------------------------------------------------------------ | ------------------------ |
  | (35,3) up   | `spyder_cotton_town` (2,36) down                                                     | always                   |
  | (31,3) up   | `spyder_dryadsgrove` (36,36) down                                                    | always                   |
  | (3,16) down | `spyder_dragonscave` (16,5) down                                                     | `dragonscavedrokoro:yes` |
  | (3,16) down | "The tunnel is still being drilled!", and the player walks to (3,14) (blocked-1.png) | before, each time        |

- **B4** Wild monsters come on every tile, about one in 9 steps, for ever (output `grass`): by day Boltnu 25 to 35 and Metesaur 30 to 35, by night Dinoflop 35 to 40 and Furnursus 30 to 35 (night from source), each half of the time. On the shortest way through, about 80 steps, there were ten (output `through 1 up`).
- **B5** Boxes. Each shows the item's name and is gone for good (output `talk`; the last two from source, reached in output `press`):

  | At      | Item            |
  | ------- | --------------- |
  | (7,18)  | Candy Tuxeball  |
  | (31,17) | Imperial Tea    |
  | (24,15) | Petrified Dung  |
  | (1,3)   | Raise Melee     |
  | (8,10)  | Imperial Potion |
  | (32,3)  | Cureall         |

- **B6** Benden, (3,12), only with A, and can be passed (outputs `benden`, `benden caught`):
  - Drokoro caught: "You... You captured it. Know this, though: the path to becoming a true Dragonrider has begun." / "You'll face many challenges, many trials." / "But if you're worthy, you'll find your own path to balance, your own way to protect this land." (benden-caught-1.png)
  - else: "It... escaped! Drokoro is free! Perhaps..." / "Perhaps it'll find a place where it can grow strong, where it can truly be itself. There is still hope." (benden-1.png)
  - then both: "We, the Dragonriders, will retreat to Lion Mountain." / "There, we'll watch over this land from afar, hoping that the balance can somehow be restored.", Benden walks to (2,8) and is gone for good (`cottontunnelbenden:yes`).
- **B7** Carlos, (37,9) down, sees (37,14), **the only way between the cave and the two other doors** (output `ways`). Agnidon 35, Legko 35, 700 money: "I fell down a crack in the Dragon's Cave and wound up here somehow." / "Show me out of here, peasant!", after it "Hmm, perhaps I could have phrased that more nicely." Once; stays (output `win`).
- **B8** Three brutes, only talk: (10,3) "The bosses get to go in and have all the fun."; (12,6) "I'm exhausted after all that tunnelling."; (13,4) "Wait, if we're all here - who's guarding Omnichannel HQ?"
- **B9** The professor, (0,19): "Drat this infernal maze of tunnels..." / "Oh, hello child..." / "Me, lost?..." / "Not at all. I know exactly where I am." The shop assistant, (22,15): "I hope the professor is okay. He said he saw a fossil and ran off!"
- **B10** A loss wakes the player at the place stored last.

## Every event of the map

| Event                                                                                                                  | Fact |
| ---------------------------------------------------------------------------------------------------------------------- | ---- |
| Teleport to Cotton Town, to Dryad's Grove, to Dragon's Cave, Reject Teleport to Dragon's Cave                          | B3   |
| Encounters                                                                                                             | B4   |
| Create Candy Tuxeball, Imperial Tea, Petrified Dung, Raise Melee, Imperial Potion, Cureall, and the six that give them | B5   |
| Create Benden, Talk Benden Captured, Talk Benden Not Captured                                                          | B6   |
| Create, Talk, Post Talk Carlos                                                                                         | B7   |
| Create and Talk: Angry Brute, Lazy Brute, Concerned Brute                                                              | B8   |
| Create and Talk: Professor, ShopAssistant                                                                              | B9   |
| Environment                                                                                                            | B1   |

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_cotton_tunnel --verify
R="baseline/tools/run baseline/map/spyder_cotton_tunnel/capture.py"
$R map; $R ways; $R press; $R talk; $R blocked shut; $R doors; $R benden; $R benden caught; $R grass; $R through 1 up
$R win spyder_cottontunnel_carlos
```
