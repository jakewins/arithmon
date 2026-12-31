# STORY-0298 QA

**Verdict: PASS** (2026-12-31). QA by a reviewer who did not write the change, against `baseline/map/spyder_scoop1`, `baseline/map/spyder_scoop2`, `baseline/battle/spyder_scoop_berys` and
`baseline/event/leaving-scoop` (upstream c6b44db1). Real browser and real keys; the player was mostly put near the place first.

| Fact | Result | Evidence |
| --- | --- | --- |
| scoop1 B1, scoop2 B1 look, music, background | pass | `music_omnichannel` on both. The arrival picture is the same pixel by pixel. Battles have the grass picture, known since STORY-0240 |
| scoop1 B2, B3, scoop2 B2 walking, belts | pass | `qa/walkability.ts --live 24`: no differences, also with the animals gone |
| Doors: scoop1 B4, scoop2 B3 | pass | five ways walked: tile and side as upstream |
| scoop1 B5 Lanth keeps the front door | pass, one difference | A from (0,3) starts Lanth's words and fight, upstream gives none. Won and lost |
| scoop1 B6 the way through | pass | computed with the trainers in both places: from each tile that a player gets to there is a way to the office |
| scoop1 B7 to B10, scoop2 B4, B5 | pass | `qa/interactables.ts`: 26 work, 0 fail. The animals are gone when their variable is set |
| Berys and the four others, B1 to B5 | pass | each lost and won for real, on sight, Lanth by A: words, teams, prizes. Techniques compared with the baseline |
| leaving-scoop B1 to B3 | pass | YES, NO |
| leaving-scoop B4 Back | differs on purpose | is NO. Also with Back and the arrow held, mashed keys, and a game saved at the question: it asks again after loading |
| leaving-scoop B5 to B7 | pass | level 8, no money: Alyssa, Taggart, Donald, Weaver, Arachne and Orba lead to (4,4), healed, and out by the side door. The hall leads to the stored place |
| leaving-scoop B8 | pass | both stairs store the office; a loss to Goliath on Route 5 (cut short) then led to (4,4) |

Draw order: `qa/draw-order.ts` finds no faults on the four floors.

## Old saves

Loaded in the browser: by boat or with a win on Route 5 the game goes on where it was, on each floor. On a belt it carries the player on, on Lanth's tile it goes on at (2,3). Who beat nobody and
had no boat, or only lost, goes on in front of the clinic of Flower City. The surfboard comes only after Arachne, so its owner came by boat or won near Nimrod, and is not sent back either way.

## The checks

- `qa/interactables.ts`: on (0,9) and (10,9) nobody can stand, as the belt starts at once. The check now says that as "not checked".
- The wait of 600 frames costs nothing where no belt is: Cotton Town 43.6 s before 43.4 s, Route 5 25.8 s before 26.1 s, floors 2 and 3 the same.
  In the hall 37 s; before, the check gave up after 25 s with exit 2 and 40 wrong long steps.
- 17 of the hall's 74 sampled live moves and 11 of 51 in the office are "not checked". The computed check covers them.
