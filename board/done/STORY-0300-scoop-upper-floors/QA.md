# STORY-0300 QA

**Verdict: PASS** (2026-12-31). QA by a reviewer who did not write the change, against `baseline/map/spyder_scoop3`, `baseline/map/spyder_scoop4`, `baseline/event/scoop-security-tape`,
`baseline/battle/spyder_scoop_arachne` and `baseline/event/runaway-animals` (upstream c6b44db1). Real browser and real keys; the player was mostly put near the place first. In the orders below
the battles were ended by the test.

## Weaver, Arachne and the landrace

Mom came with one surfboard, once, after each of these, by the door at the top or, after a loss, by the side door of the office:

| Order. (9,5) and (11,6) are the tiles that Arachne sees                          |                                                    |
| -------------------------------------------------------------------------------- | -------------------------------------------------- |
| Landrace won, Arachne won from (9,5); also with a save between; also from (11,6) | Arachne's battle, then the scene                   |
| Landrace lost, save, Arachne won from (11,6), save                               | the same                                           |
| Landrace drawn, Arachne lost, drawn, save, won                                   | the same                                           |
| Landrace fled from, Arachne lost, save, won                                      | the same                                           |
| Landrace caught, Arachne won, save                                               | the same                                           |
| Arachne lost, landrace won, save, Arachne drawn, won                             | the same                                           |
| Arachne won, landrace won; save, landrace fled from; landrace caught, save       | the scene after the landrace                       |
| Arachne won, landrace drawn; save, landrace lost, save                           | both gone on the next visit, no scene, as upstream |
| Arachne won from (9,5), from (11,6), with a save, and out without the landrace   | works, see below                                   |
| Arachne won, out, board, back in, landrace won, out                              | the scene; no second board                         |

**Arachne in the way** (`qa/arachne-in-the-way.png`). After a win from (9,5) Arachne stands at (10,5), right before the player, and says "It's too late! ..." when spoken to. The door is not shut:
back, down past the landrace and up the other side, about 16 steps, without a fight. After a win from (11,6) it is the same the other way round. Played here and in upstream with real keys. The
builder's journal said that only the landrace or a save opens the way; that is wrong.

## Facts

| Fact                             | Result             | Evidence                                                                                                                                                                                                                                                                                                                                                |
| -------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| scoop3 B1 to B5, scoop4 B2 to B6 | pass               | walkability: no differences, but for Weaver and Arachne in `animals-gone`, on purpose. Four doors walked. No tile without a way out, for each place where trainers can stand                                                                                                                                                                            |
| scoop4 B1 music                  | differs on purpose | the tune of the floors below, also after a battle                                                                                                                                                                                                                                                                                                       |
| scoop3 B6 to B8 trainers         | pass               | Alyssa, Taggart, Donald lost and won for real. Techniques compared                                                                                                                                                                                                                                                                                      |
| scoop3 B9, B10 Donald            | differs on purpose | won and lost for real from (10,10) and (11,10): Donald stops at (11,10) or stays at (11,9), and the belt is free                                                                                                                                                                                                                                        |
| scoop4 B7 to B9, scoop3 B11      | pass               | `qa/interactables.ts`: 41 work, 0 fail                                                                                                                                                                                                                                                                                                                  |
| Arachne B1 to B5                 | pass               | Arachne, Weaver, Orba lost and won for real                                                                                                                                                                                                                                                                                                             |
| Arachne B6, animals B7, B8       | differ on purpose  | the orders above                                                                                                                                                                                                                                                                                                                                        |
| animals B1 to B6                 | pass               | each of the six, by a win, a loss, a flight, a catch or a draw: gone afterwards. LapinouB starts at (10,16) on purpose                                                                                                                                                                                                                                  |
| animals B9                       | pass               | the orders above                                                                                                                                                                                                                                                                                                                                        |
| tape B1 to B7                    | pass               | YES; NO and Back (played later, in the review of STORY-0304); twice in a row: by the builder only; keys mashed and held with the repeats of a keyboard; saved on the first page and in the battle: starts again after loading. Reese winning (Arachne's team set to 1 HP): the same end. Money, team and results unchanged, the player free and visible |

Who still mashes A when the tape ends starts it again, as the PC is right there. The same upstream.

Baselines: `landrace first`, `ways` and `leaving-scoop cancel` were run again in upstream and give what is written.

## Difficulty

Simulated again with an own script, 400 battles: Paine 2 helpers level 40: 97 / 75 (journal 98 / 77). Donald 2, 35: 55 / 23 (52 / 23). Arachne 2, 35: 91 / 58 (93 / 56). Alyssa 5, 30: 75 / 76 (80 / 81).

## Not checked

- The whole way from the town to Mom in one go, with all fights fought out.
- An animal that wanders into a gap: only computed that it can be fought.
