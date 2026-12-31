---
feature: The hospital's second floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_hospital2.tmx
setup:
  map: spyder_candy_hospital2
  tile: [9, 16]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 90], [nut, 90]]
---

# The hospital's second floor

## Summary

20x20 tiles. A long way round from the lifts to the stairs, past four trainers whom nobody can avoid. Trafford gives back one monster.

## Behavior

- **B1** Look: map.png. Music `music_cathedral_theme`, background `interior`.
- **B2** Walkability: 221 tiles, every step walked, no mismatch. The same with `quarantine_qua2:yes`.
- **B3** Lifts, each answer played on each of (7,15), (8,15), (11,15), (12,15), facing up (lift.png):

| Lift at | Answer       | Leads to                             |
| ------- | ------------ | ------------------------------------ |
| each    | GROUND FLOOR | `spyder_candy_center` (13,5), up     |
| each    | 1° FLOOR     | `spyder_candy_hospital1` (11,15), up |
| each    | NO           | the player stays                     |

- **B4** Stairs: (17,1) up and (18,1) up lead to `spyder_candy_hospital3` (5,18) and (6,18), up. They are open from the start.
- **B5** Trainers. All four must be fought on the way up (output `ways`). They fight once and stay (outputs `win`, `press beaten`):

  | Trainer, in order | Stands      | Sees             | Team                     | Money | Before / after                                                                                                                                                         |
  | ----------------- | ----------- | ---------------- | ------------------------ | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Zekar             | (2,8) down  | (2,14)           | Selket 32, Taupypus 32   | 640   | "Oi! Stop right there!" / "You may have beaten me, but there's no way you'll beat what they have cooking at HQ."                                                       |
  | Rakez             | (5,5) left  | (1,5)            | Pipis 30, Strella 30     | 600   | "I just got involved for the paycheck. Is that so wrong?" / "Alright, alright, you've made your point."                                                                |
  | Luzia             | (11,2) down | (11,5)           | Galnec 36, Exclawvate 36 | 720   | "Like taking candy from a baby." / "Waa! What's the point of having so many of us stationed here. No one will get through the DNA blocker."                            |
  | Rhizome           | (19,2) left | (16,2) to (16,5) | Flacono 33, Fancair 33   | 660   | "Stop right there! What you are looking at is the intellectual property of Omnichannel!" / "You might be able to defeat me, but you'll never beat the patent lawyers." |

- **B6** **Three characters stand on (1,17)**: Lesley, Trafford and the nurse Melanie, who is drawn on top. One A gives all their texts: "Quarantines have their use, especially for people who don't have tuxemon to heal them," / "but Spyder have used this one very cynically." (Melanie) / "Psst! Look familiar?" (Trafford) / "We didn't want these tuxemon to be seized, but while they're here we're going to look after them." (Lesley). Trafford's sets `quarantine_qua2:yes` and gives one monster (output `talk`; `baseline/event/the-cure`). No fight is needed to get there.
- **B7** Rea, (18,8) up, no trainer: "Confiscating all the tuxemon was a waste of time." / "No trainer can stop the super-monsters that Spyder is breeding."
- **B8** Dr. Lee's PCs, texts from source: (2,3) from above or below, five e-mails; (8,2) up, four: enforcers want to arrest Dr. Lee for "unauthorized research", and "They are destroying my door". Both need Zekar and Rakez beaten.

## Every event of the map

| Event                                                              | Fact |
| ------------------------------------------------------------------ | ---- |
| Elevator1a, 1b, 2a, 2b, Choice Floor Ground, Choice Floor 1st      | B3   |
| 3rd floor1, 3rd floor2                                             | B4   |
| Create, Talk and Post Talk: Zekar, Rakez, Luzia, Rhizome           | B5   |
| Create Scientist (2), Talk Scientist (2), Create Nurse, Talk Nurse | B6   |
| Create Rea, Talk Rea                                               | B7   |
| PC Dr Lee 1, PC Dr Lee 2                                           | B8   |
| Route Music, Environment                                           | B1   |

## Looks like a fault upstream

- B6: three characters on one tile, and Lesley's text is the same as Garvan's below.

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_candy_hospital2 --verify
R="baseline/tools/run baseline/map/spyder_candy_hospital2/capture.py"
$R map; $R ways; $R press beaten; $R lifts; $R talk
for t in luzia zekar rakez rhizome; do $R win spyder_hospital1_$t; done
```
