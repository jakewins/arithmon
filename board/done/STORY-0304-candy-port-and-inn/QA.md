# QA: STORY-0304

**Verdict: PASS** (2026-12-31), after one fix of my own. QA by a reviewer who did not write the change, against `baseline/map/spyder_candy_port`, `spyder_candy_inn1`, `spyder_candy_inn2`, `spyder_diamond_hill` and `baseline/event/bee-sting`, on `main` e352a506.

**It can go live without Candy Town (STORY-0303).**

## Fixed in the review

Back at the bee's first question. The baseline said that B leaves both questions open. Its script pressed B while the menu was still opening, where B does nothing. Pressed later, upstream's first question closes and the monk asks again when spoken to. At the second upstream goes on without an answer, and the present never comes.

Ours is now upstream's at the first question. At the second, Back does nothing: a chosen difference. Baseline, its script, `left-out-events.yaml` and the event file are corrected.

## Facts

| Fact                       | Verdict | Seen                                                                                                                                       |
| -------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Bee B1, B2                 | pass    | `qa/bee-signs.png`; all three answers with real keys                                                                                       |
| Bee B3                     | pass    | Escape, x and Backspace at both questions; the second differs by choice                                                                    |
| Bee B4                     | pass    | Texts, places and the signs over both heads: `qa/bee-signs.png`                                                                            |
| Bee B5                     | pass    | The right present once; the apology once, by choice                                                                                        |
| Bee B6                     | pass    | Six in the party, and a shelter with 29 and 30                                                                                             |
| Bee B7                     | pass    | Text, place, no second present                                                                                                             |
| Port B1, B2                | pass    | Whole map beside upstream's: only an animated flower differs. Tune. Walkability on foot, swimming and with the captain                     |
| Port B3                    | pass    | All doors walked, also all rows in the water. To Route C: shut, "This way is not open yet."                                                |
| Port B4                    | pass    | Walked from the landing and from Route 6 to all doors                                                                                      |
| Port B5                    | pass    | Both answers, Back, and again                                                                                                              |
| Port B6, B7                | pass    | The list from each side in all five towns, on foot and swimming, in four states. All journeys from the port, and to it from each town      |
| Lower floor B1 to B4       | pass    | Map, tune, doors, everybody's text. `qa/people.png`                                                                                        |
| Upper floor B1, B2, B4, B6 | pass    | Map, tune, door, both answers of James                                                                                                     |
| Upper floor B3             | pass    | Jess: YES and Back. NO: played by the builder only                                                                                         |
| Hill B1 to B4              | pass    | Map beside upstream's (one animated flower), tune, doors. `qa/interactables.ts` and `qa/draw-order.ts` find nothing wrong on the four maps |

## Tried to break

- **The bee**: only confirm, and confirm held with a keyboard's repeats: one present, no other screen. All keys in turn: before the first answer Back ends the talk, so the pause menu can open, as anywhere.
- **Saves in the bee's scene**, forced by script at both questions, during the buzzing, the calm, the apology and the present: goes on rightly after a load, one present. Only a save during "Cureall" gives a second one, and no menu opens over a text. Loaded with `beeevent:stung` beside the monk, the scene waits until the player has left that corner.
- **Lost battles in the port's water** (level 5, no money): wakes in the café with health, in a clinic without, and at home if never healed; on land, in own clothes, free to walk, also after a load. The nurses in Timber Town and Candy Town heal for nothing.
- **Old saves** on the four maps: by boat, with a win, with the board, also in the water: they stay. With none of these: Flower City. In a wall or on the hill's top: the nearest free tile. In water without a board: on land.
- **A child's way**, with real steps: Route 6, Candy Town, clinic, café, port, inn, hill, a load, and out by boat. By boat first: the town and back. Without the captain: back to Route 6. Party and money stay as they were.

## Notes

- Until STORY-0303 nothing sets `seencandy`, so no list has Candy Port: who leaves by boat comes back on foot. Nothing is lost.
- Swimming, only the port and the hill are joined. Candy Town and Route C stay shut on that side.
- The words of Lyle and Bob and the bee's question are upstream's until the user has answered.
- `must_choose` is older than this story (STORY-0292). The engine did not change, so no other question behaves differently.
