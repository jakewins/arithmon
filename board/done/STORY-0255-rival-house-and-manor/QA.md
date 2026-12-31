# QA: Billie's house, the manor and the daycare

**Verdict: PASS, with `spyder_paper_rival_bedroom` B12 flagged**

- Baselines: the five maps `spyder_paper_rival_downstairs`, `_bedroom`, `_office`, `spyder_paper_manor`, `spyder_paper_daycare`, and
  `baseline/event/billie-grandma-flashback`, `baseline/event/billie-tv-flashback`, with `baseline/mechanic/flashback`
- Our commit: 3e52f31c, and the correction of `qa/walkability.ts` after it
- QA by: the reviewing agent, who did not write the change

| Fact | Result | Evidence |
| ---- | ------ | -------- |
| Downstairs B1 to B5, exits | pass | Pictures equal; all doors walked with held keys: tile, facing and music as the tables |
| Downstairs B6, B7, objects | pass | A on 51 tiles in four directions: only the TV and the package answer. Package after NO: only its first page |
| Bedroom B1 to B5, objects | pass | A on 18 tiles; bed, shelf and weights beside the baseline's pictures: equal |
| Bedroom, computer | pass | From both sides. Drop off, pick up, MULTIPLAYER, LOG OFF; cancel does not close it. Six monsters with the longest names fit |
| Bedroom B6 to B11 | pass | Texts at the hours 3, 4, 7, 8, 11, 12, 15, 16, 19 and 20; each step of the slider; static; leaving. Layout: see below |
| Bedroom B12 | flagged | From source in the baseline. Ours: only 94.7 was tried, and three steps to each side of it |
| Office B1 to B6 | pass | A on 20 tiles: only the haiku, from both sides |
| Manor B1 to B8 | pass | A on 49 tiles; Princeton turns to each of three sides, stays turned, two pages |
| Daycare B1 to B7, B9, B11, objects | pass | A on 70 tiles, with and without `seentimber:yes`; both doors; one, two, three and six monsters |
| Daycare B8 | STORY-0299 | The screen is out of scope. Now nothing opens, see below |
| Package B1 to B8 | pass | Cancel, NO, YES. All 17 pages beside the baseline's pictures: only the smoothing of the letters differs |
| TV B1 to B7 | pass | Cancel, NO, YES twice. All 9 pages beside the baseline's pictures, the same. After NO, Paper Town at 22:00 has no tint |
| Sounds of both scenes | pass | One: the cursor of the question (`baseline/mechanic/sound-effects` B12). The music changes with the daycare and back |

## Walkability

`qa/walkability.ts --live 24` on the five maps: no differences, no key press disagrees.

The check itself had a hole. With Billie's two doors upstairs **swapped**, the story's version said "no differences": the held key led over one door
to the other, and that one's target was the right one for the wrong door. Now each door is judged only by what happens on its own tile.
Broken on purpose in Billie's house:

| Fault | `main` | 3e52f31c | now |
| ----- | ------ | -------- | --- |
| none | wrong alarm at (3,3) | no differences | no differences |
| the two doors swapped | one of two seen | **not seen** | both seen |
| a target tile that is no door | seen, and a wrong alarm at (3,3) | seen, and a wrong alarm at (3,3) | seen |
| the target of another door | seen | seen | seen |
| the door is missing | seen | seen | seen |
| the way in blocked from the left | not run | not run | seen, by the comparison of moves |
| opens for a player who faces down, not right | not seen | not seen | not seen: a known limit in the `qa` skill |

Two doors of Paper Town swapped: seen by `main` and by the new one. On Route 1, Route 3, Flower City, Cotton Town and Leather Town (85 doors)
`main` and the new one say the same of each door. Route 3 ends with 1 difference in both, the boulder: STORY-0280 explains it.

## Side by side

- `qa/beside-granny-and-princeton.png`: the player on each free tile beside both, and halfway through each step, also after coming in by the
  door. Whoever is further down is in front. Three of these spots were played in upstream too: no pixel differs.
- `qa/tv-5.png`, `qa/g-26.png`: a page of each flashback.

## Old saves

Real ones, written by the versions of April 19 (c8251d74) and May 21 (b993d7f1), started from git: 17 and 13, with each of the five maps in both, each
door, and the tile of the package scene. All load with party and money, and all can walk out. Three tiles of April that are walls now move the
player to the nearest free one.

## Deliberate differences

- The radio's layout is wider than upstream's, where the numbers cover each other: STORY-0265.

## Not checked

- The daycare's screen: STORY-0299.
- Old saves of June and later.
