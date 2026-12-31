# Journal: STORY-0294

## 2026-12-31: built

The two maps came with STORY-0238, tile for tile. New here:

- **The scene after Argon.** Upstream's game stops with an error there. Ours starts when the battle has closed: Argon's last text, then Zircon comes, and the rest as upstream.
  B at the question counts as NO. The robos fight with the moves of today, through STORY-0277.
- **The words after the watched battle** go by its winner alone, and by nobody's win in a draw.
- **Xeon fights whoever speaks to it from the side**, too.
- Upstream takes Argon's monster away by a name before the scene. Ours leaves that out, as the monster is gone with the battle.
- **Old saves** (`leaveNimrod` in `rescue.ts`), see below.
- No word was changed.

### Can the player get stuck?

No case found.

- From the hole in the top floor on, the way leads only forward: Argon, Xeon, Chrome Robo, Tru. **A loss is always a way out**: played on every tile of sight of the eight who
  can't be avoided. The player wakes at the last centre, healed, with the same money. With no centre stored, in the bedroom. Tried with one weak monster and after a load too.
- Those beaten stay beaten: after a loss to Argon the player walked over the top floor and through the hole again without a fight.
- Before that hole the player can always walk back to the town and heal.
- Saved and loaded: in the hall, in the corridor, on the top floor, in front of both holes and after each, while Argon speaks, in the flashback, in the watched battle, after the
  scene and after Tru. Each time the player goes on from there. A load in the scene starts it again from its last answer. A load in the watched battle fights it again.
- The scene was played with the fight started from (14,9) and from (12,9), with a held left arrow that repeats, with YES, NO and B, and with Argon, Zircon and nobody as the winner.
  The player is free after each, Zircon is gone, the party is the same, and nothing starts again on the next visit.
- An old save from before this story that has won over Argon gets the scene in the testing room, not in the corridor below.

### The eight who can't be avoided

Simulated, 100 battles each: one of the five first monsters at the level, with a Cardiling and an Aardorn two levels lower. No items, no evolution, no new levels. "Strong" always
takes the strongest technique that can be paid, "any" takes one at random. The party is at full health at the start of each fight.

| Trainer     | Level 25: strong / any | Level 30  | Level 35  |
| ----------- | ---------------------- | --------- | --------- |
| Rebel       | 100% / 100%            | 100 / 100 | 100 / 100 |
| Justice     | 98% / 95%              | 100 / 100 | 100 / 100 |
| Mace        | 84% / 75%              | 99 / 97   | 100 / 100 |
| Zircon      | 98% / 93%              | 100 / 100 | 100 / 100 |
| Argon       | 98% / 95%              | 100 / 100 | 100 / 100 |
| Xeon        | 100% / 100%            | 100 / 100 | 100 / 100 |
| Chrome Robo | 100% / 98%             | 100 / 100 | 100 / 100 |
| Tru         | 20% / 7%               | 77 / 46   | 100 / 95  |

The whole way without healing. A "visit" ends with a loss, and those beaten stay beaten:

|                                   | Level 25: strong / any | Level 30 | Level 35 |
| --------------------------------- | ---------------------- | -------- | -------- |
| All eight at once                 | 0% / 0%                | 21 / 0   | 44 / 26  |
| Argon to Tru, healthy at the hole | 6% / 4%                | 68 / 19  | 95 / 62  |
| Visits needed, median             | 16 / 21                | 2 / 4    | 2 / 2    |

So at level 25 the child is stopped by Tru until the party is stronger; from level 30 on a few visits are enough. That is upstream's.

The watched battle, 1000 times: Zircon wins 73%, Argon 27%, never a draw, 3 turns as a rule and 8 at most. Played once it took 27 seconds (upstream's 50).

### Old saves

The old maps let everybody into Nimrod, Route 5 and Timber Town. Today they lie behind walls.

| Saved in                                                   | The player                                      | Goes on                                   |
| ---------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------- |
| Nimrod                                                     | has beaten Thri (`dojothrimonster`)             | there                                     |
| Nimrod                                                     | has not                                         | in front of Flower City's clinic, (16,16) |
| Tru's office                                               | came with the captain's boat (`captainreturns`) | there                                     |
| Route 5, Timber Town and its centre, Scoop, cafe and house | has beaten Tru or came by boat                  | there                                     |
| the same                                                   | neither                                         | in front of Flower City's clinic          |

For STORY-0296 and STORY-0297: saves in the maps behind Timber Town (tunnel, Route E, the Scoop's headquarters, the walled garden, Candy) are not moved. Those players can
walk back to the north west of Flower City, and a load there puts them in front of the clinic (STORY-0286).

### What Tru opens

The barriers at (6,16) and (7,16) in Flower City go, and the way to Route 5 is open. Behind it today, all with upstream's maps of STORY-0238, their own stories (0296, 0297) not done:

- Goliath (Spighter 35) stops the player at (38,9), right behind the door. A loss leads to the last centre, and the next try works.
- A nurse at (31,2) heals. Five more trainers and wild monsters.
- Timber Town with a centre. In it three events are left out for STORY-0297 and STORY-0415.

**Nobody is trapped there**: played from Flower City to Timber Town's centre and back to Flower City.

### Texts for the user to decide

Texts are in `public/assets/l10n/en_US.po`. The rest of the table is in STORY-0293.

| Key                         | Speaker                  | Can the player avoid it? | Now                                                                                                                                                                                                                       | Proposal                                                                                                                                        |
| --------------------------- | ------------------------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `spyder_nimrod_argon1`      | Argon, before the fight  | No                       | "We fight wars with humans and tuxemon. Many dead, many more injured. / Using robos instead is the only moral course of action."                                                                                          | "In wars, humans and tuxemon get hurt. / Sending robos instead is the only right thing to do."                                                  |
| `spyder_nimrod_zircon1`     | Zircon, before the fight | No                       | "If you truly loved tuxemon, you would support us replacing them in war with robos."                                                                                                                                      | "If you truly loved tuxemon, you would let robos do the dangerous work for them."                                                               |
| `spyder_nimrod_mace2`       | Mace, after the fight    | No                       | "I'll call my band, "Machine Gun Fellows"."                                                                                                                                                                               | "I'll call my band, "The Loud Machines"."                                                                                                       |
| `spyder_nimrod_thatcher1`   | Thatcher                 | Yes, only when spoken to | "Woo-wee. Look at that. Those protesters won't know what hit them."                                                                                                                                                       | "Woo-wee. Look at that. Nobody has ever seen a robo like this."                                                                                 |
| `spyder_nimrod_antimony1`   | Antimony                 | Yes                      | "Oh god, you destroyed the prototypes. We were just about to start mass production."                                                                                                                                      | "Oh no, you broke the prototypes. We were just about to build lots of them."                                                                    |
| `spyder_nimrod_flashback10` | Zircon, in the flashback | Yes, with NO or B        | "... But then I joined the military and saw firsthand how technology can be used to save lives and protect our country. / ... / And that job is to create machines that can help us win wars and keep our citizens safe." | "... But then I joined the army and saw how technology can keep people safe. / ... / And that job is to build machines that protect everybody." |

The rest of the flashback, 23 pages, is about whether tuxemon have feelings. It is long and hard for a first grader, but not violent.

### Result for each fact

| Baseline                  | Same     | Differs                                                                                                   | Not checked                                                                                                                        |
| ------------------------- | -------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| map/spyder_nimrod_middle  | B1 to B7 |                                                                                                           |                                                                                                                                    |
| map/spyder_nimrod_top     | B1 to B7 |                                                                                                           |                                                                                                                                    |
| battle/spyder_nimrod_xeon | B1 to B6 | Xeon, spoken to from the side, fights, as decided                                                         | B6 for the four who can be avoided on the middle floor and Maverick: their losses were not played                                  |
| event/argon-versus-zircon | B2 to B9 | B1: no error, and Argon's text is read first, as decided. B7 by the winner alone. B at the question is NO | B7: the played battles were won by Zircon; Argon's win and the draw were set by hand. B9: the place of each text was not looked at |

Walkability: no differences, also after the scene (`zircon_argon`).

### For a merge

`wip/mansion` changes `leaveClosedParts` in `rescue.ts`, its call in `OverworldScene.ts` and in `movement.test.ts`, and `left-out-events.yaml`. Its signature is the same as here.
Keep both `leaveOldMansion` and `leaveNimrod`, and one `isBeaten`.

## 2026-12-31: Review passed

All facts are in [QA.md](QA.md). One fix: a win on the way from Candy Town keeps a save, see there.
