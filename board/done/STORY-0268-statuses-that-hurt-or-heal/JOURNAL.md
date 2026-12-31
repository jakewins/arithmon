# Journal

## 2026-12-30: built

- Baselines recorded first: `battle/status-damage`, `ui/status-icons`, and for the next two stories
  `battle/status-control` and `battle/technique-special-effects`.
- `scripts/campaign/generate-monsters.ts` writes `generated/statuses.ts` from upstream's records. Our three made-up
  statuses are gone: `poisoned` is `poison`, `sleep` is `noddingoff`, and burn no longer halves melee. Poison and burn now
  last until something ends them, as upstream. Ours ended after four turns.
- A monster has one status or none. The turn is worked out with real changes, and each event remembers the state after it.
  The scene puts that state in place when it shows the event, so chance is rolled only once.
- Also here, because the monsters up to City Park need it: Grabbed, Die Hard, a new element, healing by the sun, and the
  end of a good status (parts of STORY-0269 and STORY-0270).

### Upstream's records against what upstream plays

- Upstream never uses the changes of stats, never strikes back, and Die Hard never saves a monster (baselines
  `status-damage` B6 and B7, `status-control` B11). Followed to the letter, Boulder, Fume, Take Cover, Evasion, Eyebite,
  Static Field, Frighten, Arcane Eye and others would cost Dark Power and do nothing. So here the records count: Hard Shell
  gives half as much armor again, and so on. To go back to upstream's play, let `battleStat` return the plain stat.
- Speed keeps upstream's odd rule that the lower number acts first, so a slowed or softened monster acts earlier.
- **Poison takes no health on the way**, by decision. Upstream takes 1 health at the tenth step of a monster's life and never again
  (B11), although its record says 1 for each 10 steps.
- Fire monsters can burn and venom ones can be poisoned, as upstream plays. (Changed: see the end.)
- A monster that loses its turn pays no Dark Power.
- The text of Elemental Shield also shows once when it comes, so that the player learns what it is.

### Checked

- Tests: five turns of each kind of status with upstream's numbers, the damage with each change of stats, what replaces
  what, both sides asleep, and what is left after the battle.
- Running game: Boulder, Static Field, Geyser, Clamp On, Frighten, Fluff Up, Solar Synthesis and Eyebite in battles, the
  refusal to swap while grabbed, icons in battle and in the party.
- Simulation, 48,000 battles against Billie to Bobette and City Park's wild monsters: none got stuck.
- Old saves: a list with `poisoned` and turns becomes poison, and sleep is dropped.

## 2026-12-30: decisions, and what cures poison and burns

Deliberate differences, decided by the coordinator. Upstream's code makes these do nothing, by a plain fault, and here its
records count:

- the changes of stats of all statuses (`battleStat`),
- Elemental Shield, and with STORY-0269 also Prickly, Feedback, Retaliate and Revenge (`endTurnStatus`),
- Die Hard (`afterHealthChange`),
- types that a burn or poison does not harm, or harms more (`typeFactor`; added after the review, see the end).

Poison and burns last until something ends them, also after the battle. What ends them, up to Leather Town:

| what                                   | where                                         | checked                            |
| -------------------------------------- | --------------------------------------------- | ---------------------------------- |
| bed                                    | Paper Town, at home                           | in the running game                |
| barmaid                                | cafe of Cotton Town                           | in the running game                |
| nurse                                  | healing center of Cotton Town                 | in the running game                |
| nurse                                  | City Park                                     | in the running game                |
| nurse                                  | tunnel                                        | in the running game                |
| Eula                                   | Leather Town, outside                         | in the running game                |
| nurse                                  | center of Leather Town                        | in the running game                |
| Cure-All, $250                         | shop of Leather Town, not that of Cotton Town | test only                          |
| Restoration, one                       | lies in City Park                             | test only                          |
| Rest after the first fight with Billie | Paper Town                                    | the event has the same two actions |
| Another status in battle, or a faint   |                                               | tests                              |

For each healer both monsters had 1 health, one with poison and one with a burn. A potion gives health, and the status stays.

## 2026-12-30: a fault found while building STORY-0269

Sudden Glow and Mystic Blending gave Focused to the foe, which ends a bad status there, and Levitate gave Sniping to both
sides. The records name the foe, but these techniques are aimed at their user, and used by the player upstream does give
the user the status (`technique-special-effects` B13). Now a good status goes to the user of such a technique. The same rule gives
Revenge Stance (STORY-0269) to its user. A bad status still goes to the foe: Sleeping Powder and Static Field.

## 2026-12-30: review, passed

- Records: all 30 statuses compared with `db/status`. None differs in what it does.
- An own model of up to six turns: 30 statuses on either side, 10 techniques of all ranges, both orders, four dice: 27,278 turns,
  none different in health or status.
- 60,000 random battles with any techniques, statuses, items, balls, swaps and running: the player always had a choice, health and
  Dark Power stayed in their limits, Dark Power was never paid without an attack, and only poison and burns were left at the end.
- All 124,593 texts of such battles fit the box.
- Healers up to Leather Town, Cureall and Restoration in the running game: all cure. Restoration cannot be used at full health, as upstream.
- An old save from a clinic after a loss: the nurse heals the party.
- Changed: the icon of the foe's status hid the lowest row of its level.

### Noted

- Icons: Recover, Revenge and Die Hard are all like a green cross. The text at the end of each turn names them.
- Fire monsters burn and venom ones can be poisoned, as upstream plays, though its records say no by a fault in the code. By the
  rule that the records count this would be the other way round. It needs a decision.
- Life Surge leaves its user exhausted at once, as upstream.
- "is having their lifeforce stolen" also shows when the thief is at full health and takes nothing, as upstream.

## 2026-12-30: types that a status does not harm

Decided by the coordinator, by the rule that the records count: fire monsters cannot burn, venom ones cannot be poisoned, and a burn
takes a quarter of a frost monster's health at the end of a turn, not an eighth. With two types the lowest factor counts, as in upstream's
code. No other record of a status or technique names types. Items that a monster holds can protect it too: STORY-0282.

- Upstream has the words, "Agnite is immune to Burn", at the end of the turn, when it takes the status away again. Here the status
  does not come at all, so they follow the technique, and there is no icon. The monster keeps the status that it had.
- A monster that changes its type while it burns loses the burn at the end of the turn, with the same words.
- Suck Poison against a venom monster ends the user's poison.
- A fire monster that burns in an old save has no burn after loading.

Checked in the running game: Tinder on a fire monster and Poison Courtship on a venom one show the words and no icon; a frost
monster with 300 health lost 75.

### Review: passed, with one fix

- Each of the 30 statuses against each of the 13 types: equal to upstream's records, also its rule for two types. In all of `db/`,
  only burn, poison and the tastes (factors on stats) have such modifiers, and only held items name an immunity (STORY-0282).
- 40,000 random battles: no immune monster kept a burn or poison at the end of a turn, or after the battle.
- Browser at 256x144, tapped and mashed, with the longest names: the words fit, no icon, Dark Power and the turn are paid as usual.
- Fixed: a fire monster that burned while it had another type kept the burn after the battle, as a fire monster again. `leaveBattle` now
  gives back the types first, and `lastingStatus` asks for immunity.
- A choice of ours: in upstream's code the burn would first replace the old status, such as sleep, and then go. Here the old one stays.
- The reasons for the two simulations (STORY-0267) are right: the review's script gives 62/59/60 with "always the strongest"
  and 52/49/50 as it was, and 57 against the Billie of the game.

## 2026-12-31: on `main` with STORY-0246

- Rebased on `main` d0db69b8, then d3af51d7. Conflicts by hand in `Monster.ts`, `save.ts`, `formula.test.ts` and `save.test.ts`. The tests of
  techniques and statuses use `PLAIN_TRAITS`, because they need fixed stats. The branch from before is `keep/moves-before-squash`.
- A save now names a lasting status in `lastingStatus`, and no longer in `status`. An older version, in another tab or after
  going back, reads `status` and stopped in battle at `poison`, which it does not know. Now it loads the monster without a status.
- An older version also leaves out nine new techniques: Demiurge, Hawk, Lock Horns, Panjandrum, Ring, Scope, Snowball, Struggle and Ubuntu.
- Won at level 7 with two helpers, always the strongest technique, 4000 battles each: Billie 66, Roddick 61, Marion 66, Bobette 65.
