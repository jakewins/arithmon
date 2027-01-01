# Journal

## 2027-01-01: built

- `LICENSE` is https://www.gnu.org/licenses/gpl-3.0.txt, byte for byte. Upstream's copy has other line breaks and brackets.
- `pnpm-lock.yaml` has no field for the licence of our own package, so it did not change.
- The line stands below the game. Where only the sides have room (1536x730) it stands at the right. With no room at all the
  game gets one zoom step smaller: a window of exactly 1280x720 now shows it at 4x, not 5x. See `gamePlaceIn`.
- Links open a new tab, so that a stray click does not end the game. They give up the focus at once.
- `vite/licences.ts` writes `LICENSE.txt` (GitHub Pages offers a file without an ending as a download), `credits.html` from
  `CREDITS.md`, and `libraries.txt`. The last also has the notices of code inside Phaser, such as Matter.js.
- `vite/licences.ts` has its own small Markdown converter, so no new package. A test fails when `CREDITS.md` uses Markdown that
  it does not know. Only the production build makes these pages, not `npm run dev`.
- QA scripts hide the line, because they compare pictures with upstream at exact sizes.
- Checked with the production build below `/arithmon/` at nine window sizes: no overlap, all four links open, and Tab, Enter and
  Space stay with the game. `https://wiki.tuxemon.org/File:262310_steffcaffrey_cat-purr-twit5.wav` in `CREDITS.md` gives 404.
