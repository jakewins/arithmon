# QA: Route 3, 2026-12-30: PASS, after one fix

Real browser, real keys. "After" was run on the last code, rebased on `main` 84f13e42; the rest on the same code before that rebase.

| Checked | Result |
|---|---|
| Lost to Zoolander twice, saved, loaded, won | one hammer, after the first loss. Lost once, then won (after): one |
| Lost to Wanda twice, saved, loaded, won; won at once by A | one rod |
| Old saves: never fought, lost, draw, won, with none, one or two of each item | none, or the missing one once, or the old number. See "Fixed" |
| Old saves behind the boulder and on its tile, at six places, Zoolander not met | the boulder is gone, the player walks on |
| The boxes that take the boulder away | all 94 tiles in the north and the strip, none of the 718 in the south |
| Novak, Twig, Weaver, the rookie: seen, lost, won | words, money and place as the baseline. Teams compared in the event file: as B2, but for the health (below) |
| Shaft's plan at (4,6) and (5,6), from above and below, two of the four with mashed keys | runs once, two texts, the controls come back, Zoolander stays away after a load. The picture matches `egg-140.png` |
| The inn's south door both ways; its north door to the strip, saved and loaded there, the rookie, Route 4 and back | as B4 |
| Wild monsters, 40,000 rolls for each table by day and at night | B11's shares and levels |
| Music, and the backdrop at 12:00 and 22:00 | B12 |
| `qa/walkability.ts --live 60 --from 7,37` | no differences |

Together with the builder's runs each event of the map was triggered.

## Fixed

- **A save could stop at the boulder for good.** Route 3 from before STORY-0238 had a Zoolander who gave no hammer. Who beat her there could
  not fight her again, and the boulder is new. Now loading such a save gives the hammer (`save.ts`, with a test; also seen in the browser).

## Known

- All monsters have less health than upstream's, on both sides: ours lack upstream's random part of 0 to 15 for each value. Not of this story.

## Not checked

- Curie, Connor, Roxby and Surat again (the builder did). A from every tile of the map: the run was too slow. By the event file only the sign,
  the people and the boulder can answer.
- XP of the trainers' monsters.
