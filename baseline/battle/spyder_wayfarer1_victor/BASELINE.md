---
feature: The nine trainers of the Wayfarer Inn
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_wayfarer_inn1.tmx
  - mods/tuxemon/maps/spyder_wayfarer_inn2.tmx
  - tuxemon/combat/session.py
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_wayfarer_inn1, and spyder_wayfarer_inn2 for Bravo and James
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60], [nut, 60]] to win, [[rockitten, 5]] otherwise
  money: 500
---

# The nine trainers of the Wayfarer Inn

## Summary

Nurses, guests and enforcers with one to three monsters each, levels 12 to 14, most of them infected. Morningstar, Bravo and Victor must be fought
(`baseline/map/spyder_wayfarer_inn1`, B4).

"Output `victor win`" is what `capture.py victor win` prints, and so on.

## Behavior

- **B1** Places and words. The line after a win comes again at every talk (outputs `win`; \*-standing.png):

  | Trainer         | Tile, facing | Before the battle                                                                                     | After a win                                                                                             |
  | --------------- | ------------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
  | Morton          | (4,6) down   | "I'm stuck in this room until my tuxemon got better, so there's nothing to do but battle!"            | "Now there's nothing to do!"                                                                            |
  | Ratcher         | (6,7) left   | "You should let the patients rest!"                                                                   | "Now I need a rest!"                                                                                    |
  | Jessie          | (5,15) up    | "The Enforcers were so prompt and helpful! I guess Scientist James alerted them as soon as possible." | "You're not as helpful as an Enforcer. Or as handsome."                                                 |
  | Nightshade      | (4,13) down  | "It's embarrassing. All the Nurses' tuxemon got sick, but the Enforcers' tuxemon are fighting fit!"   | "I guess we have a lot to learn about tuxemon care."                                                    |
  | Bismuth         | (1,15) up    | "I hope this isn't related to those sick tuxemon at Scoop Farms!"                                     | "Bummer!"                                                                                               |
  | Morningstar     | (2,2) down   | "I'm not surprised to see you here."                                                                  | "Come back and see me later - next patient please!"                                                     |
  | Victor          | (13,2) down  | "Hey, you're not leaving with potentially infected tuxemon!"                                          | "Stop right there! Or, um ..."                                                                          |
  | Bravo, upstairs | (13,2) down  | "This enforcement action is sponsored by Omnichannel: The Only News You Need."                        | "Please do not let my battling performance affect your opinion of Omnichannel: The Only News You Need." |
  | James, upstairs | (9,7) down   | "I wonder how the Enforcers got here so quickly! Nurse Jessie must have called them."                 | "I'm glad Jessie didn't see my lose like that!"                                                         |

- **B2** Parties with the HP seen (\*-menu.png; techniques in the output):

  | Trainer     | Party                                            | Money | XP to one monster, for each |
  | ----------- | ------------------------------------------------ | ----- | --------------------------- |
  | Morton      | mrmoswitch 14 (99)                               | $140  | 980                         |
  | Ratcher     | lapinou 14 (141)                                 | $140  | 980                         |
  | Jessie      | lapinou 12 (129), cairfrey 12 (155)              | $240  | 720                         |
  | Nightshade  | lapinou 12 (129), elofly 12 (79)                 | $240  | 720                         |
  | Bismuth     | hydrone 14 (99)                                  | $140  | 980                         |
  | Morningstar | cairfrey 12 (167), cairfrey 12 (155)             | $240  | 720                         |
  | Victor      | squabbit 14 (141)                                | $140  | 980                         |
  | Bravo       | elofly 12 (91), flacono 12 (79)                  | $240  | 720                         |
  | James       | botbot 12 (148), picc 12 (155), b_ver_1 12 (115) | $360  | 720                         |

- **B3** A works from (outputs `side`): Morton left, right, below; Jessie left, right, above; Nightshade left, below; Bismuth above; Morningstar left, right; Ratcher left;
  Victor below; Bravo left; James right. The trainer turns to the player.
- **B4** Three see the player (outputs `sight`): Morningstar on (2,3), Bravo on (13,3), Victor on (11,2) and (12,2). The controls lock and the trainer speaks after 1 frame, Victor
  on (11,2) after 32: he comes to (12,2) first. After a win the tiles do nothing.
- **B5** After a loss the trainer says nothing and no money is lost. The player wakes at the last stored place, and the trainer has the same words and party again. Tried with
  Victor, Morningstar, Bravo and James.
- **B6** **Infected monsters.** All have the spyderbite, except where a battle starts in the other way:

  |             | Talked to with A | Seen by the trainer |
  | ----------- | ---------------- | ------------------- |
  | Victor      | healthy          | infected            |
  | Bravo       | infected         | healthy             |
  | Morningstar | infected         | infected            |

- **B7** An infected monster can pass it on by attacking. Seen once: after the win against Morningstar the Rockitten was infected (output `morningstar win`, "ill"). When it does not
  work, the battle text says, for example, "Ah ... Ah. ELOFLY held in a sneeze." The full rules belong to `baseline/mechanic/plague`, STORY-0281.

## Looks like a fault upstream

- B6: Victor and Bravo have healthy or infected monsters depending on how the fight starts. One of each pair of events lacks the line `char_plague`.
- **Next to the player, Victor, Bravo and Morningstar turn down** when they see the player. Bravo and Morningstar stand above the tile, so it looks right. Victor looks past a player on
  (12,2) (victor-sight-12.png). The same fault as in `baseline/battle/spyder_citypark_frances`.
- A misspelling of James: "see my lose".

## Notes

- The inventory gives Victor, Morningstar and Bravo twice their party, because it adds up two events. Each battle has the party of B2.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_wayfarer1_victor/capture.py"
ALL="morton jessie nightshade victor morningstar ratcher bismuth bravo james"
for n in $ALL; do $R $n win; for i in 0 1 2; do $R $n side $i; done; done  # some have fewer sides
for n in victor morningstar bravo james; do $R $n loss; done
$R victor sight 11 3 u; $R victor sight 12 3 u; $R morningstar sight 1 3 r; $R morningstar sight 3 3 l; $R bravo sight 12 3 r; $R bravo sight 13 4 u
```
