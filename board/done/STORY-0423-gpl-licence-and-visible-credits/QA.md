# STORY-0423 QA

**Verdict: PASS** (2027-01-01, by a reviewer who did not build it). One fault mended: the credits page said that the licences of
the fonts were in the list below, and they are not. It now names the three fonts, their makers and licences.

| Case | Result |
| --- | --- |
| `LICENSE` against gnu.org | Same SHA-256 |
| Copyright lines, commit and "version 3 or later" against upstream's README | Same. No email address of ours in the files that changed |
| Art called GPL anywhere | No |
| `libraries.txt` | Phaser, Matter.js, eventemitter3, yaml, and the notices inside Phaser's code |
| `npm ci && npm run build` in the `node:20` image (20.20.2) | Builds, and `dist/` is the same as with Node 24 |
| Production build below `/arithmon/`, 18 window sizes on the title, 6 in the world, 3 with the menu open | The line is in the window and never over the game |
| The four links, at the intro, title, world and menu | Open in a new tab. The game keeps the keys |
| Enter and Space after a link, a middle click, a right click and Tab | Go to the game: new game, load, walk, menu. No page opens |
| All links of the credits page | Work, but for one in `CREDITS.md` (404, see the journal) |

## Smaller than before

The game loses one zoom step where neither the bottom nor the sides have room: a window of exactly 16:9 and a whole multiple of
256x144. That is full screen (F11) at 1280x720 (5 to 4), 1536x864 (6 to 5) and 2560x1440 (10 to 9), but not 1920x1080 or 1366x768.
Otherwise it needs an inner height in a band of 22 pixels, such as 720 to 741 at a width of 1366.

## Not checked

- F11 itself. Headless Chromium enters full screen without a change of size, so the sizes above were set as window sizes.
- Firefox, Safari, a real tablet, and the site on GitHub Pages.
- If each entry of `CREDITS.md` is true: that is STORY-0424.
