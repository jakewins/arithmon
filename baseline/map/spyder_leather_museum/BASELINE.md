---
feature: The museum of Leather Town
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_leather_museum.yaml
  - mods/tuxemon/maps/spyder_leather_museum.tmx
setup:
  map: spyder_leather_town (25,15), below the door
  variables: driver default (`POST_INTRO`)
  money: 500
---

# The museum of Leather Town

## Summary

A hall of 30x11 with six gems of Shaft, a tank and posters of Nimrod, and six people. The way in costs a ticket:
`baseline/event/museum-ticket`. There are no fights, no wild monsters and nothing to take.

## Behavior

- **B1** Look: map.png. The black block at the top is upstream's own: nothing is drawn there.
- **B2** Reachable tiles: walkability.json and reach.json. `notpaidmuseum:yes` changes no tile (exported both ways, the same).
- **B3** Door: Leather Town (25,14), going up, leads to (1,10), facing up. Going down from (1,10) or (2,10) leads to (25,15), facing down
  (output `room`).
- **B4** Music: `music_cathedral_theme`; outside `music_town_theme` again.

### Plaques

- **B5** Twelve texts. The gems can be read from below, from above, and from the side where a tile is free; the others from below (output `room`).

  | Plaque   | Tile   | Pages                                                                                                                                                                                                                                                                                                                                                        |
  | -------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | Shaft    | (7,5)  | "Sponsored by Shaft. "We dig it!""                                                                                                                                                                                                                                                                                                                           |
  | Agate    | (6,7)  | "Agate is a rock, often formed by volcanoes and often banded with parallel lines." / "It features a great variety of colors: browns, grays, creams, reds, oranges and even blues." / "Feeding agate to a tuxemon can increase its speed and agility, making it faster to react in battle."                                                                   |
  | Opal     | (7,7)  | "Opals show flashes of colored light." / "They form in fissues and dips in rock when water evaporates leaving behind silica." / "Tuxemon that eat opals benefit from its magical warding are better able to escape magical distant attacks like blasts, sprays and rays."                                                                                    |
  | Emerald  | (9,7)  | "An emerald is a green variety of beryl. Beryl that is blue is called aquamarine instead." / "A one-carat emerald is larger but less dense than a one-carat diamond." / "Tuxemon that eat emeralds have their sight and intuition heighten, making their ranged attacks like shots, sprays and blasts more potent."                                          |
  | Ruby     | (10,7) | "Ruby is just the term for any corundum that is red!" / "When corundum comes in other colors like blue, pink and clear, it is called a sapphire." / "When tuxemon eat rubies, they become passionate and vigorous, making them better at physical attacks like slaps, claws and bites."                                                                      |
  | Quartz   | (12,7) | "Quartz is one of the most abundant minerals on the planet." / "Some quartz varieties - like onyx, amethyst and carnelian - are rarer and more precious." / "Quartz is used in clocks to keep very precise time." / "Tuxemon that eat quartz have their fortitude and vitality increased, making them able to endure more attacks before being knocked out." |
  | Diamond  | (13,7) | "Famously the hardest gemstone in the world, diamonds are great on necklaces, engagement rings and earrings!" / "If your fiance doesn't buy a Shaft diamond ring for you, he doesn't love you!" / "Feed diamonds to your tuxemon to harden their skin, making them better able to resist physical blows."                                                    |
  | Nimrod 1 | (16,3) | "Sponsored by Nimrod. "If we didn't sell them, someone else would!""                                                                                                                                                                                                                                                                                         |
  | Nimrod 2 | (19,3) | "Tuxemon are powerful weapons that have fought alongside humans for as long as there has been war." / "Rock paintings found in caves show prehistoric humans training saber-toothed Rockats to fight wild Wolffsky."                                                                                                                                         |
  | Nimrod 3 | (22,3) | "The symbol of an ancient empire was the Eaglace, because when the empire invaded from the icy north their generals and scouts rode on Eaglace." / "Today, medic teams in our mighty republic are training with Agnidon for protection and transport."                                                                                                       |
  | Nimrod 4 | (25,3) | "But soon, tuxemon and humans may be rendered obsolete." / "Our corporate sponsors Nimrod are developing robot technology that could make war a bloodless affair." / "In the meantime, sign up for the Nimrod Enforcers for good pay, free education and a life of adventure."                                                                               |
  | Nimrod 5 | (28,3) | "At Nimrod, we believe that technology has the power to transform the world for the better." / "Our unwavering commitment to innovation drives us to develop groundbreaking solutions that address the challenges of today and tomorrow." / "From advancing healthcare to protecting our planet, Nimrod is dedicated to creating a brighter future for all." |

  The tank and the counter say nothing.

### People

- **B6** Each turns to the player, says the same every time and gives nothing.

  | Who                   | First at | Pages                                                                                                                                                                                                                                                                |
  | --------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Giles, the shopkeeper | (4,9)    | "I volunteer to keep the museum as affordable as possible."                                                                                                                                                                                                          |
  | the historian         | (26,5)   | "I'm trying to research the history of our world, but it's like they're erasing it." / "I've been trying to get access to the archives for months, but Nimrod's people keep stonewalling me." / "I'm starting to feel like I'm running out of time."                 |
  | Davie, the miner      | (23,9)   | "There used to be a whole section here on the history of our world!" / "But when Nimrod became the sponsor, they replaced it with just military history!" / "Now everyone is just inventing their own theories of world history!"                                    |
  | Kasey, the postboy    | (12,10)  | "Did you know that the first spectacles were made of beryl, not glass?" / "…" / "I learned that last year from a guide at this museum! But there aren't any guides around this place any more."                                                                      |
  | the guard             | (15,5)   | "I've seen a lot of changes over the years, but this one feels different." / "I've worked with some great people who've left because of the new direction the museum is taking." / "It's hard to see the place I love changing in ways that don't feel right to me." |
  | the visitor           | (19,10)  | "I'm not sure I like this. I've seen it happen before - a big sponsor comes in, and suddenly the museum's focus changes." / "I hope they're not going to start prioritizing profit over preservation."                                                               |

- **B7** The historian, Kasey, the guard and the visitor wander. Giles and Davie stand still (output `room`, "in a minute").

## Every event of the map

| Event                                                                                     | Does                           |
| ----------------------------------------------------------------------------------------- | ------------------------------ |
| Create Historian, Miner, Postboy, Security, Shopkeeper, Visitor                           | B6, B7                         |
| Talk Historian, Miner, PostBoy, Security, Shopkeeper, Visitor                             | B6                             |
| Plaque - Agate, Diamond, Emerald, Opal, Quartz, Ruby, Shaft, Nimrod1 to Nimrod5           | B5                             |
| Play Music                                                                                | B4                             |
| Teleport to Leather Town                                                                  | B3                             |
| Pay Option, Pay, Pay Requirement, Pay (Required), No Pay (both), Cannot Afford 50 and 100 | `baseline/event/museum-ticket` |

## Looks like a fault upstream

- Davie is meant to wander, but the event names `spyder_leathermuseum_miner`, who does not exist. Upstream logs an error.
- Misspellings in the texts: "fissues", "have their sight and intuition heighten", "its magical warding are better able".

## Notes

- Strength of trainers: there are none here.
- The visitor has the same slug as Sarah in the town, `spyder_leathermuseum_visitor`. That is another person on another map.

## Reproduce

```bash
for part in room talk; do baseline/tools/run baseline/map/spyder_leather_museum/capture.py $part; done
baseline/tools/run baseline/tools/walkability.py spyder_leather_museum --verify
```
