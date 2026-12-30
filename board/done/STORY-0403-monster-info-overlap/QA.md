# QA: Monster info page

**Verdict: PASS**

- Baseline: baseline/ui/monster-info
- Our commit: STORY-0403, rebased on main ef53ba0
- QA by: the reviewer agent, who did not write the change

| Check | Result | Evidence |
|-------|--------|----------|
| The five bins, real keys, empty party | pass | qa/bins.png: "There is something here...", the page, then "Do you want NUT?" and so on |
| The five machines in the scoop, real keys | pass | qa/scoop.png |
| Keys that close it | pass | ESC, X, B, BACKSPACE and SPACE, one at each bin |
| Overlaps, all 261 pages at 1024x600 | pass | own check on drawn pixels: no text within a pixel of another text, on an icon or on the picture, none over a border. Least gap between description and evolutions: 5 pixels |
| The check finds faults | pass | evolutions moved up: 35 of 40 pages; name moved down: 40 of 40; description moved right: 5 of 40 and species moved right: 3 of 40, which are the pages with long lines |
| Other windows | pass | 360x640, 390x844, 844x390: five pages with long texts, no fault. By eye: a phone upright and on its side, 1920x1080, and that window shrunk and grown with the page open |
| Picture against upstream | pass | pixel for pixel the same place and art on 6 monsters |
| Layout against upstream | pass | by eye, qa/bins.png has both |

## Deliberate differences

All are small layout changes that keep the text readable, and none changes what the player can do.

- Lines break 6 pixels earlier. Upstream's cross the border.
- Long texts use the thin font (69 descriptions, 1 evolution list), and the evolutions move a few pixels.
- "No evolution" without the colon.

ENTER does not close the page, as before this change. Upstream's confirm key does. Now in STORY-0404.

## Not checked

- Real phones and touch. On an upright phone the page is as small as the rest of the game: 256 pixels wide.
- Browser full screen was asked for by script, without checking that it took effect; the 1920x1080 window stands in.
- The party screen and the journal do not open this page. They have views of their own, for STORY-0250 and STORY-0402.
