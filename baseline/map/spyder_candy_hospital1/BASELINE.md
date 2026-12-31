---
feature: The hospital's first floor
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_hospital1.tmx
setup:
  map: spyder_candy_hospital1
  tile: [9, 16]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 90], [nut, 90]], for a loss [[rockitten, 5]]
---

# The hospital's first floor

## Summary

20x20 tiles around two lifts. Six trainers, a nurse, and Garvan, who gives back one monster. Nothing here is needed for the story: no floor above asks for it.

## Behavior

- **B1** Look: map.png. Music `music_cathedral_theme`, background `interior`.
- **B2** Walkability: 236 tiles, every step walked, no mismatch. The same with `quarantine_garvan:yes`.
- **B3** Lifts, each answer played on each of (7,15), (8,15), (11,15), (12,15), facing up (lift.png):

| Lift at | Answer       | Leads to                             |
| ------- | ------------ | ------------------------------------ |
| each    | GROUND FLOOR | `spyder_candy_center` (14,5), up     |
| each    | 2° FLOOR     | `spyder_candy_hospital2` (11,15), up |
| each    | NO           | the player stays                     |

- **B4** Trainers. They see only the tiles named, fight once, stay, and say their last words when spoken to (outputs `win`, `press beaten`):

  | Trainer | Stands       | Sees             | Team                               | Money | Before / after                                                                                                                                                                        |
  | ------- | ------------ | ---------------- | ---------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Aurora  | (4,8) down   | (4,10), (5,10)   | Exclawvate 40                      | 400   | "You will quickly learn that you have chosen for your sparring partner the most skilled trainer in the building." / "Not too shabby. I don't suppose I could recruit you for Spyder?" |
  | Eleni   | (13,8) down  | (14,10), (15,10) | Boltnu, Taupypus, Snaki, Galnec 30 | 1200  | "Salutations. Test your puissance against my menagerie." / "Bollocks."                                                                                                                |
  | Felu    | (0,19) right | (2,17)           | Anu 30, Galnec 30                  | 600   | "You look like you could use a challenge." / "Well, I didn't say it would be me."                                                                                                     |
  | Fring   | (6,2) down   | (1,5), (8,5)     | Anu 30, Selket 30                  | 600   | "Boss says we can't help ourselves to the stashed tuxemon ... yet." / "This would have been a lot easier with a Moloch or two!"                                                       |
  | Walt    | (14,2) down  | (11,5), (18,5)   | Anu 34, Taupypus 27                | 610   | "What happened to your uniform? Wait, imposter! Stop right there!" / "I'm going to have to report this to head office. Thanks for nothing."                                           |
  | Liane   | (17,8) down  | (17,14)          | Boltnu 36, Snaki 36                | 720   | "You wouldn't believe the powerful mons these suckers have handed over." / "You may have beaten me, but you'll never stop Spyder."                                                    |

- **B5** Nobody has to be fought to take the lift up. To Garvan, one fight at least: Felu, or Aurora and Fring on the long way (output `ways`). The left PC costs Fring, the right one Walt.
- **B6** Garvan, (1,11), until spoken to: "We didn't want these tuxemon to be seized, but while they're here we're going to look after them." / "Let's make the most of the situation.", then `quarantine_garvan:yes` and one monster by chance: `baseline/event/the-cure`. Garvan stays silent until the map is loaded again, and is gone then.
- **B7** Two characters stand on (9,17), the nurse Marylyn and Pem. One A gives both texts: "I don't recognize you from the induction." (Pem), then "You have to stop them!" / "These villains have taken over the hospital," / "and they're stopping us from releasing the cure." (output `talk`).
- **B8** PCs: (4,2) up, an e-mail from Researcher 1, (16,2) up, one from Researcher 2. They quarrel about being careful or quick (text from source).

## Every event of the map

| Event                                                                               | Fact |
| ----------------------------------------------------------------------------------- | ---- |
| Elevator1a, 1b, 2a, 2b, Choice Floor Ground, Choice Floor 2nd                       | B3   |
| Create and Talk: Aurora, Eleni, Felu, Fring (2), Walt (2), Liane; Post Talk of each | B4   |
| Create Garvan, Talk Garvan                                                          | B6   |
| Create Nurse, Talk Nurse, Create Pem, Talk Pem                                      | B7   |
| PC Researcher 1, PC Researcher 2                                                    | B8   |
| Route Music, Environment                                                            | B1   |

## Looks like a fault upstream

- B7: two characters on one tile. Pem has a trainer's uniform and the words of one, but no battle.
- Walt and Fring stand behind a table, so nobody can talk to them from the front.

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_candy_hospital1 --verify
R="baseline/tools/run baseline/map/spyder_candy_hospital1/capture.py"
$R map; $R ways; $R press beaten; $R lifts; $R talk spyder_hospital1_marylyn spyder_hospital1_pem spyder_hospital1_smith
for t in aurora eleni felu fring walt liane; do $R win spyder_hospital1_$t; done
```
