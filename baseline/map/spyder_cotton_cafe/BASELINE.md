---
feature: The café of Cotton Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_cotton_cafe.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_cotton_cafe
  tile: [6, 9]
  variables: spokencottonhacker, spokenmomcotton yes; output `after` adds visitedcottoncafe yes
  party: driver default
---

# The café of Cotton Town

## Summary

One room of 12x12 tiles with seven people. Before the hacker's talk the barmaid stays behind the counter, out of reach; after it she heals for free. "Output `before`" is what
`capture.py before` prints.

## Behavior

- **B1** The room looks like map.png before the talk, and like map-after.png on later visits.
- **B2** The steps the player may take are in walkability.json (83 tiles in reach.json). `visitedcottoncafe` changes no tile (visitedcottoncafe/walkability.json).
- **B3** The exits are (7,11), (8,11), (9,11), facing down, all to spyder_cotton_town (31,17), facing down. The door there arrives at (8,11), facing up.
- **B4** The music is `music_cathedral_theme`. The map sets no backdrop for battles, so it keeps the town's `grass` or `night_grass`.
- **B5** The people, and what they say before and after the talk (`visitedcottoncafe`):

  | Who | Place, facing | Before | After |
  |---|---|---|---|
  | Hacker, `spyder_cottontown_hacker` | (10,4) down | starts the talk: `baseline/event/cafe-talk` | "It's so cool that you're helping with Tuxepedia." / "..." / "Is there a prize for adding all the tuxemon?" / "Only the satisfaction of helping the human race, buddy." |
  | Barmaid, `spyder_cottontown_barmaid` | **before (2,3)**, then **(0,4)**, down | cannot be spoken to | `baseline/event/heal-at-the-cafe` |
  | Juliana, `spyder_cottoncafe_juliana` | (8,9) down | "Are you here for the talk? I'm so excited for the launch." | "Tuxepedia is great, isn't it? I'm one of the programmers. Tell me if you find any bugs." |
  | Lotus, `spyder_cottoncafe_lotus` | (3,7) right | "Hmm, I'm not sure I fancy this coffee." | the same |
  | Wilford, `spyder_cottoncafe_wilford` | (10,7) down | "Do you collect tuxemon? I'd like to start but I'm afraid to leave the city." | the same |
  | Hillary, `spyder_cottoncafe_hillary` | (11,6) left | "Shhh, it's about to begin." | "I can't wait to fact-check everyone else's entries." / "You better make sure you have good sources!" |
  | Cayden, `spyder_cottoncafe_cayden` | (2,6), wanders within (1,7) to (10,10) and beyond, see B7 | `baseline/battle/spyder_cottoncafe_cayden` | the same |

- **B6** The barmaid walks from (2,3) to (0,4) at the end of the talk. **Ours** puts her at (0,4) from the start and has only one event for her
  (public/assets/events/spyder_cotton_cafe.yaml, "Create Barmaid").
- **B7** In 40 seconds Cayden walked on 19 tiles, from (1,6) to (8,5), most of them above the row y=7 that `char_wander` names (output `before`).
- **B8** Nothing else answers A: no sign, no object (78 tiles, four directions, both outputs).

## Every event of the map

The tmx has 25.

| Event | Fact |
|---|---|
| Teleport to Cotton Town | B3 |
| Route Music | B4 |
| Create Hacker, Create Barmaid - hidden away, Create Barmaid - accessible, Create Homemaker, Granny, Goth, Assistant, Florist (1st) | B5, B6 |
| Talk Hacker, Hillary Talk, Hillary Talk 2, Lotus Talk, Wilford Talk, Juliana Talk, Juliana Talk 2 | B5 |
| First Visit to Cotton Cafe | `baseline/event/cafe-talk` |
| Talk Barmaid (1st), Talk Barmaid, Heal Tuxemon | `baseline/event/heal-at-the-cafe` |
| ask battle cayden, battle cayden, Cayden Talk | `baseline/battle/spyder_cottoncafe_cayden` |
| Rand facing | never runs, see below |

## Looks like a fault upstream

- **"Rand facing" never runs.** It should turn Wilford and Juliana about, but it has no condition, and such an event is not started. Both look down all the time (25 seconds
  watched; also in both outputs).

## Assets

Under upstream/mods/tuxemon/: maps/spyder_cotton_cafe.tmx. Ours: public/assets/maps/spyder_cotton_cafe.json and
public/assets/events/spyder_cotton_cafe.yaml.

## Reproduce

```bash
for s in before after; do baseline/tools/run baseline/map/spyder_cotton_cafe/capture.py $s; done
baseline/tools/run baseline/tools/walkability.py spyder_cotton_cafe --verify --var visitedcottoncafe=yes \
  --out baseline/map/spyder_cotton_cafe/visitedcottoncafe
```
