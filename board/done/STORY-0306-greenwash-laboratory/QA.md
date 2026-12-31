# STORY-0306 QA

**Verdict: PASS** (2026-12-31). QA by a reviewer who did not write the change, against `baseline/map/spyder_greenwash_level2`, `baseline/map/spyder_greenwash_level3`, `baseline/event/revive-fossils` and
`baseline/event/greenwash-flashbacks`. Real browser and real keys. The trade and the soldier were played on a trial merge with `wip/candy` at 55873f95.

| Fact | Result | Evidence |
| --- | --- | --- |
| level 2 B1, level 3 B1 | pass | `music_town_theme` on both after a load. The top floor was silent then; mended in this review |
| level 2 B2, level 3 B2 | pass | see Walkability |
| level 2 B3, level 3 B3 | pass | walked: up from the hall, the hole at column 3, the top floor down to (4,4). The rest by `qa/interactables.ts` or data |
| level 2 B4, five trainers | pass | each won: teams, money and words as in the table |
| level 2 B5 | pass | Dippel, Dempsey and Heidenstam met on the way. That Aissa and Moreau can be avoided was not walked |
| level 2 B7, a loss | pass | same rule as with Looten (STORY-0305); not played on this floor |
| level 3 B4, mails and note | pass | `qa/interactables.ts`: 11 work, 0 fail |
| fossils B1 to B4 | pass | words, NO first, level 30, pictures. With six in the party both go to the shelter, with 30 in the box to a new one |
| fossils B5, B7, the mission | pass | Rhincus first, Shammer first, both: one of each, all three marks, 67 percent. Done with Joanie's real trade in the first two orders |
| fossils B6 | not checked | from source in the baseline as well |
| flashbacks B1 to B3 | pass | NO, YES; back on the same tile, facing up, visible, free. Again and again |
| flashbacks B4, Selby | pass | the three are in the picture, below. Decided difference |
| flashbacks B5, B6 | pass | Dempsey and the incident, pictures below; the soldier's NO, asked again, YES, back in the cafe at (4,7) left |
| flashbacks B7 | pass | nothing but their own marks was seen to change |

**Orders of the fossils**, with saves between: Rhincus, Shammer, trade; Rhincus, trade, Shammer; Shammer, trade, Rhincus; both. The first two trade the
Rhincus with Joanie, the third the Shammer, and the mission then leaves the list once all is there. After both at once it stood at 67 percent, without the trade. A save with the Rhincus revived in `main`'s Greenwash ends well too.

**The flashbacks**, each calm, with mashed Space, Up, Escape, Left and Enter, and with a save made by the script and loaded inside: always back on the right tile, and free to walk. Mashed keys can open the
question at the computer again; Escape closes it.

**Old saves** on six tiles of the two floors: with the boat they go on there and can walk; one on the hole's tile (3,27) falls at once to the hall. Five of them without: Flower City.

## Walkability

`qa/walkability.ts --live 3`: no differences on both floors. The two states of the story start a scene at once and change no tile, so there is no baseline of them and the tool was not run with them.
`qa/draw-order.ts`: no faults. `qa/interactables.ts`: 36 and 11 work, 0 fail.

## Side by side

![Selby](qa/hello-1.png)
![Both fossils](qa/b-2.png)
![Dempsey's flashback](qa/dempsey-1.png)
![The incident](qa/incident-3.png)

Selby's flashback, ours only, as upstream shows an empty room:

![Selby's flashback](qa/selby-ours.png)

## Deliberate differences

The marks of the fossils, the camera in Selby's flashback, the tune, and the rule for old saves (STORY.md, JOURNAL.md).

## Not checked

- Aissa and Moreau avoided on foot, and a loss on this floor.
- The rest of the texts of the three flashbacks word by word. They come from upstream's keys.
- A shelter in which every box is full.

## Mended in this review

The top floor plays the town's tune too, so a save loaded there is not silent. The three scenes keep the tune that they came with.
