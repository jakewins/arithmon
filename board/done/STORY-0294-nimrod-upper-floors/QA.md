# STORY-0294 QA

**Verdict: PASS, after one fix in the review** (2026-12-31, by a reviewer who did not build it).

Real browser and real keys unless it says otherwise. Fights were played to the end, problems included.

## Fixed in the review: back to the clinic at every load

Only a win over Tru, the boat or Thri kept a save. But the old game had a door from Flower City to Candy Town, and today a way leads
from there through the tunnel to Timber Town and Route 5. Who came that way and beat Tru stood at the clinic after **each** load in the north west.
Seen in the browser. Now any win over a trainer of Nimrod, Route 5, Route 6 or the tunnel keeps the save (`TRAINERS_BY_NIMROD`, with a test).

The signs are safe: no old map had a battle here, nothing set `captainreturns` before today's maps, and `dojothrimonster` came with them.

## Facts

| Fact | Result | Evidence |
| --- | --- | --- |
| Both maps | PASS | `qa/walkability.ts --live 24`: no differences. `qa/draw-order.ts`: no faults. The pictures beside upstream's: the same |
| Old saves | PASS | Saves of five versions in ten places, 31 loads: each goes where the rule says, the monsters are kept, the player can walk |
| The eleven trainers: sight, team, words, prize | PASS | As the baselines. A loss and a win for each. Maverick was only won: the weak monster won too |
| The scene after Argon: YES, NO, B | PASS | YES plays the memory, NO and B go straight to the watched battle |
| Winner Argon, winner Zircon, a draw | PASS | The right words each time. Argon's win was brought about by health 1, the draw by script |
| Keys mashed, keys held, Escape all the time; Argon spoken to from the side | PASS | The same texts in the same order, the player is free. Escape opens the pause menu between two parts; after it the scene goes on |
| A load in the memory, a load after the battle | PASS | The scene goes on to its end, once |
| Both holes with one monster with 1 health | PASS | Saved and loaded behind it, then lost: wakes at the centre, or in the bedroom if none was visited |
| Evolution after a win | PASS | The trainer's words wait below the question and come after it |
| Events | PASS | `scripts/import-maps.ts` writes the same files again |

## Remark

Who walked from Candy Town to Timber Town and won no fight on the way still goes to the clinic once. Team, bag and money stay, but the way back is closed until the
story opens it.

## Milder texts

Nothing in the game was changed. The builder's proposals keep the story. These are simpler, all others are good as they are:

| Key | Proposal |
| --- | --- |
| `spyder_nimrod_tru1` | "My machines win every fight, everywhere in the world. And you think you can beat me?" |
| `spyder_nimrod_dirk1` | "Buy a piece of Nimrod! Everybody wants our robos!" |
| `spyder_nimrod_zircon1` | "If you really loved tuxemon, you would let robos do the dangerous work." |
| `spyder_nimrod_thatcher1` | "Woo-wee. Look at that. Nobody can stop a robo like this!" |
| `spyder_nimrod_papers1` | "Health Report / 'The soldier is sad and tired, and is sorry about things that happened. / The soldier says that our machines are dangerous. / The soldier needs a long rest and good friends.'" |
| `spyder_nimrod_papers2` | "Health Report / 'The boss of this project is worried and feels alone. / The people with the money always want something new. / She keeps thinking about the river that we moved and the lake that is dry now. She feels that it is our fault.'" |

"Overseer", "investors", "technology", "in summary" and "shares" are hard words for a first grader.

## Not checked

- A load in the question or in the watched battle.
- The builder's shares of wins. Mace was once won against a level 70 monster by misses and burns, as upstream's rules allow.
